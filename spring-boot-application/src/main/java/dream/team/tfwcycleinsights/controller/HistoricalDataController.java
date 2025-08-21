package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.TimeGranularity;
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
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end,
            @RequestParam(required = false, defaultValue = "daily")
            String granularity) {

        // Provide default date range if not specified
        LocalDate effectiveStart = start != null ? start : LocalDate.of(2000, 1, 1);
        LocalDate effectiveEnd = end != null ? end : LocalDate.now();

        TimeGranularity timeGranularity =
                TimeGranularity.fromString(granularity);
        return historicalDataService.getDailyAveragesByStation(id, effectiveStart, effectiveEnd,
                timeGranularity);
    }

    @GetMapping("/stations/{id}/max-counts")
    public Map<String, Integer> getMaxCounts(
            @PathVariable int id,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end,
            @RequestParam(required = false, defaultValue = "daily")
            String granularity) {

        // Provide default date range if not specified
        LocalDate effectiveStart = start != null ? start : LocalDate.of(2000, 1, 1);
        LocalDate effectiveEnd = end != null ? end : LocalDate.now();

        TimeGranularity timeGranularity =
                TimeGranularity.fromString(granularity);
        return historicalDataService.getMaxCountsByStation(id, effectiveStart, effectiveEnd,
                timeGranularity);
    }

    /*
     Dedicated endpoint for granular data analysis.
     This gives a detailed breakdown by clicking on the charts' values.
     */
    @GetMapping("/stations/{id}/granular-data")
    public Map<String, Integer> getGranularData(
            @PathVariable int id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            @RequestParam(defaultValue = "hourly") String granularity,
            @RequestParam(defaultValue = "max") String metric) {

        TimeGranularity timeGranularity =
                TimeGranularity.fromString(granularity);

        // For granular analysis, we typically look at a single day
        return switch (metric.toLowerCase()) {
            case "avg", "average" ->
                    historicalDataService.getDailyAveragesByStation(
                            id, date, date, timeGranularity);
            default -> historicalDataService.getMaxCountsByStation(
                    id, date, date, timeGranularity);
        };
    }
}
