package dream.team.tfwcycleinsights.repository;


import dream.team.tfwcycleinsights.object.BicycleCount;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class BicycleCountRepository {
    private final JdbcTemplate jdbc;

    public BicycleCount getLatestCountForStation(int stationId) {
        String sql = """
                    SELECT bcu.bike_count AS count, bcu.timestamp
                    FROM bicycle_count_update bcu
                    JOIN station_cameras sc ON bcu.camera_id = sc.camera_id
                    WHERE sc.station_id = ?
                    ORDER BY bcu.timestamp DESC
                    LIMIT 1
                """;


        return jdbc.queryForObject(sql, (rs, rowNum) -> {
            BicycleCount bicycleCount = new BicycleCount();
            bicycleCount.setCount(rs.getInt("count"));
            bicycleCount.setTimestamp(rs.getTimestamp("timestamp"));
            return bicycleCount;
        }, stationId);
    }
}
