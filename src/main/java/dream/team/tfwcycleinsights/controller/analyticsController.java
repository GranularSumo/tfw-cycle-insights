package dream.team.tfwcycleinsights.controller;
import dream.team.tfwcycleinsights.objects.chartData;
import dream.team.tfwcycleinsights.services.analyticsService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@Controller
public class analyticsController {

    private final analyticsService analyticsService;

    public analyticsController(analyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/analytics")
    public String showChart(Model model) {
        List<chartData> displayData = analyticsService.generateMockData("example");
        model.addAttribute("displayData", displayData);
        model.addAttribute("stationName",displayData.get(0).getStationName());
        model.addAttribute("startDate", displayData.get(0).getDate());
        model.addAttribute("endDate", displayData.get(displayData.size() - 1).getDate());
        return "analyticsPage";
    }
}
