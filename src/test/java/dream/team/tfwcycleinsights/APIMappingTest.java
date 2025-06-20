package dream.team.tfwcycleinsights;

import com.jayway.jsonpath.JsonPath;
import dream.team.tfwcycleinsights.controller.HistoricalDataChartAPIController;
import dream.team.tfwcycleinsights.controller.HistoricalDataChartViewController;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.collection.IsCollectionWithSize.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({HistoricalDataChartAPIController.class,
        HistoricalDataChartViewController.class})
public class APIMappingTest {

    private static final Logger log =
            LoggerFactory.getLogger(APIMappingTest.class);
    @Autowired
    private MockMvc mvc;

    @Test
    public void TestHistoricalGraphAPIMapping() throws Exception {
        mvc.perform(get("/HistoricalDataView"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.years",
                        contains(2020, 2021, 2022, 2023, 2024)));
    }

    @Test
    public void TestHistoricalGraphViewMapping() throws Exception {
        mvc.perform(get("http://localhost:8080/HistoricalView"))
                .andExpect(status().isOk());

    }
}
