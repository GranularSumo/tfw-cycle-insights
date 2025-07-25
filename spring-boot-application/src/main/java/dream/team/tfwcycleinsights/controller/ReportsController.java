package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.ReportSummary;
import dream.team.tfwcycleinsights.util.ReportCsvExport;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

import java.io.IOException;
import java.io.PrintWriter;

@RestController
@RequestMapping("/api")
public class ReportsController {
    private final ReportCsvExport csvExport;
    private final Logger log = LoggerFactory.getLogger(ReportsController.class);

    public ReportsController(ReportCsvExport csvExport) {
        this.csvExport = csvExport;
    }

    @PostMapping(
            path = "/report",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = "text/csv;charset=UTF-8")
    public StreamingResponseBody postReports(@RequestBody ReportSummary summary,
                                             HttpServletResponse response)
            throws IOException {
        response.setContentType("text/csv;charset=UTF-8");
        String fn = String.format("stations_%s_to_%s.csv",
                summary.getStart().toLocalDate(),
                summary.getEnd().toLocalDate()
        );
        response.setHeader(
                "Content-Disposition",
                "attachment; filename=\"" + fn + "\""
        );

        // Return a lambda that will be called as soon as the response is committed
        return out -> {
            try (PrintWriter w = new PrintWriter(out)) {
                csvExport.writeCsv(summary, w);
            } catch (Exception e) {
                // log it so you see the full stacktrace in your Spring console
                log.error("Error while streaming CSV", e);
                // if you like, write a little error message into the body:
                PrintWriter pw = new PrintWriter(out);
                pw.println("Error generating report: " + e.getMessage());
                pw.flush();
            }
        };
    }
}
