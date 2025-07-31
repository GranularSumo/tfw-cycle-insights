package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.ReportSummary;
import dream.team.tfwcycleinsights.util.ReportCsvExport;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.stream.Collectors;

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
            produces = "text/csv")
    public void postReports(@Valid @RequestBody ReportSummary summary,
                            BindingResult bindingResult,
                            HttpServletResponse resp)
            throws IOException {

        if (bindingResult.hasErrors()) {
            // collect all error messages into one Bad Request
            String msg = bindingResult.getFieldErrors().stream()
                    .map(f -> f.getDefaultMessage())
                    .collect(Collectors.joining("; "));
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
        }

        //construct default file name
        String fname = String.format(
                "stations_%s_to_%s.csv",
                summary.getStart().toLocalDate(),
                summary.getEnd().toLocalDate()
        );
        resp.setHeader(
                "Content-Disposition",
                "attachment; filename=\"" + fname + "\""
        );

        //Generate CSV file
        csvExport.writeCsv(summary, resp.getWriter());
    }
}
