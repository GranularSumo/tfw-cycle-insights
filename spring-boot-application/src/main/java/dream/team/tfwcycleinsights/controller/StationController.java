package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.StationDetailsDTO;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.service.StationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;


@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class StationController {
    private final StationService stationService;

    @GetMapping("/stations")
    public List<Station> getStations() {
        return stationService.getAllStations();
    }

    //Get all station details (including some camera and sensor details)
    //Will replace getStation
    @GetMapping("/details")
    public List<StationDetailsDTO> getStationDetails() {
        return stationService.getAllStationDetails();
    }

}
