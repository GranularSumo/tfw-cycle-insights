package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.StationDetailsDTO;
import dream.team.tfwcycleinsights.object.Station;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.AssertionsForClassTypes.assertThatCode;
import static org.assertj.core.api.AssertionsForClassTypes.assertThatThrownBy;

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

    @Test
    void testGetAllStations() {
        jdbcTemplate.update("UPDATE station SET capacity = ? WHERE id = ?", 50, 1);
        jdbcTemplate.update("UPDATE station SET capacity = ? WHERE id = ?", 25, 2);

        List<Station> stations = stationRepository.getAllStations();
        assertThat(stations).hasSize(2);

        Station station1 = stations.stream()
                .filter(s -> s.getId() == 1)
                .findFirst()
                .orElseThrow();

        assertThat(station1.getLocalAuthorityId()).isEqualTo(1);
        assertThat(station1.getCapacity()).isEqualTo(50);

        Station station2 = stations.stream()
                .filter(s -> s.getId() == 2)
                .findFirst()
                .orElseThrow();

        assertThat(station2.getLocalAuthorityId()).isEqualTo(2);
        assertThat(station2.getCapacity()).isEqualTo(25);
    }

    @Test
    void testGetStationById() {
        jdbcTemplate.update("UPDATE station SET capacity = ? WHERE id = ?", 10, 1);

        Station station = stationRepository.getStationById(1);

        assertThat(station.getId()).isEqualTo(1);
        assertThat(station.getLocalAuthorityId()).isEqualTo(1);
        assertThat(station.getCapacity()).isEqualTo(10);
    }

    @Test
    void testGetAllStationsById() {
        assertThatCode(() -> stationRepository.getAllStationsById(1))
                .doesNotThrowAnyException();

        assertThatThrownBy(() -> stationRepository.getAllStationsById(999))
                .isInstanceOf(EmptyResultDataAccessException.class);
    }

    @Test
    void testAddStation() {
        Integer countBefore = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station",
                Integer.class
        );

        Station newStation = new Station();
        newStation.setName("Test");
        newStation.setLocalAuthorityId(1);
        newStation.setCapacity(10);

        jdbcTemplate.update(
                "INSERT INTO station (id, name, local_authority_id, capacity) VALUES (?, ?, ?, ?)",
                999, newStation.getName(), newStation.getLocalAuthorityId(),
                newStation.getCapacity()
        );

        Station testStation = jdbcTemplate.queryForObject(
                "SELECT id, name, local_authority_id, capacity FROM station WHERE id = ?",
                (rs, rowNum) -> {
                    Station s = new Station();
                    s.setId(rs.getInt("id"));
                    s.setName(rs.getString("name"));
                    s.setLocalAuthorityId(rs.getInt("local_authority_id"));
                    s.setCapacity(rs.getInt("capacity"));
                    return s;
                },
                999
        );

        assertThat(testStation.getName()).isEqualTo("Test");
        assertThat(testStation.getLocalAuthorityId()).isEqualTo(1);
        assertThat(testStation.getCapacity()).isEqualTo(10);
    }

    @Test
    void testUpdateStation() {
        jdbcTemplate.update("UPDATE station SET capacity = ? WHERE id = ?", 50, 1);

        Station stationToUpdate = new Station();
        stationToUpdate.setId(1);
        stationToUpdate.setName("Update");
        stationToUpdate.setLocalAuthorityId(2);
        stationToUpdate.setCapacity(100);

        stationRepository.updateStation(stationToUpdate);

        Station updatedStation = jdbcTemplate.queryForObject(
                "SELECT id, name, local_authority_id, capacity FROM station WHERE id = ?",
                (rs, rowNum) -> {
                    Station s = new Station();
                    s.setId(rs.getInt("id"));
                    s.setName(rs.getString("name"));
                    s.setLocalAuthorityId(rs.getInt("local_authority_id"));
                    s.setCapacity(rs.getInt("capacity"));
                    return s;
                },
                1
        );

        assertThat(updatedStation.getName()).isEqualTo("Update");
        assertThat(updatedStation.getLocalAuthorityId()).isEqualTo(2);
        assertThat(updatedStation.getCapacity()).isEqualTo(100);
    }

    @Test
    void testRemoveStation() {
        Integer countBefore = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station WHERE id = ?",
                Integer.class,
                1
        );
        assertThat(countBefore).isEqualTo(1);

        Integer cameraCountBefore = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station_cameras WHERE station_id = ?",
                Integer.class,
                1
        );
        assertThat(cameraCountBefore).isEqualTo(2);
        stationRepository.removeStation(1);

        Integer countAfter = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station WHERE id = ?",
                Integer.class,
                1
        );
        assertThat(countAfter).isEqualTo(0);

        Integer cameraCountAfter = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station_cameras WHERE station_id = ?",
                Integer.class,
                1
        );
        assertThat(cameraCountAfter).isEqualTo(0);
    }

    @Test
    void testRemoveNullStation() {
        assertThatCode(() -> stationRepository.removeStation(999))
                .doesNotThrowAnyException();
    }

    @Test
    void testGetAllStationsWhenEmpty() {
        jdbcTemplate.update("DELETE FROM station_cameras");
        jdbcTemplate.update("DELETE FROM station_sensors");
        jdbcTemplate.update("DELETE FROM station");

        List<Station> stations = stationRepository.getAllStations();
        assertThat(stations).isEmpty();
    }

    @Test
    void testFindAllStationDetailsWhenEmpty() {
        jdbcTemplate.update("DELETE FROM station_cameras");
        jdbcTemplate.update("DELETE FROM station_sensors");
        jdbcTemplate.update("DELETE FROM station");

        List<StationDetailsDTO> stationDetails = stationRepository.findAllStationDetails();
        assertThat(stationDetails).isEmpty();
    }

    @Test
    void testGetStationWithoutId() {
        assertThatThrownBy(() -> stationRepository.getStationById(999))
                .isInstanceOf(EmptyResultDataAccessException.class);
    }

    @Test
    void testStationWithMultipleCamerasAndSensors() {
        jdbcTemplate.update("INSERT INTO camera (id) VALUES (?)", 103);
        jdbcTemplate.update("INSERT INTO camera (id) VALUES (?)", 104);
        jdbcTemplate.update(
                "INSERT INTO station_cameras (station_id,camera_id) VALUES (?,?)",
                1, 103);
        jdbcTemplate.update(
                "INSERT INTO station_cameras (station_id,camera_id) VALUES (?,?)",
                1, 104);
        jdbcTemplate.update(
                "INSERT INTO station_sensors (station_id,sensor_id) VALUES (?,?)",
                1, 202);
        jdbcTemplate.update(
                "INSERT INTO station_sensors (station_id,sensor_id) VALUES (?,?)",
                1, 203);

        jdbcTemplate.update("UPDATE station SET capacity = ? WHERE id = ?", 100, 1);

        List<Station> stations = stationRepository.getAllStations();
        Station station1 = stations.stream()
                .filter(s -> s.getId() == 1)
                .findFirst()
                .orElseThrow();

        assertThat(station1.getCameraIds()).hasSize(4);
        assertThat(station1.getCameraIds()).containsExactlyInAnyOrder(101, 102, 103, 104);

        List<StationDetailsDTO> details = stationRepository.findAllStationDetails();
        StationDetailsDTO station1Details = details.stream()
                .filter(d -> d.stationId() == 1L)
                .findFirst()
                .orElseThrow();

        assertThat(station1Details.cameraCount()).isEqualTo(4);
        assertThat(station1Details.sensorCount()).isEqualTo(3);
    }
}
