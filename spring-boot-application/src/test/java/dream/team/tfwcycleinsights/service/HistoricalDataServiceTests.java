package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.BicycleUpdateDTO;
import dream.team.tfwcycleinsights.object.ChartData;
import dream.team.tfwcycleinsights.repository.HistoricalDataRepository;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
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

        when(repo.getDailyAveragesByStation(2,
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
        // Mocks the new getAllUpdatesForStation method with DTOs
        when(repo.getAllUpdatesForStation(1,
                LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-03")))
                .thenReturn(List.of(
                        // Camera 1 readings
                        new BicycleUpdateDTO(1, Timestamp.valueOf(
                                LocalDateTime.parse("2025-07-01T10:00:00")),
                                15),
                        new BicycleUpdateDTO(1, Timestamp.valueOf(
                                LocalDateTime.parse("2025-07-01T14:00:00")),
                                10),
                        // Camera 2 readings
                        new BicycleUpdateDTO(2, Timestamp.valueOf(
                                LocalDateTime.parse("2025-07-01T12:00:00")),
                                10), // Total: 20 at this time
                        new BicycleUpdateDTO(2, Timestamp.valueOf(
                                LocalDateTime.parse("2025-07-02T10:00:00")),
                                25), // Total: 35 at this time
                        new BicycleUpdateDTO(1, Timestamp.valueOf(
                                LocalDateTime.parse("2025-07-03T10:00:00")),
                                18), // Total: 43 at this time
                        new BicycleUpdateDTO(2, Timestamp.valueOf(
                                LocalDateTime.parse("2025-07-03T14:00:00")), 10)
                        // Total: 28 at this time
                ));

        Map<String, Integer> map = svc.getMaxCountsByStation(
                1, LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-03"));

        assertThat(map).hasSize(3)
                .containsEntry("2025-07-01", 20)
                .containsEntry("2025-07-02", 35)
                .containsEntry("2025-07-03", 43); // Max of 43 and 28
    }
}
