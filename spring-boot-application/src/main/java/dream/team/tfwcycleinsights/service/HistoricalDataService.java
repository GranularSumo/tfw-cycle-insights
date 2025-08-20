package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.BicycleUpdateDTO;
import dream.team.tfwcycleinsights.object.ChartData;
import dream.team.tfwcycleinsights.repository.HistoricalDataRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class HistoricalDataService {

    private final HistoricalDataRepository historicalDataRepository;

    public Map<String, Integer> getDailyAveragesByStation(int stationId,
                                                          LocalDate start,
                                                          LocalDate end) {
        List<ChartData> list = historicalDataRepository
                .getAveragesByStation(stationId, start, end);
        // The following turns the List<ChartData> into a LinkedHashMap
        // In case the same date appearing twice, this keeps the first value
        LinkedHashMap<String, Integer> map = new LinkedHashMap<>();
        for (ChartData chartData : list) {
            map.putIfAbsent(chartData.getDate(), chartData.getOccupancy());
        }
        return map;
    }

    public Map<String, Integer> getMaxCountsByStation(int stationId,
                                                      LocalDate start,
                                                      LocalDate end) {
        // Gets all individual camera readings (also handles null dates)
        List<BicycleUpdateDTO> updates =
                historicalDataRepository.getAllUpdatesForStation(stationId,
                        start, end);

        // Calculate cumulative station totals at each timestamp
        Map<String, Integer> dailyMaxCounts = new LinkedHashMap<>();
        // camera_id -> latest_count
        Map<Integer, Integer> latestCameraCounts = new HashMap<>();

        for (BicycleUpdateDTO update : updates) {
            // Updates the latest count for this camera
            latestCameraCounts.put(update.getCameraId(), update.getBikeCount());

            // Calculates total station count at this timestamp
            int totalStationCount = latestCameraCounts.values().stream()
                    .mapToInt(Integer::intValue)
                    .sum();

            // Gets the date string and updates the daily max
            String dateStr =
                    update.getTimestamp().toLocalDateTime().toLocalDate()
                            .toString();
            dailyMaxCounts.merge(dateStr, totalStationCount, Math::max);
        }

        return dailyMaxCounts;
    }
}

