package dream.team.tfwcycleinsights.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

@Repository
@RequiredArgsConstructor
public class OverflowRepository {

    private final JdbcTemplate jdbc;

    // The following inserts one row and ignores duplicates on the same second

    public void save(int stationId, int bikeCount, Timestamp ts) {
        String sql = """
                    INSERT INTO station_overflow (station_id, bike_count, timestamp)
                    VALUES (?,?,?)
                    ON DUPLICATE KEY UPDATE bike_count = bike_count
                """;
        jdbc.update(sql, stationId, bikeCount, ts);
    }

    public Map<String, Integer> frequency(int stationId,
                                          LocalDate start,
                                          LocalDate end) {

        String sql = """
                    SELECT DATE(timestamp) AS day, COUNT(*) AS hits
                    FROM   station_overflow
                    WHERE  station_id = ?
                      AND  DATE(timestamp) BETWEEN ? AND ?
                    GROUP  BY DATE(timestamp)
                    ORDER  BY DATE(timestamp)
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
