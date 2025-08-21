package dream.team.tfwcycleinsights.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dream.team.tfwcycleinsights.dto.ManualCountDTO;
import dream.team.tfwcycleinsights.dto.StationUsageDTO;
import dream.team.tfwcycleinsights.dto.TimeGranularity;
import dream.team.tfwcycleinsights.object.BicycleCount;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.repository.BicycleCountRepository;
import dream.team.tfwcycleinsights.repository.StationRepository;
import dream.team.tfwcycleinsights.repository.StationTotalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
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
    private final StationTotalRepository stationTotalRepository;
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
        
        // Try to get from station totals first, fall back to camera aggregation
        var stationTotalSnap = stationTotalRepository.getLatestTotalForStation(stationId);
        
        int capacity = station.getCapacity();
        int count;
        LocalDateTime lastUpdated;
        
        if (stationTotalSnap != null) {
            count = stationTotalSnap.totalCount();
            lastUpdated = stationTotalSnap.timestamp();
        } else {
            // Fallback to aggregating camera counts if no station totals exist yet
            var cameraSnap = bicycleCountRepository.getSnapshotForStation(stationId);
            count = cameraSnap.total();
            lastUpdated = cameraSnap.lastUpdated();
        }
        
        boolean isOverNow = count > capacity;
        
        return new StationUsageDTO(
                stationId,
                capacity,
                count,
                capacity == 0 ? 0 : (double) count / capacity,
                isOverNow,
                lastUpdated
        );
    }

    public Map<String, Integer> overflowFrequency(int stationId,
                                                  LocalDate start,
                                                  LocalDate end) {
        Station station = stationRepository.getStationById(stationId);
        return stationTotalRepository.getOverflowCounts(stationId, station.getCapacity(), start, end);
    }

    public Map<String, Integer> overflowFrequency(int stationId,
                                                  LocalDate start,
                                                  LocalDate end,
                                                  TimeGranularity granularity) {
        Station station = stationRepository.getStationById(stationId);
        return stationTotalRepository.getOverflowCountsWithGranularity(stationId, 
                station.getCapacity(), start, end, granularity);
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
        // Check current snapshot to see if station is already over capacity
        var currentSnapshot = bicycleCountRepository.getSnapshotForStation(stationId);
        boolean isCurrentlyOverflow = currentSnapshot.total() > station.getCapacity();
        boolean shouldRecordOverflow = isOverflow && !isCurrentlyOverflow;

        int delta = (prevCount != null) ? payload.getCount() - prevCount :
                payload.getCount();

        if (delta != 0) {
            // Always save the bicycle count data to maintain complete history
            bicycleCountRepository.insertCount(payload.getCameraId(),
                    payload.getCount(), String.valueOf(payload.getTimestamp()));
            
            // Calculate and insert station total
            var snap = bicycleCountRepository.getSnapshotForStation(stationId);
            stationTotalRepository.insertOrUpdateStationTotal(stationId, 
                    snap.total(), String.valueOf(payload.getTimestamp()));

            Map<String, Object> result = new HashMap<>();
            result.put("stationId", stationId);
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
