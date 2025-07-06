//package dream.team.tfwcycleinsights;
//
//import dream.team.tfwcycleinsights.controller.HistoricalDataChartAPIController;
//import dream.team.tfwcycleinsights.controller.HistoricalDataChartViewController;
//import org.junit.jupiter.api.Test;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
//import org.springframework.test.web.servlet.MockMvc;
//
//import static org.hamcrest.Matchers.contains;
//import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
//
//@WebMvcTest({HistoricalDataChartAPIController.class,
//        HistoricalDataChartViewController.class})
//public class APIMappingTest {
//
//    @Autowired
//    private MockMvc mvc;
//
//    //Testing APIMapping for fetching data for graphs
//    @Test
//    public void testHistoricalGraphAPIMapping() throws Exception {
//        mvc.perform(get("/HistoricalDataView"))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.years",
//                        contains(2020, 2021, 2022, 2023, 2024)));
//    }
//
//    //Testing fetching of chart display in html
//    @Test
//    public void testHistoricalGraphViewMapping() throws Exception {
//        mvc.perform(get("/HistoricalView"))
//                .andExpect(status().isOk());
//
//    }
//}
