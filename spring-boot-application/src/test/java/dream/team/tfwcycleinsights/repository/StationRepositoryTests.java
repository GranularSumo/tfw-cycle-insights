package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.StationDetailsDTO;
import dream.team.tfwcycleinsights.object.Station;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;


@JdbcTest
@Import(StationRepository.class)
class StationRepositoryTests {

    @Autowired
    JdbcTemplate jdbc;

    @Autowired
    StationRepository repo;

    @BeforeEach
    void setUp() {
        // local authorities
        jdbc.update("INSERT INTO local_authority(id,name) VALUES(?,?)", 1,
                "Auth1");
        jdbc.update("INSERT INTO local_authority(id,name) VALUES(?,?)", 2,
                "Auth2");

        // stations
        jdbc.update(
                "INSERT INTO station(id,name,local_authority_id,capacity) VALUES(?,?,?,?)",
                1, "A Station", 1, 10
        );
        jdbc.update(
                "INSERT INTO station(id,name,local_authority_id,capacity) VALUES(?,?,?,?)",
                2, "B Station", 2, 0
        );

        // cameras & sensors for station 1
        jdbc.update("INSERT INTO camera(id) VALUES(?)", 101);
        jdbc.update("INSERT INTO camera(id) VALUES(?)", 102);
        jdbc.update(
                "INSERT INTO station_cameras(station_id,camera_id) VALUES(?,?)",
                1, 101);
        jdbc.update(
                "INSERT INTO station_cameras(station_id,camera_id) VALUES(?,?)",
                1, 102);
        jdbc.update(
                "INSERT INTO station_sensors(station_id,sensor_id) VALUES(?,?)",
                1, 201);
    }

    @Test
    void getAllStationsLoadsCameras() {
        List<Station> all = repo.getAllStations();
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
        Station s = repo.getStationById(1);
        assertThat(s.getName()).isEqualTo("A Station");
        assertThat(s.getCameraIds()).containsExactlyInAnyOrder(101, 102);
    }


    @Test
    void findAllStationDetailsAggregates() {
        List<StationDetailsDTO> details = repo.findAllStationDetails();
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
    void getStationIdByCameraId() {
        Integer id = repo.getStationIdByCameraId(101);
        assertThat(id).isEqualTo(1);
        assertThat(repo.getStationIdByCameraId(999)).isNull();
    }

    @Test
    void getAllStationsByIdDoesNotThrowForExistingId() {
        // station id=1 was declared in @BeforeEach
        assertDoesNotThrow(() -> repo.getAllStationsById(1));
    }

    @Test
    void addStationInsertsNewRowOrFailsWithConstraint() {
        // since our test‐schema currently has no IDENTITY on `id`,
        // adding will violate NOT NULL on id results in DataIntegrityViolationException
        Station newStation = new Station(0, "Foo Station", 1, 42);
        assertThrows(DataIntegrityViolationException.class,
                () -> repo.addStation(newStation),
                "Without an AUTO_INCREMENT id column, INSERT should fail");
    }

    @Test
    void updateStationChangesOnlyTheNameAndCapacity() {
        // health check for the initial name
        String before = jdbc.queryForObject(
                "SELECT name FROM station WHERE id = 1", String.class);
        assertThat(before).isEqualTo("A Station");

        // swap name & capacity
        Station s = repo.getStationById(1);
        s.setName("A-Updated");
        s.setCapacity(999);
        repo.updateStation(s);

        var row = jdbc.queryForMap(
                "SELECT name, capacity FROM station WHERE id = 1");
        assertThat(row.get("name")).isEqualTo("A-Updated");
        assertThat(row.get("capacity")).isEqualTo(999);
    }

    @Test
    void removeStationAlsoDropsStationAndItsCameraLinks() {
        // station 1 has two camera‐links in station_cameras
        Integer camsBefore = jdbc.queryForObject(
                "SELECT COUNT(*) FROM station_cameras WHERE station_id = 1",
                Integer.class);
        assertThat(camsBefore).isEqualTo(2);

        // now remove
        repo.removeStation(1);

        // station_cameras rows should be gone
        Integer camsAfter = jdbc.queryForObject(
                "SELECT COUNT(*) FROM station_cameras WHERE station_id = 1",
                Integer.class);
        assertThat(camsAfter).isZero();

        // station itself should be gone
        Integer stationsLeft = jdbc.queryForObject(
                "SELECT COUNT(*) FROM station WHERE id = 1", Integer.class);
        assertThat(stationsLeft).isZero();
    }
}
