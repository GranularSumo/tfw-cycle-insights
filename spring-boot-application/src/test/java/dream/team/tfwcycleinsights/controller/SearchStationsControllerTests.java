package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.controller.StationController;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(StationController.class)
class SearchStationsControllerTests {
    @Autowired
    private MockMvc mockMvc;

    @Test
    void filteringReturnsExpectedStation() throws Exception {
        mockMvc.perform(get("/stations")
                        .param("search", "Cardiff")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                // Makes sure the result has the right name
                .andExpect(jsonPath("$[0].name").value("Cardiff Central"));
    }

    @Test
    void incorrectStationsNotReturned() throws Exception {
        mockMvc.perform(get("/stations")
                        .param("search", "Cardiff")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                // Makes sure 'Aberystwyth' is not in the filtered results
                .andExpect(jsonPath("$[?(@.name=='Aberystwyth')]").isEmpty());
    }

    @Test
    void noMatchReturnsEmptyList() throws Exception {
        mockMvc.perform(get("/stations")
                        .param("search", "NoSuchStation")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }
}
