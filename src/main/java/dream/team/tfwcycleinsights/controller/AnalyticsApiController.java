package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.objects.ChartData;
import dream.team.tfwcycleinsights.services.AnalyticsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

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
}
