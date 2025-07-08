//package dream.team.tfwcycleinsights.analytics;
//
//import dream.team.tfwcycleinsights.controller.AnalyticsApiController;
//import dream.team.tfwcycleinsights.object.ChartData;
//import dream.team.tfwcycleinsights.service.AnalyticsService;
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.Test;
//import org.mockito.InjectMocks;
//import org.mockito.Mock;
//import org.mockito.MockitoAnnotations;
//import org.springframework.test.web.servlet.MockMvc;
//import org.springframework.test.web.servlet.setup.MockMvcBuilders;
//
//import java.util.List;
//
//import static org.mockito.Mockito.when;
//import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
//
//public class AnalyticsApiTesting {
//
//    private MockMvc testMVC;
//
//    @Mock
//    private AnalyticsService analyticsService;
//
//    @InjectMocks
//    private AnalyticsApiController analyticsApiController;
//
//    @BeforeEach
//    void setup() {
//        MockitoAnnotations.openMocks(this);
//        analyticsApiController = new AnalyticsApiController(analyticsService);
//        testMVC =
//                MockMvcBuilders.standaloneSetup(analyticsApiController).build();
//    }
//
//    //Testing for visual analytics retrieval
//    @Test
//    void testMockApiReturnsData() throws Exception {
//        List<ChartData> mockData = List.of(
//                new ChartData("2025-06-21", "Cardiff", 50),
//                new ChartData("2025-06-22", "Newport", 100)
//        );
//
//        when(analyticsService.generateMockDataMultiple(
//                List.of("Cardiff"))).thenReturn(mockData);
//
//        testMVC.perform(get("/mockApi/analytics").param("stations", "Cardiff"))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$[0].date").value("2025-06-21"))
//                .andExpect(jsonPath("$[0].stationName").value("Cardiff"))
//                .andExpect(jsonPath("$[0].occupancy").value(50));
//    }
//
//    //Testing for image upload dropdown retrieval
//    @Test
//    void testMockAPIForDropdown() throws Exception {
//        testMVC.perform(get("/mockApi/mockStationNames"))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$[0]").value("Cardiff"))
//                .andExpect(jsonPath("$.length()").value(4));
//        testMVC.perform(get("/mockApi/mockTrainNames"))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$[0]").value("Thomas"))
//                .andExpect(jsonPath("$.length()").value(4));
//    }
//}
