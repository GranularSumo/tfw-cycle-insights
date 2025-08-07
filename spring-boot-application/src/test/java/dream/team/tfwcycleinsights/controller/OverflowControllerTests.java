package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.service.BicycleCountService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.Map;

import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(OverflowController.class)
class OverflowControllerTests {

    @Autowired
    MockMvc mvc;

    @MockitoBean
    BicycleCountService bicycleCountService;

    @Test
    void returnsFrequency() throws Exception {
        int id = 5;
        LocalDate from = LocalDate.parse("2025-07-10");
        LocalDate to = LocalDate.parse("2025-07-12");

        Mockito.when(
                        bicycleCountService.overflowFrequency(eq(id), eq(from), eq(to)))
                .thenReturn(Map.of("2025-07-10", 2,
                        "2025-07-12", 1));

        mvc.perform(get("/api/stations/{id}/overflow-frequency", id)
                        .param("start", "2025-07-10")
                        .param("end", "2025-07-12"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.['2025-07-10']").value(2))
                .andExpect(jsonPath("$.['2025-07-12']").value(1));
    }
}
