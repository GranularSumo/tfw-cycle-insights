package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.TimeGranularity;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/stations")
@RequiredArgsConstructor
public class OverflowController {

    private final BicycleCountService bicycleCountService;

    @GetMapping("/{id}/overflow-frequency")
    public Map<String, Integer> getFrequency(
            @PathVariable int id,
            @RequestParam LocalDate start,
            @RequestParam LocalDate end,
            @RequestParam(required = false, defaultValue = "daily")
            String granularity) {

        TimeGranularity timeGranularity =
                TimeGranularity.fromString(granularity);

        if (timeGranularity == TimeGranularity.DAILY) {
            // Use existing method for daily data (backward compatibility)
            return bicycleCountService.overflowFrequency(id, start, end);
        } else {
            // Use granular method for hourly data
            return bicycleCountService.overflowFrequency(id, start, end,
                    timeGranularity);
        }
    }
}
