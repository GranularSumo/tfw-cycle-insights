package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.repository.BicycleCountRepository;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.List;


public class BicycleCountServiceTests {

    private BicycleCountService bicycleCountService;

    @BeforeEach
    public void setUp() {
        BicycleCountRepository mockRepo =
                Mockito.mock(BicycleCountRepository.class);
        bicycleCountService = new BicycleCountService(mockRepo);
    }

    @Test
    void countIsStoredCorrectly() throws Exception {
        bicycleCountService.save(381);
        List<Integer> list = bicycleCountService.findAll();
        Assertions.assertTrue(list.contains(381));
    }
}
