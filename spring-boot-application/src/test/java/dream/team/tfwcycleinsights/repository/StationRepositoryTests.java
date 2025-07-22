package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.StationDetailsDTO;
import dream.team.tfwcycleinsights.object.Station;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@JdbcTest
@Import(StationRepository.class)
public class StationRepositoryTests {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private StationRepository stationRepository;

    @BeforeEach
    public void setUpDatabase() {
        /*
         * Set up so:
         * 2 local authorities
         * 2 stations
         * Station 1 has 2 cameras and 1 sensor
         * Station 2 has 0 cameras and 0 sensors
         */
        jdbcTemplate.update(
                "INSERT INTO local_authority (id,name) VALUES (?,?)", 1,
                "Auth1");
        jdbcTemplate.update(
                "INSERT INTO local_authority (id,name) VALUES (?,?)", 2,
                "Auth2");

        jdbcTemplate.update(
                "INSERT INTO station (id,name,local_authority_id) VALUES (?,?,?)",
                1, "A Station", 1);
        jdbcTemplate.update(
                "INSERT INTO station (id,name,local_authority_id) VALUES (?,?,?)",
                2, "B Station", 2);

        jdbcTemplate.update("INSERT INTO camera (id) VALUES (?)", 101);
        jdbcTemplate.update("INSERT INTO camera (id) VALUES (?)", 102);
        jdbcTemplate.update(
                "INSERT INTO station_cameras (station_id,camera_id) VALUES (?,?)",
                1, 101);
        jdbcTemplate.update(
                "INSERT INTO station_cameras (station_id,camera_id) VALUES (?,?)",
                1, 102);
        jdbcTemplate.update(
                "INSERT INTO station_sensors (station_id,sensor_id) VALUES (?,?)",
                1, 201);
    }

    @Test
    void testFindAllRelevantStationDetailsFromRepositoryAndReturnCorrectAggregates() {
        List<StationDetailsDTO> stationList =
                stationRepository.findAllStationDetails();

        assertThat(stationList).hasSize(2);

        StationDetailsDTO a = stationList.get(0);
        assertThat(a.stationId()).isEqualTo(1L);
        assertThat(a.stationName()).isEqualTo("A Station");
        assertThat(a.localAuthorityName()).isEqualTo("Auth1");
        assertThat(a.cameraCount()).isEqualTo(2);
        assertThat(a.sensorCount()).isEqualTo(1);
        assertThat(a.hasCameras()).isTrue();
        assertThat(a.hasSensors()).isTrue();

        StationDetailsDTO b = stationList.get(1);
        assertThat(b.stationId()).isEqualTo(2L);
        assertThat(b.stationName()).isEqualTo("B Station");
        assertThat(b.localAuthorityName()).isEqualTo("Auth2");
        assertThat(b.cameraCount()).isEqualTo(0);
        assertThat(b.sensorCount()).isEqualTo(0);
        assertThat(b.hasCameras()).isFalse();
        assertThat(b.hasSensors()).isFalse();
    }
}