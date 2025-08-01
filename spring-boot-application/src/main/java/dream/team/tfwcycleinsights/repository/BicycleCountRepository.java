package dream.team.tfwcycleinsights.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.LocalDateTime;

@Repository
@RequiredArgsConstructor
public class BicycleCountRepository {
    private final JdbcTemplate jdbc;

    // Simple value object returned to the service layer
    public record LiveSnapshot(int total, LocalDateTime lastUpdated) {
    }

    /* Sum of the newest row per camera and its latest
     timestamp, both in one round-trip.
     */
    public LiveSnapshot getSnapshotForStation(int stationId) {
        String sql = """
                    SELECT  SUM(latest.bike_count) AS total,
                        MAX(latest.timestamp) AS last_ts
                                FROM   (
                       SELECT bcu.bike_count,
                              bcu.timestamp,
                              ROW_NUMBER() OVER (PARTITION BY bcu.camera_id
                                                 ORDER BY bcu.timestamp DESC) AS rn
                       FROM  bicycle_count_update bcu
                       JOIN   station_cameras sc
                              ON  bcu.camera_id = sc.camera_id
                       WHERE  sc.station_id = ?
                                ) AS latest
                                WHERE  latest.rn = 1
                """;

        return jdbc.query(sql,
                preparedStatement -> preparedStatement.setInt(1, stationId),
                resultSet -> {
                    resultSet.next();
                    int total = resultSet.getInt("total");
                    Timestamp ts = resultSet.getTimestamp("last_ts");
                    LocalDateTime dt = ts != null ? ts.toLocalDateTime() : null;
                    return new LiveSnapshot(total, dt);
                });
    }

    public LiveSnapshot getSnapshotForAllStations() {
        String sql = """
                    SELECT  SUM(latest.bike_count) AS total,
                            MAX(latest.timestamp) AS last_ts
                    FROM   (
                        SELECT bcu.bike_count,
                               bcu.timestamp,
                               ROW_NUMBER() OVER (PARTITION BY bcu.camera_id
                                                  ORDER BY bcu.timestamp DESC) AS rn
                        FROM  bicycle_count_update bcu
                    ) AS latest
                    WHERE  latest.rn = 1
                """;

        return jdbc.query(sql,
                resultSet -> {
                    resultSet.next();
                    int total = resultSet.getInt("total");
                    Timestamp ts = resultSet.getTimestamp("last_ts");
                    LocalDateTime dt = ts != null ? ts.toLocalDateTime() : null;
                    return new LiveSnapshot(total, dt);
                });
    }

    public Integer findLatestCountByCameraId(int cameraId) {
        String sql = "SELECT bike_count FROM bicycle_count_update " +
                "WHERE camera_id = ? ORDER BY timestamp DESC LIMIT 1";
        return jdbc.query(sql, rs -> {
            if (rs.next()) {
                return rs.getInt("bike_count");
            }
            return null;
        }, cameraId);
    }

    public void insertCount(int cameraId, int count, String timestamp) {
        String sql = "INSERT INTO bicycle_count_update " +
                "(camera_id, bike_count, timestamp) " +
                "VALUES (?, ?, ?)";
        jdbc.update(sql, cameraId, count, timestamp);
    }
}
