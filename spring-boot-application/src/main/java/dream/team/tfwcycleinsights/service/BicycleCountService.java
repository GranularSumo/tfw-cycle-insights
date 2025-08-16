package dream.team.tfwcycleinsights.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dream.team.tfwcycleinsights.dto.StationUsageDTO;
import dream.team.tfwcycleinsights.object.BicycleCount;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.repository.BicycleCountRepository;
import dream.team.tfwcycleinsights.repository.OverflowRepository;
import dream.team.tfwcycleinsights.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class BicycleCountService {
    private final BicycleCountRepository bicycleCountRepository;
    private final StationRepository stationRepository;
    private final OverflowRepository overflowRepository;
    private final ObjectMapper objectMapper;
    private final List<Integer> counts = new ArrayList<>();
    private final Map<Integer, Boolean> lastState = new ConcurrentHashMap<>();
    final Map<Integer, Sinks.Many<String>> stationSinks =
            new ConcurrentHashMap<>();

    public void save(int count) {
        counts.add(count);
    }

    public List<Integer> findAll() {
        return Collections.unmodifiableList(counts);
    }

    public BicycleCountRepository.LiveSnapshot getTotalUsageAcrossAllStations() {
        return bicycleCountRepository.getSnapshotForAllStations();
    }

    public StationUsageDTO getLiveUsage(int stationId) {

        Station station = stationRepository.getStationById(stationId);
        var snap = bicycleCountRepository.getSnapshotForStation(stationId);

        int capacity = station.getCapacity();
        int count = snap.total();
        boolean isOverNow = count > capacity;

        // Only saves when state changes from false to true
        boolean wasOver = lastState.getOrDefault(stationId, false);
        if (isOverNow && !wasOver && snap.lastUpdated() != null) {
            overflowRepository.save(
                    stationId,
                    count,
                    Timestamp.valueOf(snap.lastUpdated())
            );
        }

        lastState.put(stationId, isOverNow);

        // DTO back to controller
        return new StationUsageDTO(
                stationId,
                capacity,
                count,
                capacity == 0 ? 0 : (double) count / capacity,
                isOverNow,
                snap.lastUpdated()
        );
    }

    public Map<String, Integer> overflowFrequency(int stationId,
                                                  LocalDate start,
                                                  LocalDate end) {
        return overflowRepository.frequency(stationId, start, end);
    }

    public Map<String, Object> processBicycleCount(BicycleCount payload) {
        Integer prevCount =
                bicycleCountRepository.findLatestCountByCameraId(
                        payload.getCameraId());

        int delta = (prevCount != null) ? payload.getCount() - prevCount :
                payload.getCount();

        if (delta != 0) {
            bicycleCountRepository.insertCount(payload.getCameraId(),
                    payload.getCount(), String.valueOf(payload.getTimestamp()));

            Integer stationId =
                    stationRepository.getStationIdByCameraId(payload.getCameraId());

            Map<String, Object> result = new HashMap<>();
            result.put("stationId", stationId);
            var snap = bicycleCountRepository.getSnapshotForStation(stationId);
            result.put("count", snap.total());
            result.put("timestamp", payload.getTimestamp());

            emitToStation(stationId, result);
            return result;
        }
        return null;
    }

    public Flux<String> getStationStream(int stationId) {
        Sinks.Many<String> sink = stationSinks.computeIfAbsent(
                stationId,
                k -> Sinks.many().multicast().onBackpressureBuffer()
        );
        return sink.asFlux();
    }

    private void emitToStation(int stationId, Map<String, Object> event) {
        try {
            String json = objectMapper.writeValueAsString(event);
            Sinks.Many<String> sink = stationSinks.get(stationId);
            if (sink != null) {
                sink.tryEmitNext(json);
            }
        } catch (JsonProcessingException e) {
            e.printStackTrace();
        }
    }
}
