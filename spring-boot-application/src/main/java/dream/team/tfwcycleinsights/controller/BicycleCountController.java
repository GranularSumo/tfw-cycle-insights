package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.StationUsageDTO;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BicycleCountController {

    private final BicycleCountService usageService;

    @GetMapping("/stations/{id}/current-usage")
    public ResponseEntity<StationUsageDTO> getCurrentUsage(
            @PathVariable int id) {
        return ResponseEntity.ok(usageService.getLiveUsage(id));
    }
}
