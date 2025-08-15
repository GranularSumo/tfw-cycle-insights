package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.service.HistoricalDataService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class HistoricalDataController {

    private final HistoricalDataService historicalDataService;

    @GetMapping("/stations/{id}/historical-data")
    public Map<String, Integer> getAverages(
            @PathVariable int id,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return historicalDataService.getDailyAveragesByStation(id, start,
                end);
    }

    @GetMapping("/stations/{id}/max-counts")
    public Map<String, Integer> getMaxCounts(
            @PathVariable int id,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return historicalDataService.getMaxCountsByStation(id, start, end);
    }
}
