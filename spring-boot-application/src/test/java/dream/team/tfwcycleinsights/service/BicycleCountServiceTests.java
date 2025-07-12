package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.object.BicycleCount;
import dream.team.tfwcycleinsights.repository.BicycleCountRepository;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;


public class BicycleCountServiceTests {

    private BicycleCountService bicycleCountService;
    private BicycleCountRepository bicycleCountRepository;

    @BeforeEach
    public void setUp() {
        bicycleCountRepository = Mockito.mock(BicycleCountRepository.class);
        bicycleCountService = new BicycleCountService(bicycleCountRepository);
    }

    @Test
    void countIsStoredCorrectly() throws Exception {
        bicycleCountService.save(381);
        List<Integer> list = bicycleCountService.findAll();
        Assertions.assertTrue(list.contains(381));
    }

    @Test
    void delegatesToRepositoryForLatestCount() {
        BicycleCount bikes =
                new BicycleCount(7, Timestamp.valueOf(LocalDateTime.now()), 1, 1, "Station");
        when(bicycleCountRepository.getLatestCountForStation(2)).thenReturn(
                bikes);

        BicycleCount result = bicycleCountService.getLatestCountForStation(2);

        assertEquals(bikes, result);
        verify(bicycleCountRepository).getLatestCountForStation(2);
    }

    @Test
    void saveAndFindAllBicycleCountService() {
        bicycleCountService.save(11);
        bicycleCountService.save(12);

        List<Integer> all = bicycleCountService.findAll();

        assertTrue(all.containsAll(List.of(11, 12)));
    }
}

