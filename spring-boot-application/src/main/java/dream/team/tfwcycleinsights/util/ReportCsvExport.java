package dream.team.tfwcycleinsights.util;

import dream.team.tfwcycleinsights.dto.ReportDTO;
import dream.team.tfwcycleinsights.dto.ReportSummary;
import dream.team.tfwcycleinsights.service.ReportService;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.Writer;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class ReportCsvExport {
    private final ReportService reportService;
    private static final DateTimeFormatter TS_FMT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS");

    public ReportCsvExport(ReportService reportService) {
        this.reportService = reportService;
    }

    public void writeCsv(ReportSummary summary, Writer writer)
            throws IOException {
        // 1) fetch all the data rows
        List<ReportDTO> rows = reportService.generateReport(summary);

        // 2) build the list of column names in order
        List<String> columns = new ArrayList<>();
        columns.add("stationName");
        if (Boolean.TRUE.equals(summary.getIncludeCameras())) {
            columns.add("cameraId");
            columns.add("bikeCount");
        }
        if (Boolean.TRUE.equals(summary.getIncludeSensors())) {
            columns.add("sensorId");
            columns.add("isOn");
        }
        columns.add("ts");

        // 3) write header
        writer.write(columns.stream().collect(Collectors.joining(",")));
        writer.write("\n");

        // 4) write each row
        for (ReportDTO dto : rows) {
            List<String> cells = new ArrayList<>();
            for (String col : columns) {
                switch (col) {
                    case "stationName" -> cells.add(quote(dto.stationName()));
                    case "cameraId" -> cells.add(dto.cameraId() == null
                            ? ""
                            : dto.cameraId().toString());
                    case "bikeCount" -> cells.add(dto.bikeCount() == null
                            ? ""
                            : dto.bikeCount().toString());
                    case "sensorId" -> cells.add(dto.sensorId() == null
                            ? ""
                            : dto.sensorId().toString());
                    case "isOn" -> cells.add(dto.isOn() == null
                            ? ""
                            : dto.isOn().toString());
                    case "ts" -> cells.add(dto.ts().format(TS_FMT));
                    default -> cells.add("");
                }
            }
            writer.write(cells.stream().collect(Collectors.joining(",")));
            writer.write("\n");
        }

        writer.flush();
    }

    // simple CSV-quoting: wrap in "..." and escape any " chars
    private String quote(String s) {
        if (s == null) {
            return "";
        }
        String escaped = s.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }
}
