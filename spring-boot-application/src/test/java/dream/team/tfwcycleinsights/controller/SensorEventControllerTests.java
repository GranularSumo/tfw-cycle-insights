package dream.team.tfwcycleinsights.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import dream.team.tfwcycleinsights.service.SensorEventService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.MediaType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.OffsetDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(SensorEventController.class)
public class SensorEventControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private SensorEventService sensorEventService;

    @Test
    void testPostSensorEventInvalidPayloadReturnsBadRequest()
            throws Exception {
        // Missing sensorId field (invalid JSON)
        String invalidJson = "{\"stationId\":1,\"isOn\":true}";
        mockMvc.perform(post("http://localhost:8080/api/sensors/events")
                        .contentType(String.valueOf(MediaType.APPLICATION_JSON))
                        .content(invalidJson))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testSendStationAndSensorData() throws Exception {
        var dto = new SensorEventDTO(1L, 1L, true, OffsetDateTime.now());
        mockMvc.perform(post("http://localhost:8080/api/sensors/events")
                        .contentType(String.valueOf(MediaType.APPLICATION_JSON))
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated());

        verify(sensorEventService).record(any(SensorEventDTO.class));
    }


}
