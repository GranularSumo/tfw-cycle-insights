package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.Sensor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@JdbcTest
@Import(SensorRepository.class)
public class SensorRepositoryTest {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private SensorRepository sensorRepository;

    @BeforeEach
    void setUp() {
        jdbcTemplate.update(
                "INSERT INTO sensor (id, station_id, name) VALUES (?,?,?)", 3L,
                1L, "Sens A");
        jdbcTemplate.update(
                "INSERT INTO sensor (id, station_id, name) VALUES (?,?,?)", 4L,
                1L, "Sens B");
    }

    @Test
    void findStationByIdAndReturnListOfAllStations() {
        List<Sensor> sensors =
                sensorRepository.findByStationId(1L);
        assertThat(sensors).hasSize(2);

        assertThat(sensors).extracting(Sensor::getId)
                .containsExactlyInAnyOrder(3L, 4L);
        assertThat(sensors).extracting(Sensor::getName)
                .contains("Sens A", "Sens B");
    }

    @Test
    void findStationIdWithNoSensors() {
        List<Sensor> sensors = sensorRepository.findByStationId(5L);
        assertThat(sensors).isEmpty();
    }
}
