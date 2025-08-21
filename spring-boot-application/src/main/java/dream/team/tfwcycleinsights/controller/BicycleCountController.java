package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.ManualCountDTO;
import dream.team.tfwcycleinsights.dto.StationUsageDTO;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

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

    @PostMapping("/manual-count")
    public ResponseEntity<Map<String, Object>> submitManualCount(
            @RequestBody ManualCountDTO request) {
        try {
            // Validation
            if (request.getCameraId() == null || request.getCameraId() <= 0) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Camera ID is required"));
            }

            if (request.getCount() == null || request.getCount() < 0) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Count cannot be negative"));
            }

            Map<String, Object> result =
                    usageService.processManualCount(request);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error",
                            "Failed to save count: " + e.getMessage()));
        }
    }
}
