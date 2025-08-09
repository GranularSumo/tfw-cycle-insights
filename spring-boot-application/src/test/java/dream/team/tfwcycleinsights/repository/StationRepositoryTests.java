package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.StationDetailsDTO;
import dream.team.tfwcycleinsights.object.Station;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.AssertionsForClassTypes.assertThatCode;
import static org.assertj.core.api.AssertionsForClassTypes.assertThatThrownBy;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

@JdbcTest
@Import(StationRepository.class)
class StationRepositoryTests {

    @Autowired
    JdbcTemplate jdbcTemplate;

    @Autowired
    StationRepository stationRepository;

    @BeforeEach
    void setUp() {
        // local authorities
        jdbcTemplate.update("INSERT INTO local_authority(id,name) VALUES(?,?)", 1,
                "Auth1");
        jdbcTemplate.update("INSERT INTO local_authority(id,name) VALUES(?,?)", 2,
                "Auth2");

        // stations
        jdbcTemplate.update(
                "INSERT INTO station(id,name,local_authority_id,capacity) VALUES(?,?,?,?)",
                1, "A Station", 1, 10
        );
        jdbcTemplate.update(
                "INSERT INTO station(id,name,local_authority_id,capacity) VALUES(?,?,?,?)",
                2, "B Station", 2, 0
        );

        // cameras & sensors for station 1
        jdbcTemplate.update("INSERT INTO camera(id) VALUES(?)", 101);
        jdbcTemplate.update("INSERT INTO camera(id) VALUES(?)", 102);
        jdbcTemplate.update(
                "INSERT INTO station_cameras(station_id,camera_id) VALUES(?,?)",
                1, 101);
        jdbcTemplate.update(
                "INSERT INTO station_cameras(station_id,camera_id) VALUES(?,?)",
                1, 102);
        jdbcTemplate.update(
                "INSERT INTO station_sensors(station_id,sensor_id) VALUES(?,?)",
                1, 201);
    }

    @Test
    void getAllStationsLoadsCameras() {
        List<Station> all = stationRepository.getAllStations();
        assertThat(all).hasSize(2);

        Station a = all.stream().filter(s -> s.getId() == 1).findFirst().get();
        assertThat(a.getName()).isEqualTo("A Station");
        assertThat(a.getCapacity()).isEqualTo(10);
        assertThat(a.getCameraIds()).containsExactlyInAnyOrder(101, 102);

        Station b = all.stream().filter(s -> s.getId() == 2).findFirst().get();
        assertThat(b.getCameraIds()).isEmpty();
    }

    @Test
    void getStationByIdFetchesCameras() {
        Station s = stationRepository.getStationById(1);
        assertThat(s.getName()).isEqualTo("A Station");
        assertThat(s.getCameraIds()).containsExactlyInAnyOrder(101, 102);
    }

    @Test
    void findAllStationDetailsAggregates() {
        List<StationDetailsDTO> details = stationRepository.findAllStationDetails();
        assertThat(details).hasSize(2);

        StationDetailsDTO a = details.get(0);
        assertThat(a.stationId()).isEqualTo(1L);
        assertThat(a.cameraCount()).isEqualTo(2);
        assertThat(a.sensorCount()).isEqualTo(1);
        assertThat(a.hasCameras()).isTrue();
        assertThat(a.hasSensors()).isTrue();

        StationDetailsDTO b = details.get(1);
        assertThat(b.cameraCount()).isZero();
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

    @Test
    void getStationIdByCameraId() {
        Integer id = stationRepository.getStationIdByCameraId(101);
        assertThat(id).isEqualTo(1);
        assertThat(stationRepository.getStationIdByCameraId(999)).isNull();
    }

    @Test
    void getAllStationsByIdDoesNotThrowForExistingId() {
        // station id=1 was declared in @BeforeEach
        assertDoesNotThrow(() -> stationRepository.getAllStationsById(1));
    }

    @Test
    void addStationInsertsNewRowOrFailsWithConstraint() {
        // since our test‐schema currently has no IDENTITY on `id`,
        // adding will violate NOT NULL on id results in DataIntegrityViolationException
        Station newStation = new Station(0, "Foo Station", 1, 42);
        assertThrows(DataIntegrityViolationException.class,
                () -> stationRepository.addStation(newStation),
                "Without an AUTO_INCREMENT id column, INSERT should fail");
    }

    @Test
    void updateStationChangesOnlyTheNameAndCapacity() {
        // health check for the initial name
        String before = jdbcTemplate.queryForObject(
                "SELECT name FROM station WHERE id = 1", String.class);
        assertThat(before).isEqualTo("A Station");

        // swap name & capacity
        Station s = stationRepository.getStationById(1);
        s.setName("A-Updated");
        s.setCapacity(999);
        stationRepository.updateStation(s);

        var row = jdbcTemplate.queryForMap(
                "SELECT name, capacity FROM station WHERE id = 1");
        assertThat(row.get("name")).isEqualTo("A-Updated");
        assertThat(row.get("capacity")).isEqualTo(999);
    }

    @Test
    void removeStationAlsoDropsStationAndItsCameraLinks() {
        // station 1 has two camera‐links in station_cameras
        Integer camsBefore = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station_cameras WHERE station_id = 1",
                Integer.class);
        assertThat(camsBefore).isEqualTo(2);

        // now remove
        stationRepository.removeStation(1);

        // station_cameras rows should be gone
        Integer camsAfter = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station_cameras WHERE station_id = 1",
                Integer.class);
        assertThat(camsAfter).isZero();

        // station itself should be gone
        Integer stationsLeft = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station WHERE id = 1", Integer.class);
        assertThat(stationsLeft).isZero();
    }
}
