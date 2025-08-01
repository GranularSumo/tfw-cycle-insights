package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.ReportSummary;
import dream.team.tfwcycleinsights.util.ReportCsvExport;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ReportsController.class)
public class ReportControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ReportCsvExport csvExport;

    @Test
    void validateThatCsvReportReturns200AndCallsReportCsvExport()
            throws Exception {

        String payload = """
                    {
                      "stationIds": [1, 2],
                      "start": "2024-01-01T00:00:00",
                      "end": "2024-12-31T23:59:59",
                      "includeCameras": true,
                      "includeSensors": false
                    }
                """;

        mockMvc.perform(post("/api/report")
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.valueOf("text/csv"))
                        .content(payload))
                .andExpect(status().isOk());
        verify(csvExport).writeCsv(any(ReportSummary.class), any());
    }

    @Test
    void testMissingStartDateAndReturn400() throws Exception {
        String payload = """
                {
                    "stationIds": [1, 2],
                    "end": "2024-12-31T23:59:59",
                        "includeCameras": true,
                        "includeSensors": true
                }
                """;

        mockMvc.perform(post("/api/report")
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept("text/csv")
                        .content(payload))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testMissingEndDateAndReturn400() throws Exception {
        String payload = """
                {
                    "stationIds": [1, 2],
                    "start": "2024-12-31T23:59:59",
                        "includeCameras": true,
                        "includeSensors": true
                }
                """;

        mockMvc.perform(post("/api/report")
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept("text/csv")
                        .content(payload))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testInvalidDateFormatReturn400() throws Exception {
        String payload = """
                {
                    "stationIds": [1, 2],
                    "start": "2024-12-31T23:59:59",
                        "includeCameras": true,
                        "includeSensors": true
                }
                """;

        mockMvc.perform(post("/api/report")
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept("text/csv")
                        .content(payload))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testThatPayloadWithoutStationIdReturns200() throws Exception {
        doNothing().when(csvExport).writeCsv(any(ReportSummary.class), any());

        String payload = """
                    {
                      "stationIds": [],
                      "start": "2024-01-01T00:00:00",
                      "end": "2024-12-31T23:59:59",
                      "includeCameras": true,
                      "includeSensors": true
                    }
                """;

        mockMvc.perform(post("/api/report")
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept("text/csv")
                        .content(payload))
                .andExpect(status().isOk());

        verify(csvExport).writeCsv(any(ReportSummary.class), any());
    }

}
