package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.objects.ChartData;
import dream.team.tfwcycleinsights.services.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

//Mock API for testing analytics and filters
@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/mockApi")
public class AnalyticsApiController {

    private final AnalyticsService analyticsService;

    public AnalyticsApiController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/analytics")
    public List<ChartData> getChartData(
            @RequestParam("stations") List<String> stations) {
        return analyticsService.generateMockDataMultiple(stations);
    }

    //Test Methods for Image upload dropdowns
    @GetMapping("/mockStations")
    public ResponseEntity<List<Map<String, Object>>> getMockStations() {
        List<Map<String, Object>> stations = List.of(
                Map.of("id", 1, "name", "Cardiff"),
                Map.of("id", 2, "name", "Swansea"),
                Map.of("id", 3, "name", "Newport"),
                Map.of("id", 4, "name", "Bangor")
        );
        return ResponseEntity.ok(stations);
    }

    @GetMapping("/mockTrains")
    public ResponseEntity<List<Map<String, Object>>> getMockTrains() {
        List<Map<String, Object>> trains = List.of(
                Map.of("id", 1, "name", "Thomas"),
                Map.of("id", 2, "name", "Henry"),
                Map.of("id", 3, "name", "Gordon"),
                Map.of("id", 4, "name", "Percy")
        );
        return ResponseEntity.ok(trains);
    }

    @GetMapping("/mockCameras")
    public ResponseEntity<List<Map<String, Object>>> getMockCameras() {
        List<Map<String, Object>> cameras = List.of(
                Map.of("id", 1, "name", "Camera 1"),
                Map.of("id", 2, "name", "Camera 2"),
                Map.of("id", 3, "name", "Camera 3"),
                Map.of("id", 4, "name", "Camera 4")
        );
        return ResponseEntity.ok(cameras);
    }
}
