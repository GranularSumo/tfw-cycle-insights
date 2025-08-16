package dream.team.tfwcycleinsights.repository;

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

    private final JdbcTemplate jdbc;

    public boolean hasRecentOverflow(int stationId) {
        String sql = """
                    SELECT COUNT(*) 
                    FROM bicycle_count_update bcu
                    JOIN station_cameras sc ON bcu.camera_id = sc.camera_id
                    JOIN station s ON sc.station_id = s.id
                    WHERE sc.station_id = ?
                      AND bcu.bike_count > s.capacity
                      /* The following arbitrary15 minutes interval can be changed*/
                      AND bcu.timestamp >= DATE_SUB(NOW(), INTERVAL 15 MINUTE) 
                """;
        Integer count = jdbc.queryForObject(sql, Integer.class, stationId);
        return count != null && count > 0;
    }

    public Map<String, Integer> frequency(int stationId,
                                          LocalDate start,
                                          LocalDate end) {

        String sql = """
                    SELECT DATE(bcu.timestamp) AS day, COUNT(*) AS hits
                    FROM bicycle_count_update bcu
                    JOIN station_cameras sc ON bcu.camera_id = sc.camera_id
                    JOIN station s ON sc.station_id = s.id
                    WHERE sc.station_id = ?
                      AND bcu.bike_count > s.capacity
                      AND DATE(bcu.timestamp) BETWEEN ? AND ?
                    GROUP BY DATE(bcu.timestamp)
                    ORDER BY DATE(bcu.timestamp)
                """;

        return jdbc.query(sql,
                ps -> {
                    ps.setInt(1, stationId);
                    ps.setDate(2, Date.valueOf(start));
                    ps.setDate(3, Date.valueOf(end));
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
