package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.object.BicycleCount;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BicycleCountController {
    private final BicycleCountService countService;

    @CrossOrigin(origins = "http://localhost:5173")
    @GetMapping("/stations/{id}/latest-count")
    public ResponseEntity<BicycleCount> getLatestCount(@PathVariable int id) {
        BicycleCount count = countService.getLatestCountForStation(id);
        return ResponseEntity.ok(count);
    }
}
