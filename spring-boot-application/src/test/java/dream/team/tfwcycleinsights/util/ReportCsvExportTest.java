package dream.team.tfwcycleinsights.util;

import dream.team.tfwcycleinsights.dto.ReportDTO;
import dream.team.tfwcycleinsights.dto.ReportSummary;
import dream.team.tfwcycleinsights.service.ReportService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.IOException;
import java.io.StringWriter;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;


@ExtendWith(MockitoExtension.class)
public class ReportCsvExportTest {

    @Mock
    private ReportService reportService;

    @InjectMocks
    private ReportCsvExport reportCsvExport;

    private ReportSummary reportSummary;

    private LocalDateTime ts;
    private static final DateTimeFormatter defaultPattern =
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS");

    @BeforeEach
    void setUp() {
        //timestamp for testing
        ts = LocalDateTime.of(2025, 7, 2, 12, 0, 0, 123_000_000);
        //Create test ReportSummary
        reportSummary = new ReportSummary();
        reportSummary.setStationIds(List.of(1L));
        reportSummary.setStart(ts.minusDays(1));
        reportSummary.setEnd(ts.plusDays(1));
    }

    @Test
    void testWritingWithNoMetricsReturnStationNameAndTsOnly()
            throws IOException {
        reportSummary.setIncludeCameras(false);
        reportSummary.setIncludeSensors(false);

        ReportDTO reportDTO =
                new ReportDTO(1L, "station1", null, null, null, null, ts);
        when(reportService.generateReport(reportSummary)).thenReturn(
                List.of(reportDTO));

        StringWriter writer = new StringWriter();
        reportCsvExport.writeCsv(reportSummary, writer);
        String csv = writer.toString();

        //Assert that headers and rows return the correct results
        assertThat(csv).startsWith("stationName,ts\n");
        //row return
        assertThat(csv).contains("station1\",2025-07-02T12:00:00.123\n");
    }

    @Test
    void testWritingWithCameraOnlyReturnsCorrectColumns()
            throws IOException {
        reportSummary.setIncludeCameras(true);
        reportSummary.setIncludeSensors(false);

        ReportDTO reportDTO =
                new ReportDTO(1L, "Station1", 1L, 5, null, null, ts);
        when(reportService.generateReport(reportSummary)).thenReturn(
                List.of(reportDTO));

        StringWriter writer = new StringWriter();
        reportCsvExport.writeCsv(reportSummary, writer);
        String csv = writer.toString();

        // header should be stationName,cameraId,bikeCount,ts
        assertThat(csv).startsWith("stationName,cameraId,bikeCount,ts\n");
        // row return
        assertThat(csv).contains("Station1\",1,5,2025-07-02T12:00:00.123\n");

    }

    @Test
    void testWritingWithSensorOnlyReturnsCorrectColumns()
            throws IOException {
        reportSummary.setIncludeCameras(false);
        reportSummary.setIncludeSensors(true);

        ReportDTO reportDTO =
                new ReportDTO(1L, "Station1", null, null, 1L, true, ts);
        when(reportService.generateReport(reportSummary)).thenReturn(
                List.of(reportDTO));

        StringWriter writer = new StringWriter();
        reportCsvExport.writeCsv(reportSummary, writer);
        String csv = writer.toString();

        // header should be stationName,sensorId,isOn,ts
        assertThat(csv).startsWith("stationName,sensorId,isOn,ts\n");
        // row return
        assertThat(csv).contains(
                "Station1\",1,true,2025-07-02T12:00:00.123\n");
    }

    @Test
    void testWritingWithBothMetricsReturnsAllColumns() throws IOException {
        reportSummary.setIncludeCameras(true);
        reportSummary.setIncludeSensors(true);


        ReportDTO reportDTO =
                new ReportDTO(1L, "Station1", 1L, 5, 2L, false, ts);
        when(reportService.generateReport(reportSummary)).thenReturn(
                List.of(reportDTO));

        StringWriter writer = new StringWriter();
        reportCsvExport.writeCsv(reportSummary, writer);
        String csv = writer.toString();

        // header should be stationName,cameraId,bikeCount,sensorId,isOn,ts
        assertThat(csv).startsWith(
                "stationName,cameraId,bikeCount,sensorId,isOn,ts\n");
        // row return
        assertThat(csv).contains(
                "Station1\",1,5,2,false,2025-07-02T12:00:00.123\n");

    }
}
