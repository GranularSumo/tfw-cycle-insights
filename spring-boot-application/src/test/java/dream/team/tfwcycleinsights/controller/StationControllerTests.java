package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.service.StationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.MediaType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Arrays;

@WebMvcTest(StationController.class)
public class StationControllerTests {

  @Autowired
  private MockMvc mockMvc;

  @MockitoBean
  private StationService stationService;

  @Test
  void testGetAllStations() throws Exception {
    Station station1 = new Station();

    station1.setId(1);
    station1.setName("test");
    station1.setCapacity(40);

    Station station2 = new Station();
    station2.setId(2);
    station2.setName("test2");
    station2.setCapacity(45);

    when(stationService.getAllStations())
            .thenReturn(Arrays.asList(station1, station2));

    mockMvc.perform(get("http://localhost:8080/api/stations")
                    .accept(String.valueOf(MediaType.APPLICATION_JSON)))
            .andExpect(status().isOk())
            .andExpect(content().contentType(
                    String.valueOf(MediaType.APPLICATION_JSON)))
            .andExpect(jsonPath("$.length()")
                    .value(2))
            .andExpect(jsonPath("$[0].name")
                    .value("test"))
            .andExpect(jsonPath("$[1].capacity")
                    .value(45));

  }
}
