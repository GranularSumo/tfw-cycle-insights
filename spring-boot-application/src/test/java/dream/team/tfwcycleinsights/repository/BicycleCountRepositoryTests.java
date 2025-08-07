package dream.team.tfwcycleinsights.repository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

@JdbcTest
class BicycleCountRepositoryTests {

    @Autowired
    JdbcTemplate jdbc;

    BicycleCountRepository bicycleCountRepository;

    @BeforeEach
    void schemaAndData() {

        // station 1 has 2 cameras (10,11)
        jdbc.update("INSERT INTO station_cameras VALUES (1,10),(1,11)");

        // camera 10: two rows – however, keeps the newest only
        jdbc.update("""
                    INSERT INTO bicycle_count_update(camera_id,timestamp,bike_count)
                    VALUES (10,'2025-07-01 10:00:00',3),
                           (10,'2025-07-01 11:00:00',5)
                """);

        // camera 11: one row
        jdbc.update("""
                    INSERT INTO bicycle_count_update(camera_id,timestamp,bike_count)
                    VALUES (11,'2025-07-01 11:05:00',4)
                """);

        bicycleCountRepository = new BicycleCountRepository(jdbc);
    }

    @Test
    void snapshotReturnsSumOfNewestPerCamera() {

        var snap = bicycleCountRepository.getSnapshotForStation(1);

        // newest row cam-10 = 5, cam-11 = 4 → total 9
        assertThat(snap.total()).isEqualTo(9);

        // newest timestamp is 11:05
        assertThat(snap.lastUpdated())
                .isEqualTo(LocalDateTime.parse("2025-07-01T11:05:00"));
    }

    @Test
    void snapshotEmptyStationReturnsZeroAndNull() {
        var snap = bicycleCountRepository.getSnapshotForStation(99);
        assertThat(snap.total()).isZero();
        assertThat(snap.lastUpdated()).isNull();
    }

    @Test
    void snapshotForAllStationsReturnsSumAcrossAllCameras() {
        // initially the same as station 1, since no other cameras exist
        var allSnap = bicycleCountRepository.getSnapshotForAllStations();
        assertThat(allSnap.total()).isEqualTo(9);
        assertThat(allSnap.lastUpdated())
                .isEqualTo(LocalDateTime.parse("2025-07-01T11:05:00"));
    }

    @Test
    void findLatestCountByCameraIdReturnsLatestOrNull() {
        // existing camera
        Integer latest10 = bicycleCountRepository.findLatestCountByCameraId(10);
        assertThat(latest10).isEqualTo(5);

        // unknown camera which is null
        Integer missing = bicycleCountRepository.findLatestCountByCameraId(999);
        assertThat(missing).isNull();
    }

    @Test
    void insertCountAddsNewRowAndAffectsSnapshots() {
        // inserts a new camera 20
        bicycleCountRepository.insertCount(20, 7, "2025-07-01 12:00:00");

        // verifies findLatestCountByCameraId
        Integer latest20 = bicycleCountRepository.findLatestCountByCameraId(20);
        assertThat(latest20).isEqualTo(7);

        // now getSnapshotForAllStations should include it: 9 + 7 = 16
        var allSnap = bicycleCountRepository.getSnapshotForAllStations();
        assertThat(allSnap.total()).isEqualTo(16);
        // lastUpdated should be max of '2025-07-01T12:00:00' and previous 11:05
        assertThat(allSnap.lastUpdated())
                .isEqualTo(LocalDateTime.parse("2025-07-01T12:00:00"));
    }
}
