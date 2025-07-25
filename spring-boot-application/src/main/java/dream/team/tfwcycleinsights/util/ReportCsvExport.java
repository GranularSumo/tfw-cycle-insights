package dream.team.tfwcycleinsights.util;

import com.fasterxml.jackson.dataformat.csv.CsvMapper;
import com.fasterxml.jackson.dataformat.csv.CsvSchema;
import dream.team.tfwcycleinsights.dto.ReportDTO;
import dream.team.tfwcycleinsights.dto.ReportSummary;
import dream.team.tfwcycleinsights.service.ReportService;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.Writer;
import java.util.List;

@Component
public class ReportCsvExport {
    private final ReportService reportService;
    private final CsvMapper csvMapper;

    public ReportCsvExport(ReportService reportService) {
        this.reportService = reportService;
        this.csvMapper = (CsvMapper) new CsvMapper()
                .findAndRegisterModules();
    }

    public void writeCsv(ReportSummary summary, Writer writer)
            throws IOException {
        List<ReportDTO> csvRows = reportService.generateReport(summary);

        CsvSchema.Builder csvSchemaBuilder = CsvSchema.builder();
        csvSchemaBuilder.addColumn("stationId");
        csvSchemaBuilder.addColumn("stationName");
        if (Boolean.TRUE.equals(summary.getIncludeCameras())) {
            csvSchemaBuilder.addColumn("cameraId");
            csvSchemaBuilder.addColumn("bikeCount");
        }
        if (Boolean.TRUE.equals(summary.getIncludeSensors())) {
            csvSchemaBuilder.addColumn("sensorId");
            csvSchemaBuilder.addColumn("isOn");
        }
        csvSchemaBuilder.addColumn("timestamp");

        CsvSchema schema = csvSchemaBuilder.build().withHeader();

        csvMapper.writer(schema).writeValues(writer).writeAll(csvRows);
    }
}
