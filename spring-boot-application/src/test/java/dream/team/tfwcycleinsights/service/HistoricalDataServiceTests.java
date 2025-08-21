package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.TimeGranularity;
import dream.team.tfwcycleinsights.repository.StationTotalRepository;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;
import static org.mockito.MockitoAnnotations.openMocks;

class HistoricalDataServiceTests {

    @Mock
    StationTotalRepository stationTotalRepo;
    @InjectMocks
    HistoricalDataService svc;

    HistoricalDataServiceTests() {
        openMocks(this);
    }

    @Test
    void getDailyAveragesByStationReturnsCorrectData() {
        Map<String, Integer> expectedData = new LinkedHashMap<>();
        expectedData.put("2025-07-01", 4);
        expectedData.put("2025-07-02", 5);
        expectedData.put("2025-07-03", 6);

        when(stationTotalRepo.getDailyAverages(2,
                LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-03")))
                .thenReturn(expectedData);

        Map<String, Integer> map = svc.getDailyAveragesByStation(
                2, LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-03"));

        assertThat(map).isEqualTo(expectedData);
    }

    @Test
    void getMaxCountsByStationReturnsCorrectData() {
        Map<String, Integer> expectedData = new LinkedHashMap<>();
        expectedData.put("2025-07-01", 20);
        expectedData.put("2025-07-02", 35);
        expectedData.put("2025-07-03", 43);

        when(stationTotalRepo.getDailyMaximums(1,
                LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-03")))
                .thenReturn(expectedData);

        Map<String, Integer> map = svc.getMaxCountsByStation(
                1, LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-03"));

        assertThat(map).isEqualTo(expectedData);
    }

    @Test
    void getAveragesByStationWithGranularityUsesCorrectMethod() {
        Map<String, Integer> expectedData = new LinkedHashMap<>();
        expectedData.put("2025-07-01 10:00", 15);
        expectedData.put("2025-07-01 11:00", 20);

        when(stationTotalRepo.getAveragesWithGranularity(1,
                LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-01"),
                TimeGranularity.HOURLY))
                .thenReturn(expectedData);

        Map<String, Integer> map = svc.getDailyAveragesByStation(
                1, LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-01"),
                TimeGranularity.HOURLY);

        assertThat(map).isEqualTo(expectedData);
    }

    @Test
    void getMaxCountsByStationWithGranularityUsesCorrectMethod() {
        Map<String, Integer> expectedData = new LinkedHashMap<>();
        expectedData.put("2025-07-01 10:00", 25);
        expectedData.put("2025-07-01 11:00", 30);

        when(stationTotalRepo.getMaximumsWithGranularity(1,
                LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-01"),
                TimeGranularity.HOURLY))
                .thenReturn(expectedData);

        Map<String, Integer> map = svc.getMaxCountsByStation(
                1, LocalDate.parse("2025-07-01"),
                LocalDate.parse("2025-07-01"),
                TimeGranularity.HOURLY);

        assertThat(map).isEqualTo(expectedData);
    }
}
