package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@JdbcTest
@Import(SensorEventRepository.class)
public class SensorEventRepositoryTest {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private SensorEventRepository sensorEventRepository;


    @Test
    void testThatFetchedOccupiedSensorEventIsSaved() {
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC).withNano(0);
        SensorEventDTO dto =
                new SensorEventDTO(1L, 2L, true, now);

        sensorEventRepository.saveEvent(dto);

        //Use SQL to get latest saveEvent just added
        Map<String, Object> row = jdbcTemplate.queryForMap(
                "SELECT sensor_id, timestamp, is_on FROM sensor_update_event WHERE sensor_id = ?",
                dto.sensorId()
        );

        //Check that added values equal found values
        assertThat(((Number) row.get("sensor_id")).longValue()).isEqualTo(
                dto.sensorId());
        assertThat(((Number) row.get("is_on")).intValue()).isEqualTo(1);
    }

    @Test
    void testThatFetchedUnOccupiedSensorEventIsSaved() {
        OffsetDateTime now = OffsetDateTime.now();
        SensorEventDTO dto =
                new SensorEventDTO(2L, 5L, false, now);

        sensorEventRepository.saveEvent(dto);

        //Use SQL to get latest saveEvent just added
        Map<String, Object> row = jdbcTemplate.queryForMap(
                "SELECT sensor_id, timestamp, is_on FROM sensor_update_event WHERE sensor_id = ?",
                dto.sensorId()
        );

        //Check that added values equal found values
        assertThat(((Number) row.get("sensor_id")).longValue()).isEqualTo(
                dto.sensorId());
        assertThat(((Number) row.get("is_on")).intValue()).isEqualTo(0);
    }
}
