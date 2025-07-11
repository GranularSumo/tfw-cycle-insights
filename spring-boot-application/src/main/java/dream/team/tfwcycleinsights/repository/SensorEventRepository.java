package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class SensorEventRepository {
    private final JdbcTemplate jdbcTemplate;

    public void saveEvent(SensorEventDTO sensorUpdateEvent) {
        String sql =
                "INSERT INTO sensor_update_event(sensor_id, timestamp, is_on) VALUES (?,?,?)";
        jdbcTemplate.update(sql,
                sensorUpdateEvent.sensorId(),
                sensorUpdateEvent.timestamp(),
                sensorUpdateEvent.isOn() ? 1 : 0
        );
    }
}
