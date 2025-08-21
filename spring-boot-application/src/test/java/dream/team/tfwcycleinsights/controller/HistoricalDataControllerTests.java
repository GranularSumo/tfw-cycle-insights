package dream.team.tfwcycleinsights.controller;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import dream.team.tfwcycleinsights.service.HistoricalDataService;
import dream.team.tfwcycleinsights.dto.TimeGranularity;

import java.time.LocalDate;
import java.util.Map;

import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


@WebMvcTest(HistoricalDataController.class)
public class HistoricalDataControllerTests {
    @Autowired
    MockMvc mvc;

    @MockitoBean
    HistoricalDataService historicalDataService;

    @Test
    void returnsDailyAveragesWithDates() throws Exception {
        int id = 42;
        LocalDate from = LocalDate.of(2025, 7, 1);
        LocalDate to = LocalDate.of(2025, 7, 5);

        Mockito.when(historicalDataService.getDailyAveragesByStation(eq(id),
                        eq(from), eq(to), eq(TimeGranularity.DAILY)))
                .thenReturn(Map.of("2025-07-01", 4,
                        "2025-07-02", 6));

        mvc.perform(get("/api/stations/{id}/historical-data", id)
                        .param("start", "2025-07-01")
                        .param("end", "2025-07-05"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.['2025-07-01']").value(4))
                .andExpect(jsonPath("$.['2025-07-02']").value(6));
    }

    @Test
    void passesNullsWhenNoQueryParams() throws Exception {
        Mockito.when(
                        historicalDataService.getDailyAveragesByStation(7, null, null, TimeGranularity.DAILY))
                .thenReturn(Map.of());

        mvc.perform(get("/api/stations/7/historical-data"))
                .andExpect(status().isOk());
    }
}
