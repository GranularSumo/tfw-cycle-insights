package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.StationOccupancyDTO;
import dream.team.tfwcycleinsights.entity.Sensor;
import dream.team.tfwcycleinsights.repository.SensorRepository;
import dream.team.tfwcycleinsights.repository.StationRepositoryJPA;
import dream.team.tfwcycleinsights.service.StationServiceJPA;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/stations")
@CrossOrigin("*")
public class StationControllerREST {
    private final StationRepositoryJPA stationRepository;
    private final SensorRepository sensorRepository;
    private final StationServiceJPA stationService;

    public StationControllerREST(StationRepositoryJPA stationRepository,
                                 SensorRepository sensorRepository,
                                 StationServiceJPA stationService) {
        this.stationRepository = stationRepository;
        this.sensorRepository = sensorRepository;
        this.stationService = stationService;
    }

    //Get number of sensors at given id (stationid)
    @GetMapping("/{id}/sensors")
    public ResponseEntity<List<Sensor>> sensors(@PathVariable("id") Long id) {
        if (!stationRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        List<Sensor> sensors = sensorRepository.findByStation_Id(id);
        return ResponseEntity.ok(sensors);
    }

    //Get values of each sensor at a given station
    @GetMapping("/{id}/sensors/occupancy")
    public ResponseEntity<StationOccupancyDTO> occ(@PathVariable Long id) {
        var details = stationService.computeOccupancy(id);
        return ResponseEntity.ok(details);
    }
}
