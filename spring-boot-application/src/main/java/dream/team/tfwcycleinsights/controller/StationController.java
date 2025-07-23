package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.StationOccupancyDTO;
import dream.team.tfwcycleinsights.object.Sensor;
import dream.team.tfwcycleinsights.dto.StationDetailsDTO;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.service.StationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class StationController {
    private final StationService stationService;

    @GetMapping("/stations")
    public List<Station> getStations() {
        return stationService.getAllStations();
    }

    //Get list of sensor data
    @GetMapping("/stations/{id}/sensors")
    public ResponseEntity<List<Sensor>> getSensors(@PathVariable long id) {
        var list = stationService.getSensors(id);
        return ResponseEntity.ok(list);
    }

    //Get a list of sensor values (Send to react)
    @GetMapping("/stations/{id}/sensors/occupancy")
    public ResponseEntity<StationOccupancyDTO> occupancy(
            @PathVariable long id) {
        return ResponseEntity.ok(
                stationService.computeOccupancy(id)
        );
    }

    //Get all station details (including some camera and sensor details)
    //Will replace getStation
    @GetMapping("/details")
    public List<StationDetailsDTO> getStationDetails() {
        return stationService.getAllStationDetails();
    }

}
