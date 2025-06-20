package dream.team.tfwcycleinsights;

import com.fasterxml.jackson.databind.ObjectMapper;
import dream.team.tfwcycleinsights.DTO.BicycleCountDTO;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.view;

@WebMvcTest
@DisplayName("Bicycle count tests")
public class BicycleCountTests {

  @Autowired
  MockMvc mockMvc;

  @Autowired
  ObjectMapper mapper;

  @Test
  @DisplayName("GET /upload serves the form view")
  void formLoadsCorrectly() throws Exception {
    mockMvc.perform(get("/upload"))
            .andExpect(status().isOk())
            .andExpect(view().name("imageUpload"));
  }

  @Test
  @DisplayName("POST /upload accepts JSON and echoes the value")
  void imageSubmissionReturnsCount() throws Exception {
    var dto = new BicycleCountDTO(456);
    var json = mapper.writeValueAsString(dto);

    mockMvc.perform(post("/upload")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(json))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("saved"))
            .andExpect(jsonPath("$.received").value(456));
  }
}
