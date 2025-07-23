package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.ReportDTO;
import dream.team.tfwcycleinsights.dto.ReportSummary;
import dream.team.tfwcycleinsights.service.ReportService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ReportsController {
    private final ReportService reportService;

    public ReportsController(ReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping("/report")
    public List<ReportDTO> postReports(@RequestBody ReportSummary summary) {
        return reportService.generateReport(summary);
    }
}
