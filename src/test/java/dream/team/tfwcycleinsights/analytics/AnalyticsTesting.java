package dream.team.tfwcycleinsights.analytics;

import dream.team.tfwcycleinsights.controller.AnalyticsController;
import dream.team.tfwcycleinsights.objects.ChartData;
import dream.team.tfwcycleinsights.services.AnalyticsService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.model;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.view;

public class AnalyticsTesting {

    private MockMvc testMVC;

    @Mock
    private AnalyticsService analyticsService;

    @InjectMocks
    private AnalyticsController analyticsController;

    @BeforeEach
    void setup() {
        MockitoAnnotations.openMocks(this);
        analyticsController = new AnalyticsController(analyticsService);
        testMVC = MockMvcBuilders.standaloneSetup(analyticsController).build();
    }

    @Test
    void testLoadsData() throws Exception {
        List<ChartData> mockData = List.of(
                new ChartData("2025-06-21", "Cardiff", 50),
                new ChartData("2025-06-22", "Newport", 100)
        );

        when(analyticsService.generateMockData("Cardiff")).thenReturn(mockData);

        testMVC.perform(get("/analytics"))
                .andExpect(status().isOk())
                .andExpect(view().name("analyticsPage"))
                .andExpect(model().attributeExists("displayData"))
                .andExpect(model().attribute("stationName", "Cardiff"))
                .andExpect(model().attribute("startDate", "2025-06-21"))
                .andExpect(model().attribute("endDate", "2025-06-22"));
    }
}
