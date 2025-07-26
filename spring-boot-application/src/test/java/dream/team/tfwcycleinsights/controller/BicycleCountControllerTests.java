package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.StationUsageDTO;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;


@WebMvcTest(BicycleCountController.class)

public class BicycleCountControllerTests {
    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private BicycleCountService service;

    @Test
    void currentUsageOk() throws Exception {

        StationUsageDTO dto = new StationUsageDTO(
                7,
                10,
                6,
                0.6,
                false,
                LocalDateTime.of(2025, 7, 21, 12, 0)
        );
        Mockito.when(service.getLiveUsage(eq(7))).thenReturn(dto);

        mvc.perform(get("/api/stations/7/current-usage"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.stationId").value(7))
                .andExpect(jsonPath("$.usageRate").value(0.6))
                .andExpect(jsonPath("$.overCapacity").value(false));
    }
}

