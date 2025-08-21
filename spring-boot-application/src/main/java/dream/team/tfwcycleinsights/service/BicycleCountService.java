package dream.team.tfwcycleinsights.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dream.team.tfwcycleinsights.dto.ManualCountDTO;
import dream.team.tfwcycleinsights.dto.StationUsageDTO;
import dream.team.tfwcycleinsights.dto.TimeGranularity;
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
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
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
        return overflowRepository.getDailyOverflowFrequency(stationId, start,
                end);
    }

    public Map<String, Integer> overflowFrequency(int stationId,
                                                  LocalDate start,
                                                  LocalDate end,
                                                  TimeGranularity granularity) {
        return overflowRepository.getOverflowFrequencyWithGranularity(stationId,
                start, end, granularity);
    }

    public Map<String, Object> processBicycleCount(BicycleCount payload) {
        Integer prevCount =
                bicycleCountRepository.findLatestCountByCameraId(
                        payload.getCameraId());

        Integer stationId =
                stationRepository.getStationIdByCameraId(payload.getCameraId());
        // Check if this is an overflow situation
        Station station = stationRepository.getStationById(stationId);
        boolean isOverflow = payload.getCount() > station.getCapacity();
        // If it's an overflow, check if we should record it (15-minute rate limiting)
        boolean shouldRecordOverflow =
                isOverflow && !overflowRepository.hasRecentOverflow(stationId);

        int delta = (prevCount != null) ? payload.getCount() - prevCount :
                payload.getCount();

        if (delta != 0) {
            // Only insert the count if it's not an overflow, or if it's an overflow that should be recorded
            if (!isOverflow || shouldRecordOverflow) {
                bicycleCountRepository.insertCount(payload.getCameraId(),
                        payload.getCount(),
                        String.valueOf(payload.getTimestamp()));
            }

            Map<String, Object> result = new HashMap<>();
            result.put("stationId", stationId);
            var snap = bicycleCountRepository.getSnapshotForStation(stationId);
            result.put("count", snap.total());
            result.put("delta", delta);
            result.put("timestamp", payload.getTimestamp());
            result.put("overflowRecorded", shouldRecordOverflow);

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

    public Map<String, Object> processManualCount(ManualCountDTO request) {
        BicycleCount bicycleCount = new BicycleCount();
        bicycleCount.setCameraId(request.getCameraId());
        bicycleCount.setCount(request.getCount());

        if (request.getTimestamp() != null) {
            try {
                Instant instant = Instant.parse(request.getTimestamp());
                bicycleCount.setTimestamp(Timestamp.from(instant));
            } catch (Exception e) {
                bicycleCount.setTimestamp(new Timestamp(System.currentTimeMillis()));
            }
        } else {
            bicycleCount.setTimestamp(new Timestamp(System.currentTimeMillis()));
        }

        Map<String, Object> result = processBicycleCount(bicycleCount);
        return result;
    }
}
