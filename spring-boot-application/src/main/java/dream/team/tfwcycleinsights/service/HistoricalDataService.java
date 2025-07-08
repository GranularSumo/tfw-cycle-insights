package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.repository.HistoricalDataRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service @RequiredArgsConstructor
public class HistoricalDataService {

  private final HistoricalDataRepository historicalDataRepository;

  public Map<String, Integer> getMonthlyAveragesByStation(int station_id) {
    return historicalDataRepository.getMonthlyAveragesByStation(station_id);
  }

}
