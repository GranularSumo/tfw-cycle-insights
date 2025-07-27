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

    //Timestamp format for the 'ts' column (goes to the millisecond)
    private static final DateTimeFormatter DEFAULT_PATTERN =
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS");

    public ReportCsvExport(ReportService reportService) {
        this.reportService = reportService;
    }

    /**
     * @param summary contains the parameters that controls what data to include
     * @param writer  writes the output to CSV test style
     * @throws IOException If I/O errors occurs during writing
     */
    public void writeCsv(ReportSummary summary, Writer writer)

            throws IOException {
        //fetch all the data rows matching the summary filters
        List<ReportDTO> rows = reportService.generateReport(summary);

        //build the list of column names in order thy will appear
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
        columns.add("ts");  //Always added at the end

        //write CSV header row
        writer.write(columns.stream().collect(Collectors.joining(",")));
        writer.write("\n");

        /*
        Writes each data row individually, using switch statement ot get Dto fields.
        - stationName: use CSV quoting to escape commas, quotes or new lines
        - cameraId, bikeCount, sensorId, isOn: convert to string of empty if null
        - ts: format the timestamp using defaultPattern
         */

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

                    //format timestamp with predefined formatted (defaultPattern)
                    case "ts" -> cells.add(dto.ts().format(DEFAULT_PATTERN));

                    //for any unexpected column, write an empty cell
                    default -> cells.add("");
                }
            }

            //join all cells with commas and write the line
            writer.write(cells.stream().collect(Collectors.joining(",")));
            writer.write("\n");
        }

        writer.flush();
    }

    // simple CSV-quoting: wrap in and escape any " chars

    /**
     * Simple helper method to CVS quote a string
     * -
     * Wraps values in double quotes
     *
     * @param s The input string
     * @return A safety quote CSV field,
     */
    private String quote(String s) {
        if (s == null) {
            return "";  //Represent 'null' as an empty cell
        }
        //Replace a single " with "" to escape quotes in CSV
        String escaped = s.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }
}
