package dream.team.tfwcycleinsights.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.servlet.ModelAndView;

@Controller
public class HistoricalDataChartViewController {

    //Show HTML page with historical graph
    @GetMapping("/HistoricalView")
    public ModelAndView viewHistoricalChartPage() {
        return new ModelAndView("HistoricalDataCompareVisualisation");
    }
}
