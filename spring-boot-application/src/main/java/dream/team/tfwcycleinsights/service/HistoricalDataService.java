package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.object.ChartData;
import dream.team.tfwcycleinsights.repository.HistoricalDataRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.time.LocalDate;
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
}

