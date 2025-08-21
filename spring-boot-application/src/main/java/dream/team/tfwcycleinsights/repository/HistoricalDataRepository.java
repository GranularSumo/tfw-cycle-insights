package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.BicycleUpdateDTO;
import dream.team.tfwcycleinsights.dto.TimeGranularity;
import dream.team.tfwcycleinsights.object.ChartData;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.time.LocalDate;
import java.util.List;

@Repository
@RequiredArgsConstructor
public class HistoricalDataRepository {

    private final JdbcTemplate jdbc;

    private static final String BASE_QUERY = """
            FROM bicycle_count_update bcu
            JOIN station_cameras sc ON bcu.camera_id = sc.camera_id
            WHERE sc.station_id = ?
              AND CAST(bcu.timestamp AS DATE) >= ?
              AND CAST(bcu.timestamp AS DATE) <= ?
            """;

    public List<ChartData> getDailyAveragesByStation(int stationId,
                                                     LocalDate start,
                                                     LocalDate end) {
        String sql = """
                SELECT CAST(bcu.timestamp AS DATE) AS date, ROUND(AVG(bcu.bike_count)) AS avg_count
                """ + BASE_QUERY + """
                GROUP BY CAST(bcu.timestamp AS DATE)
                ORDER BY CAST(bcu.timestamp AS DATE)
                """;

        Date startDate = Date.valueOf(start);
        Date endDate = Date.valueOf(end);

        return jdbc.query(
                sql,
                (rs, rowNum) -> new ChartData(
                        rs.getDate("date").toString(),
                        null,
                        rs.getInt("avg_count")
                ),
                stationId,
                startDate,
                endDate
        );
    }


    /**
     * Gets all bicycle count updates for a station with timestamps.
     * Used by service layer to calculate correct max counts by summing cameras first.
     *
     * @param stationId The station ID to get updates for
     * @param start     Optional start date (null for no filtering)
     * @param end       Optional end date (null for no filtering)
     * @return List of BicycleUpdateDTO containing camera data
     */
    public List<BicycleUpdateDTO> getAllUpdatesForStation(int stationId,
                                                          LocalDate start,
                                                          LocalDate end) {
        boolean hasDateFilter = start != null && end != null;

        String sql;
        if (hasDateFilter) {
            sql = """
                    SELECT bcu.camera_id, bcu.timestamp, bcu.bike_count
                    """ + BASE_QUERY + """
                    ORDER BY bcu.timestamp
                    """;
        } else {
            sql = """
                    SELECT bcu.camera_id, bcu.timestamp, bcu.bike_count
                    FROM bicycle_count_update bcu
                    JOIN station_cameras sc ON bcu.camera_id = sc.camera_id
                    WHERE sc.station_id = ?
                    ORDER BY bcu.timestamp
                    """;
        }

        if (hasDateFilter) {
            Date startDate = Date.valueOf(start);
            Date endDate = Date.valueOf(end);
            return jdbc.query(sql, this::mapToBicycleUpdateDTO, stationId,
                    startDate, endDate);
        } else {
            return jdbc.query(sql, this::mapToBicycleUpdateDTO, stationId);
        }
    }

    // Gets averages by station with configurable time granularity.
    public List<ChartData> getAveragesByStationWithGranularity(int stationId,
                                                               LocalDate start,
                                                               LocalDate end,
                                                               TimeGranularity granularity) {
        String dateFormat = granularity.getMysqlDateFormat();
        String sql = """
                SELECT %s AS time_group, ROUND(AVG(bcu.bike_count)) AS avg_count
                """.formatted(dateFormat) + BASE_QUERY + """
                GROUP BY %s
                ORDER BY %s
                """.formatted(dateFormat, dateFormat);

        Date startDate = Date.valueOf(start);
        Date endDate = Date.valueOf(end);

        return jdbc.query(sql, this::mapToChartData, stationId, startDate,
                endDate);
    }


    private BicycleUpdateDTO mapToBicycleUpdateDTO(java.sql.ResultSet rs,
                                                   int rowNum)
            throws java.sql.SQLException {
        return new BicycleUpdateDTO(
                rs.getInt("camera_id"),
                rs.getTimestamp("timestamp"),
                rs.getInt("bike_count")
        );
    }

    private ChartData mapToChartData(java.sql.ResultSet rs, int rowNum)
            throws java.sql.SQLException {
        return new ChartData(
                rs.getString(1), // first column (date or time_group)
                null,
                rs.getInt(2)     // second column (avg_count)
        );
    }
}

