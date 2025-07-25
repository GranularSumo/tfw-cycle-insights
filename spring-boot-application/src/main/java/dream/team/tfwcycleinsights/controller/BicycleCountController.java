package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.StationUsageDTO;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class BicycleCountController {

    private final BicycleCountService usageService;

    @GetMapping("/stations/{id}/current-usage")
    public ResponseEntity<StationUsageDTO> getCurrentUsage(
            @PathVariable int id) {
        return ResponseEntity.ok(usageService.getLiveUsage(id));
    }
}
