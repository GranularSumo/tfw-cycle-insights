package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.Station;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

@Repository
@RequiredArgsConstructor
public class OverflowRepository {

    private final BicycleCountRepository bicycleCountRepository;
    private final StationRepository stationRepository;
    private final JdbcTemplate jdbc;

    public boolean hasRecentOverflow(int stationId) {
        var snapshot = bicycleCountRepository.getSnapshotForStation(stationId);
        Station station = stationRepository.getStationById(stationId);

        return snapshot.total() > station.getCapacity();
    }

    public Map<String, Integer> frequency(int stationId,
                                          LocalDate start,
                                          LocalDate end) {

        Station station = stationRepository.getStationById(stationId);

        // Simplified approach
        String sql = """
                    SELECT overflow_day AS day, COUNT(*) AS hits
                    FROM (
                        SELECT
                            DATE(latest.timestamp) AS overflow_day
                        FROM (
                            SELECT bcu.timestamp, bcu.bike_count,
                                   ROW_NUMBER() OVER (
                                       PARTITION BY bcu.camera_id,
                                                   DATE(bcu.timestamp),
                                                   FLOOR(MINUTE(bcu.timestamp) / 15)
                                       ORDER BY bcu.timestamp DESC
                                   ) AS rowNum
                            FROM bicycle_count_update bcu
                            JOIN station_cameras sc ON bcu.camera_id = sc.camera_id
                            WHERE sc.station_id = ?
                              AND DATE(bcu.timestamp) BETWEEN ? AND ?
                        ) AS latest
                        WHERE latest.rowNum = 1
                        GROUP BY DATE(latest.timestamp), FLOOR(MINUTE(latest.timestamp) / 15)
                        HAVING SUM(latest.bike_count) > ?
                    ) overflow_hours
                    GROUP BY overflow_day
                    ORDER BY overflow_day
                """;

        return jdbc.query(sql,
                ps -> {
                    ps.setInt(1, stationId);
                    ps.setDate(2, Date.valueOf(start));
                    ps.setDate(3, Date.valueOf(end));
                    ps.setInt(4, station.getCapacity());
                },
                rs -> {
                    Map<String, Integer> map = new LinkedHashMap<>();
                    while (rs.next()) {
                        map.put(rs.getString("day"), rs.getInt("hits"));
                    }
                    return map;
                });
    }
}
