package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service @RequiredArgsConstructor
public class StationsService {
  private final StationRepository stationRepository;

  public List<Station> getAllStations() {
    return stationRepository.getAllStations();
  }
}
