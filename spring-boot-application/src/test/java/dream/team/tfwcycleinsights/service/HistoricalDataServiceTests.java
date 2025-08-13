package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.object.ChartData;
import dream.team.tfwcycleinsights.repository.HistoricalDataRepository;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;
import static org.mockito.MockitoAnnotations.openMocks;

class HistoricalDataServiceTests {

    @Mock
    HistoricalDataRepository repo;
    @InjectMocks
    HistoricalDataService svc;

    HistoricalDataServiceTests() {
        openMocks(this);
    }

    @Test
    void duplicatesAreDroppedFirstValueKept() {

        when(repo.getAveragesByStation(2,
                LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-03")))
                .thenReturn(List.of(
                        new ChartData("2025-07-01", null, 4),
                        new ChartData("2025-07-02", null, 5),
                        new ChartData("2025-07-02", null, 9) // duplicate day!
                ));

        Map<String, Integer> map = svc.getDailyAveragesByStation(
                2, LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-03"));

        assertThat(map).containsEntry("2025-07-02", 5)
                .doesNotContainValue(9);
    }

    @Test
    void getMaxCountsByStationReturnsMappedData() {
        when(repo.getMaxCountsByStation(1,
                LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-03")))
                .thenReturn(List.of(
                        new ChartData("2025-07-01", null, 20),
                        new ChartData("2025-07-02", null, 35),
                        new ChartData("2025-07-03", null, 28)
                ));

        Map<String, Integer> map = svc.getMaxCountsByStation(
                1, LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-03"));

        assertThat(map).hasSize(3)
                .containsEntry("2025-07-01", 20)
                .containsEntry("2025-07-02", 35)
                .containsEntry("2025-07-03", 28);
    }
    
}
