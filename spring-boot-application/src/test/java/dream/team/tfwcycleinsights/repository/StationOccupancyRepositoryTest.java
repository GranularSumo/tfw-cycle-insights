package dream.team.tfwcycleinsights.repository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.assertj.core.api.Assertions.assertThat;

@JdbcTest
@WebMvcTest(StationOccupancyRepository.class)
public class StationOccupancyRepositoryTest {

    @TestConfiguration
    static class TestConfig {
        @Bean
        public StationOccupancyRepository stationOccupancyRepository(
                JdbcTemplate jdbcTemplate) {
            return new StationOccupancyRepository(jdbcTemplate);
        }
    }

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private StationOccupancyRepository stationOccupancyRepository;

    @BeforeEach
    public void setUpMockDatabase() {
        jdbcTemplate.update(
                "INSERT INTO station (id, capacity, name) VALUES (1, 10, 'station A')");
        jdbcTemplate.update(
                "INSERT INTO sensor (id, station_id, name) VALUES (101, 1, 'Sensor A')");
        jdbcTemplate.update(
                "INSERT INTO sensor (id, station_id, name) VALUES (102, 1, 'Sensor B')");

        jdbcTemplate.update(
                "INSERT INTO sensor_update_event (sensor_id, timestamp, is_on) VALUES (101, '2025-07-11T12:00:00', 1)");
        jdbcTemplate.update(
                "INSERT INTO sensor_update_event (sensor_id, timestamp, is_on) VALUES (102, '2025-07-11T12:05:00', 0)");
    }

    @Test
    void fetchOccupancy_values() {
        var occupancy = stationOccupancyRepository.fetchOccupancy(1L);

        assertThat(occupancy.parkingCapacityTotal()).isEqualTo(10);
        assertThat(occupancy.parkingFreeSpace()).isEqualTo(
                1);  // one sensor is off
        assertThat(occupancy.sensorStatuses()).hasSize(2);

        var sensorA = occupancy.sensorStatuses().stream()
                .filter(s -> s.sensorId() == 101L).findFirst().orElseThrow();
        assertThat(sensorA.isOn()).isTrue();

        var sensorB = occupancy.sensorStatuses().stream()
                .filter(s -> s.sensorId() == 102L).findFirst().orElseThrow();
        assertThat(sensorB.isOn()).isFalse();
    }
}
