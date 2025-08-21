package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.BicycleUpdateDTO;
import dream.team.tfwcycleinsights.dto.TimeGranularity;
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
        return getDailyAveragesByStation(stationId, start, end,
                TimeGranularity.DAILY);
    }

    public Map<String, Integer> getDailyAveragesByStation(int stationId,
                                                          LocalDate start,
                                                          LocalDate end,
                                                          TimeGranularity granularity) {
        List<ChartData> list;
        if (granularity == TimeGranularity.DAILY) {
            list = historicalDataRepository.getDailyAveragesByStation(stationId,
                    start, end);
        } else {
            list = historicalDataRepository.getAveragesByStationWithGranularity(
                    stationId,
                    start, end, granularity);
        }
        return convertToMap(list);
    }

    public Map<String, Integer> getMaxCountsByStation(int stationId,
                                                      LocalDate start,
                                                      LocalDate end) {
        return getMaxCountsByStation(stationId, start, end,
                TimeGranularity.DAILY);
    }

    public Map<String, Integer> getMaxCountsByStation(int stationId,
                                                      LocalDate start,
                                                      LocalDate end,
                                                      TimeGranularity granularity) {
        List<BicycleUpdateDTO> updates;
        if (granularity == TimeGranularity.DAILY) {
            updates =
                    historicalDataRepository.getAllUpdatesForStation(stationId,
                            start, end);
        } else {
            updates =
                    historicalDataRepository.getAllUpdatesForStation(stationId,
                            start, end);
        }

        return calculateMaxCounts(updates, granularity);
    }

    private Map<String, Integer> convertToMap(List<ChartData> chartDataList) {
        LinkedHashMap<String, Integer> map = new LinkedHashMap<>();
        for (ChartData chartData : chartDataList) {
            map.putIfAbsent(chartData.getDate(), chartData.getOccupancy());
        }
        return map;
    }

    private Map<String, Integer> calculateMaxCounts(
            List<BicycleUpdateDTO> updates, TimeGranularity granularity) {
        Map<String, Integer> maxCounts = new LinkedHashMap<>();
        Map<Integer, Integer> latestCameraCounts = new HashMap<>();

        for (BicycleUpdateDTO update : updates) {
            latestCameraCounts.put(update.getCameraId(), update.getBikeCount());

            int totalStationCount = latestCameraCounts.values().stream()
                    .mapToInt(Integer::intValue)
                    .sum();

            String timeStr = granularity == TimeGranularity.DAILY ?
                    update.getTimestamp().toLocalDateTime().toLocalDate()
                            .toString() :
                    granularity.formatDateTime(
                            update.getTimestamp().toLocalDateTime());

            maxCounts.merge(timeStr, totalStationCount, Math::max);
        }

        return maxCounts;
    }
}

