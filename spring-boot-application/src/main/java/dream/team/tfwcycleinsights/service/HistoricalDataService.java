package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.TimeGranularity;
import dream.team.tfwcycleinsights.repository.StationTotalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class HistoricalDataService {

    private final StationTotalRepository stationTotalRepository;

    public Map<String, Integer> getDailyAveragesByStation(int stationId,
                                                          LocalDate start,
                                                          LocalDate end) {
        return stationTotalRepository.getDailyAverages(stationId, start, end);
    }

    public Map<String, Integer> getDailyAveragesByStation(int stationId,
                                                          LocalDate start,
                                                          LocalDate end,
                                                          TimeGranularity granularity) {
        if (granularity == TimeGranularity.DAILY) {
            return stationTotalRepository.getDailyAverages(stationId, start, end);
        } else {
            return stationTotalRepository.getAveragesWithGranularity(stationId, start, end, granularity);
        }
    }

    public Map<String, Integer> getMaxCountsByStation(int stationId,
                                                      LocalDate start,
                                                      LocalDate end) {
        return stationTotalRepository.getDailyMaximums(stationId, start, end);
    }

    public Map<String, Integer> getMaxCountsByStation(int stationId,
                                                      LocalDate start,
                                                      LocalDate end,
                                                      TimeGranularity granularity) {
        if (granularity == TimeGranularity.DAILY) {
            return stationTotalRepository.getDailyMaximums(stationId, start, end);
        } else {
            return stationTotalRepository.getMaximumsWithGranularity(stationId, start, end, granularity);
        }
    }
}
