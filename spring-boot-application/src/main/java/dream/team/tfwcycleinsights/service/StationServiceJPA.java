package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.SensorStatusDTO;
import dream.team.tfwcycleinsights.dto.StationOccupancyDTO;
import dream.team.tfwcycleinsights.entity.Sensor;
import dream.team.tfwcycleinsights.entity.StationSensor;
import dream.team.tfwcycleinsights.repository.SensorRepository;
import dream.team.tfwcycleinsights.repository.SensorUpdateEventRepository;
import dream.team.tfwcycleinsights.repository.StationRepositoryJPA;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class StationServiceJPA {

    private final StationRepositoryJPA stationRepoJPA;
    private final SensorRepository sensorRepo;
    private final SensorUpdateEventRepository eventRepo;

    public StationServiceJPA(StationRepositoryJPA stationRepoJPA,
                             SensorRepository sensorRepo,
                             SensorUpdateEventRepository eventRepo) {
        this.stationRepoJPA = stationRepoJPA;
        this.sensorRepo = sensorRepo;
        this.eventRepo = eventRepo;
    }

    public List<StationSensor> getAllStations() {
        return stationRepoJPA.findAll();
    }

    private StationSensor loadStationOr404(Long id) {
        return stationRepoJPA.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND));
    }

    public StationOccupancyDTO computeOccupancy(Long stationId) {
        var station = stationRepoJPA.findById(stationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND));

        List<Sensor> sensors = sensorRepo.findByStation_Id(stationId);

        int totalBays = station.getCapacity();
        int freeBays = 0;
        LocalDateTime lastUpdate = null;

        List<SensorStatusDTO> perSensor = new ArrayList<>();

        for (Sensor s : sensors) {
            var evOpt =
                    eventRepo.findTopBySensor_IdOrderByTimestampDesc(
                            s.getId());
            Boolean isOn = null;
            LocalDateTime ts = null;

            if (evOpt.isPresent()) {
                var ev = evOpt.get();
                isOn = ev.getIsOn();
                ts = ev.getTimestamp();

                if (!isOn) {
                    freeBays++;
                }
                if (lastUpdate == null || ts.isAfter(lastUpdate)) {
                    lastUpdate = ts;
                }
            }
            perSensor.add(new SensorStatusDTO(
                    s.getId(),
                    s.getName(),
                    isOn,
                    ts
            ));
        }

        return new StationOccupancyDTO(
                totalBays,
                freeBays,
                lastUpdate,
                perSensor
        );
    }
}
