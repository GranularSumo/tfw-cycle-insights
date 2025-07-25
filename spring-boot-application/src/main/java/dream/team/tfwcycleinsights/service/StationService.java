package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.StationOccupancyDTO;
import dream.team.tfwcycleinsights.object.Sensor;
import dream.team.tfwcycleinsights.dto.StationDetailsDTO;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.repository.SensorRepository;
import dream.team.tfwcycleinsights.repository.StationOccupancyRepository;
import dream.team.tfwcycleinsights.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StationService {
    private final StationRepository stationRepository;
    private final SensorRepository sensorRepository;
    private final StationOccupancyRepository stationOccupancyRepository;

    public List<Station> getAllStations() {
        return stationRepository.getAllStations();
    }

    public List<Sensor> getSensors(long stationId) {
        return sensorRepository.findByStationId(stationId);
    }

    public StationOccupancyDTO computeOccupancy(long stationId) {
        stationRepository.getAllStationsById((int) stationId);
        return stationOccupancyRepository.fetchOccupancy(stationId);
    }

    public void addStation(Station station) {
        stationRepository.addStation(station);
    }

    public void updateStation(Station station) {
        stationRepository.updateStation(station);
    }

    public void removeStation(int id) {
        stationRepository.removeStation(id);
    }

    public List<StationDetailsDTO> getAllStationDetails() {
        return stationRepository.findAllStationDetails();
    }
}
