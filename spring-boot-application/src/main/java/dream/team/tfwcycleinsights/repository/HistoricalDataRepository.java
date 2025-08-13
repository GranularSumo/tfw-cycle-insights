package dream.team.tfwcycleinsights.repository;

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

    public List<ChartData> getAveragesByStation(int stationId,
                                                LocalDate start,
                                                LocalDate end) {
        String sql =
                "SELECT DATE_FORMAT(bcu.timestamp, '%Y-%m-%d') AS date, " +
                        "       ROUND(AVG(bcu.bike_count)) AS avg_count " +
                        "FROM bicycle_count_update bcu " +
                        "JOIN station_cameras sc ON bcu.camera_id = sc.camera_id " +
                        "WHERE sc.station_id = ? " +
                        "  AND DATE(bcu.timestamp) >= ? " +
                        "  AND DATE(bcu.timestamp) <= ? " +
                        "GROUP BY DATE_FORMAT(bcu.timestamp, '%Y-%m-%d') " +
                        "ORDER BY DATE_FORMAT(bcu.timestamp, '%Y-%m-%d')";

        Date startDate = Date.valueOf(start);
        Date endDate = Date.valueOf(end);

        return jdbc.query(
                sql,
                (rs, rowNum) -> new ChartData(
                        rs.getString("date"),
                        null,
                        rs.getInt("avg_count")
                ),
                stationId,
                startDate,
                endDate
        );
    }

    public List<ChartData> getMaxCountsByStation(int stationId,
                                                 LocalDate start,
                                                 LocalDate end) {
        String sql =
                "SELECT CAST(bcu.timestamp AS DATE) AS date, " +
                        "       MAX(bcu.bike_count) AS max_count " +
                        "FROM bicycle_count_update bcu " +
                        "JOIN station_cameras sc ON bcu.camera_id = sc.camera_id " +
                        "WHERE sc.station_id = ? " +
                        "  AND CAST(bcu.timestamp AS DATE) >= ? " +
                        "  AND CAST(bcu.timestamp AS DATE) <= ? " +
                        "GROUP BY CAST(bcu.timestamp AS DATE) " +
                        "ORDER BY CAST(bcu.timestamp AS DATE)";

        Date startDate = Date.valueOf(start);
        Date endDate = Date.valueOf(end);

        return jdbc.query(
                sql,
                (rs, rowNum) -> new ChartData(
                        rs.getDate("date").toString(),
                        null,
                        rs.getInt("max_count")
                ),
                stationId,
                startDate,
                endDate
        );
    }

    /**
     * Overloaded method to retrieve max bicycle counts per day for a station without date filtering.
     * <p>
     * This method exists primarily to handle the database compatibility issue between production
     * and testing environments:
     * - Production: Uses MariaDB/MySQL which supports DATE_FORMAT() function
     * - Testing: Uses H2 database which requires standard SQL CAST() function
     * <p>
     * When API requests are made without date parameters (start=null, end=null), this method
     * is called by the service layer to avoid null pointer exceptions and provide a clean
     * separation between filtered and unfiltered queries.
     * <p>
     * Technical Context:
     * - The main getMaxCountsByStation(int, LocalDate, LocalDate) method handles date-filtered queries
     * - This overload handles unfiltered queries (all historical data for a station)
     * - Both methods use database-agnostic CAST() instead of MySQL-specific DATE_FORMAT()
     * - This ensures integration tests pass with H2 while maintaining MySQL compatibility
     *
     * @param stationId The ID of the station to retrieve max counts for
     * @return List of ChartData containing date and max bicycle count per day, ordered chronologically
     * @see #getMaxCountsByStation(int, LocalDate, LocalDate) for a date-filtered version
     */
    public List<ChartData> getMaxCountsByStation(int stationId) {
        String sql =
                "SELECT CAST(bcu.timestamp AS DATE) AS date, " +
                        "       MAX(bcu.bike_count) AS max_count " +
                        "FROM bicycle_count_update bcu " +
                        "JOIN station_cameras sc ON bcu.camera_id = sc.camera_id " +
                        "WHERE sc.station_id = ? " +
                        "GROUP BY CAST(bcu.timestamp AS DATE) " +
                        "ORDER BY CAST(bcu.timestamp AS DATE)";

        return jdbc.query(
                sql,
                (rs, rowNum) -> new ChartData(
                        rs.getDate("date").toString(),
                        null,
                        rs.getInt("max_count")
                ),
                stationId
        );
    }
}

