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
                        "       ROUND(AVG(bcu.bike_count))      AS avg_count " +
                        "FROM bicycle_count_update bcu " +
                        "JOIN station_cameras sc ON bcu.camera_id = sc.camera_id " +
                        "WHERE sc.station_id      = ? " +
                        "  AND DATE(bcu.timestamp) >= ? " +
                        "  AND DATE(bcu.timestamp) <= ? " +
                        "GROUP BY DATE_FORMAT(bcu.timestamp, '%Y-%m-%d') " +
                        "ORDER BY DATE_FORMAT(bcu.timestamp, '%Y-%m-%d')";

        // Converts LocalDate to java.sql.Date for binding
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
}

