package dream.team.tfwcycleinsights.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import dream.team.tfwcycleinsights.controller.FileUploadController;
import dream.team.tfwcycleinsights.DTO.BicycleCountDTO;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;


import java.time.LocalDateTime;

import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.view;

@WebMvcTest(FileUploadController.class)
class BicycleCountControllerTests {

    @MockitoBean
    private BicycleCountService bicycleCountService;

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void formLoadsCorrectly() throws Exception {
        mockMvc.perform(get("/upload")).andExpect(status().isOk())
                .andExpect(view().name("imageUpload"));
    }

    @Test
    void submitsCorrectly() throws Exception {
        BicycleCountDTO count = new BicycleCountDTO(1,
                LocalDateTime.of(2025, 10, 10, 10, 10, 10, 381).toString(),
                "Station", "CA1");
        String json = objectMapper.writeValueAsString(count);

        mockMvc.perform(post("/upload").contentType(MediaType.APPLICATION_JSON)
                        .content(json)).andExpect(status().isCreated())
                .andExpect(jsonPath("$.count").value(1));

        verify(bicycleCountService, times(1)).save(1);

    }


}
