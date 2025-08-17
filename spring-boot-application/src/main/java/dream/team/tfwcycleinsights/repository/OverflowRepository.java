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
                        SELECT DISTINCT
                            DATE(bcu.timestamp) AS overflow_day,
                            HOUR(bcu.timestamp),
                            FLOOR(MINUTE(bcu.timestamp) / 15)
                        FROM bicycle_count_update bcu
                        JOIN station_cameras sc ON bcu.camera_id = sc.camera_id
                        WHERE sc.station_id = ?
                          AND DATE(bcu.timestamp) BETWEEN ? AND ?
                          AND (
                            SELECT SUM(
                                COALESCE((
                                    SELECT bcu2.bike_count
                                    FROM bicycle_count_update bcu2
                                    JOIN station_cameras sc2 ON bcu2.camera_id = sc2.camera_id
                                    WHERE sc2.station_id = ?
                                      AND sc2.camera_id = all_cameras.camera_id
                                      AND bcu2.timestamp <= bcu.timestamp
                                    ORDER BY bcu2.timestamp DESC
                                    LIMIT 1
                                ), 0)
                            )
                            FROM station_cameras all_cameras
                            WHERE all_cameras.station_id = ?
                          ) > ?
                    ) overflow_events
                    GROUP BY overflow_day
                    ORDER BY overflow_day
                """;

        return jdbc.query(sql,
                ps -> {
                    ps.setInt(1, stationId);
                    ps.setDate(2, Date.valueOf(start));
                    ps.setDate(3, Date.valueOf(end));
                    ps.setInt(4, stationId);
                    ps.setInt(5, stationId);
                    ps.setInt(6, station.getCapacity());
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
