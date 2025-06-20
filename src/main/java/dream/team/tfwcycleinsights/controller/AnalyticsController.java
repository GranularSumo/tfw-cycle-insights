package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.objects.ChartData;
import dream.team.tfwcycleinsights.services.AnalyticsService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;


@Controller
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/analytics")
    public String showChart(Model model) {
        List<ChartData> displayData =
                analyticsService.generateMockData("example");
        model.addAttribute("displayData", displayData);
        model.addAttribute("stationName", displayData.get(0).getStationName());
        model.addAttribute("startDate", displayData.get(0).getDate());
        model.addAttribute("endDate",
                displayData.get(displayData.size() - 1).getDate());
        return "analyticsPage";
    }
}
