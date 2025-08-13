package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.ChartData;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;

import java.sql.Date;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class HistoricalDataRepositoryTests {

    @Mock
    private JdbcTemplate jdbcTemplate;

    private HistoricalDataRepository historicalDataRepository;

    @BeforeEach
    void setUp() {
        historicalDataRepository = new HistoricalDataRepository(jdbcTemplate);
    }

    @Test
    void getAveragesByStationShouldReturnChartDataListWhenDataExists()
            throws SQLException {
        // Arrange
        int stationId = 123;
        LocalDate start = LocalDate.of(2024, 1, 1);
        LocalDate end = LocalDate.of(2024, 1, 31);

        List<ChartData> expectedData = Arrays.asList(
                new ChartData("2024-01-01", null, 25),
                new ChartData("2024-01-02", null, 30),
                new ChartData("2024-01-03", null, 28)
        );

        when(jdbcTemplate.query(anyString(), any(RowMapper.class),
                any(Object[].class)))
                .thenReturn(expectedData);

        // Act
        List<ChartData> result =
                historicalDataRepository.getAveragesByStation(stationId, start,
                        end);

        // Assert
        assertNotNull(result);
        assertEquals(3, result.size());
        assertEquals(expectedData, result);

        verify(jdbcTemplate).query(anyString(), any(RowMapper.class),
                eq(stationId),
                eq(Date.valueOf(start)),
                eq(Date.valueOf(end)));
    }

    @Test
    void getAveragesByStationShouldReturnEmptyListWhenNoDataExists() {
        // Arrange
        int stationId = 999;
        LocalDate start = LocalDate.of(2024, 1, 1);
        LocalDate end = LocalDate.of(2024, 1, 31);

        when(jdbcTemplate.query(anyString(), any(RowMapper.class),
                any(Object[].class)))
                .thenReturn(List.of());

        // Act
        List<ChartData> result =
                historicalDataRepository.getAveragesByStation(stationId, start,
                        end);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    void getAveragesByStationShouldPassCorrectSqlQuery() {
        // Arrange
        int stationId = 123;
        LocalDate start = LocalDate.of(2025, 1, 1);
        LocalDate end = LocalDate.of(2025, 1, 31);

        String expectedSql =
                "SELECT DATE_FORMAT(bcu.timestamp, '%Y-%m-%d') AS date, " +
                        "       ROUND(AVG(bcu.bike_count)) AS avg_count " +
                        "FROM bicycle_count_update bcu " +
                        "JOIN station_cameras sc ON bcu.camera_id = sc.camera_id " +
                        "WHERE sc.station_id = ? " +
                        "  AND DATE(bcu.timestamp) >= ? " +
                        "  AND DATE(bcu.timestamp) <= ? " +
                        "GROUP BY DATE_FORMAT(bcu.timestamp, '%Y-%m-%d') " +
                        "ORDER BY DATE_FORMAT(bcu.timestamp, '%Y-%m-%d')";

        when(jdbcTemplate.query(anyString(), any(RowMapper.class),
                any(Object[].class)))
                .thenReturn(List.of());

        // Act
        historicalDataRepository.getAveragesByStation(stationId, start, end);

        // Assert
        verify(jdbcTemplate).query(eq(expectedSql), any(RowMapper.class),
                eq(stationId),
                eq(Date.valueOf(start)),
                eq(Date.valueOf(end)));
    }

    @Test
    void getAveragesByStationShouldPassCorrectParameters() {
        // Arrange
        int stationId = 456;
        LocalDate start = LocalDate.of(2023, 12, 15);
        LocalDate end = LocalDate.of(2023, 12, 31);

        when(jdbcTemplate.query(anyString(), any(RowMapper.class),
                any(Object[].class)))
                .thenReturn(List.of());

        // Act
        historicalDataRepository.getAveragesByStation(stationId, start, end);

        // Assert
        verify(jdbcTemplate).query(anyString(), any(RowMapper.class),
                eq(456),
                eq(Date.valueOf(LocalDate.of(2023, 12, 15))),
                eq(Date.valueOf(LocalDate.of(2023, 12, 31))));
    }


    @Test
    void getAveragesByStationShouldHandleDateConversionCorrectly() {
        // Arrange
        int stationId = 789;
        LocalDate start = LocalDate.of(2024, 2, 29); // Leap year date
        LocalDate end = LocalDate.of(2024, 3, 1);

        when(jdbcTemplate.query(anyString(), any(RowMapper.class),
                any(Object[].class)))
                .thenReturn(List.of());

        // Act
        historicalDataRepository.getAveragesByStation(stationId, start, end);

        // Assert - verify that LocalDate is properly converted to java.sql.Date
        verify(jdbcTemplate).query(anyString(), any(RowMapper.class),
                eq(789),
                eq(Date.valueOf("2024-02-29")),
                eq(Date.valueOf("2024-03-01")));
    }

    @Test
    void getAveragesByStationShouldHandleSingleDayRange() {
        // Arrange
        int stationId = 100;
        LocalDate singleDay = LocalDate.of(2024, 6, 15);

        when(jdbcTemplate.query(anyString(), any(RowMapper.class),
                any(Object[].class)))
                .thenReturn(
                        List.of(new ChartData("2024-06-15", null, 35)));

        // Act
        List<ChartData> result =
                historicalDataRepository.getAveragesByStation(stationId,
                        singleDay,
                        singleDay);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(jdbcTemplate).query(anyString(), any(RowMapper.class),
                eq(100),
                eq(Date.valueOf(singleDay)),
                eq(Date.valueOf(singleDay)));
    }

    @Test
    void getMaxCountsByStationShouldReturnChartDataListWhenDataExists()
            throws SQLException {
        // Arrange
        int stationId = 123;
        LocalDate start = LocalDate.of(2024, 1, 1);
        LocalDate end = LocalDate.of(2024, 1, 31);

        List<ChartData> expectedData = Arrays.asList(
                new ChartData("2024-01-01", null, 50),
                new ChartData("2024-01-02", null, 65),
                new ChartData("2024-01-03", null, 42)
        );

        when(jdbcTemplate.query(anyString(), any(RowMapper.class),
                any(Object[].class)))
                .thenReturn(expectedData);

        // Act
        List<ChartData> result =
                historicalDataRepository.getMaxCountsByStation(stationId, start,
                        end);

        // Assert
        assertNotNull(result);
        assertEquals(3, result.size());
        assertEquals(expectedData, result);

        verify(jdbcTemplate).query(anyString(), any(RowMapper.class),
                eq(stationId),
                eq(Date.valueOf(start)),
                eq(Date.valueOf(end)));
    }

    @Test
    void getMaxCountsByStationShouldPassCorrectSqlQuery() {
        // Arrange
        int stationId = 123;
        LocalDate start = LocalDate.of(2025, 1, 1);
        LocalDate end = LocalDate.of(2025, 1, 31);

        String expectedSql =
                "SELECT CAST(bcu.timestamp AS DATE) AS date, " +
                        "       MAX(bcu.bike_count) AS max_count " +
                        "FROM bicycle_count_update bcu " +
                        "JOIN station_cameras sc ON bcu.camera_id = sc.camera_id " +
                        "WHERE sc.station_id = ? " +
                        "  AND CAST(bcu.timestamp AS DATE) >= ? " +
                        "  AND CAST(bcu.timestamp AS DATE) <= ? " +
                        "GROUP BY CAST(bcu.timestamp AS DATE) " +
                        "ORDER BY CAST(bcu.timestamp AS DATE)";

        when(jdbcTemplate.query(anyString(), any(RowMapper.class),
                any(Object[].class)))
                .thenReturn(List.of());

        // Act
        historicalDataRepository.getMaxCountsByStation(stationId, start, end);

        // Assert
        verify(jdbcTemplate).query(eq(expectedSql), any(RowMapper.class),
                eq(stationId),
                eq(Date.valueOf(start)),
                eq(Date.valueOf(end)));
    }
}

