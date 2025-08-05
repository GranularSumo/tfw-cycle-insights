package dream.team.tfwcycleinsights.controller;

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
            @RequestParam LocalDate end) {
        return bicycleCountService.overflowFrequency(id, start, end);
    }
}
