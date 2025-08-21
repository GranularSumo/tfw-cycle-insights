package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.BicycleUpdateDTO;
import dream.team.tfwcycleinsights.object.ChartData;
import dream.team.tfwcycleinsights.repository.HistoricalDataRepository;
import dream.team.tfwcycleinsights.repository.StationTotalRepository;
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
    private final StationTotalRepository stationTotalRepository;

    public Map<String, Integer> getDailyAveragesByStation(int stationId,
                                                          LocalDate start,
                                                          LocalDate end) {

        return stationTotalRepository.getDailyAverages(stationId, start, end);
    }

    public Map<String, Integer> getMaxCountsByStation(int stationId,
                                                      LocalDate start,
                                                      LocalDate end) {

        return stationTotalRepository.getDailyMaximums(stationId, start, end);
    }
}

