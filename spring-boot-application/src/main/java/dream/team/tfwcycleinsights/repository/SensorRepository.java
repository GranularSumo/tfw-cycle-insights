package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.Sensor;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class SensorRepository {
    private final JdbcTemplate jdbcTemplate;

    /**
     *
     * @param stationId, the ID of the station to get al sensor data from
     * @return object Sensor with id, station_id and name
     */
    public List<Sensor> findByStationId(Long stationId) {
        String sql = "select * from sensor where station_id=?";
        return jdbcTemplate.query(sql, (rs, rowNum) -> new Sensor(
                rs.getLong("id"),
                rs.getLong("station_id"),
                rs.getString("name")
        ), stationId);
    }
}
