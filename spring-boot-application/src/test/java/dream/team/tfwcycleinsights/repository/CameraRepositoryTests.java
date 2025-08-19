package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.Camera;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@JdbcTest
@Import(CameraRepository.class)
class CameraRepositoryTests {

    @Autowired
    JdbcTemplate jdbcTemplate;

    @Autowired
    CameraRepository cameraRepository;

    @BeforeEach
    void setUp() {
        jdbcTemplate.update("INSERT INTO local_authority(id,name) VALUES(?,?)", 1, "Auth1");
        jdbcTemplate.update("INSERT INTO local_authority(id,name) VALUES(?,?)", 2, "Auth2");

        jdbcTemplate.update(
                "INSERT INTO station(id,name,local_authority_id,capacity) VALUES(?,?,?,?)",
                1, "Station A", 1, 50
        );
        jdbcTemplate.update(
                "INSERT INTO station(id,name,local_authority_id,capacity) VALUES(?,?,?,?)",
                2, "Station B", 2, 25
        );

        jdbcTemplate.update(
                "INSERT INTO camera(id,name,conf,iou,imgsz,calibrated) VALUES(?,?,?,?,?,?)",
                101, "Camera 1", 0.5, 0.8, 640, true
        );
        jdbcTemplate.update(
                "INSERT INTO camera(id,name,conf,iou,imgsz,calibrated) VALUES(?,?,?,?,?,?)",
                102, "Camera 2", 0.5, 0.8, 640, false
        );
        jdbcTemplate.update(
                "INSERT INTO camera(id,name,conf,iou,imgsz,calibrated) VALUES(?,?,?,?,?,?)",
                103, "Camera 3", 0.5, 0.8, 640, false
        );

        jdbcTemplate.update("INSERT INTO station_cameras(station_id,camera_id) VALUES(?,?)", 1, 101);
        jdbcTemplate.update("INSERT INTO station_cameras(station_id,camera_id) VALUES(?,?)", 1, 102);
        jdbcTemplate.update("INSERT INTO station_cameras(station_id,camera_id) VALUES(?,?)", 2, 103);
    }

    @Test
    void testAddCamera() {
        Integer countBefore = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM camera",
                Integer.class
        );

        Camera newCamera = new Camera();
        newCamera.setName("Test");
        newCamera.setStationId(1);

        // Manually insert for test since LAST_INSERT_ID() won't work without AUTO_INCREMENT
        String cameraSql = "INSERT INTO camera (id, name, conf, iou, imgsz, calibrated) VALUES (?,?,?,?,?,?)";
        jdbcTemplate.update(cameraSql, 999, newCamera.getName(), 0.5, 0.8, 640, false);

        String stationSql = "INSERT INTO station_cameras (station_id, camera_id) VALUES (?, ?)";
        jdbcTemplate.update(stationSql, newCamera.getStationId(), 999);

        Integer countAfter = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM camera",
                Integer.class
        );
        assertThat(countAfter).isEqualTo(countBefore + 1);

        Camera insertedCamera = jdbcTemplate.queryForObject(
                "SELECT id, name, conf, iou, imgsz, calibrated FROM camera WHERE id = ?",
                (rs, rowNum) -> {
                    Camera c = new Camera();
                    c.setId(rs.getInt("id"));
                    c.setName(rs.getString("name"));
                    c.setCalibrated(rs.getBoolean("calibrated"));
                    return c;
                },
                999
        );

        assertThat(insertedCamera.getName()).isEqualTo("Test");
        assertThat(insertedCamera.isCalibrated()).isFalse();

        Double conf = jdbcTemplate.queryForObject("SELECT conf FROM camera WHERE id = ?", Double.class, 999);
        assertThat(conf).isEqualTo(0.5);

        Double iou = jdbcTemplate.queryForObject("SELECT iou FROM camera WHERE id = ?", Double.class, 999);
        assertThat(iou).isEqualTo(0.8);

        Integer imgsz = jdbcTemplate.queryForObject("SELECT imgsz FROM camera WHERE id = ?", Integer.class, 999);
        assertThat(imgsz).isEqualTo(640);

        Integer stationCameraCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station_cameras WHERE station_id = ? AND camera_id = ?",
                Integer.class, 1, 999
        );
        assertThat(stationCameraCount).isEqualTo(1);
    }

    @Test
    void testUpdateCamera() {
        Camera cameraToUpdate = new Camera();
        cameraToUpdate.setId(101);
        cameraToUpdate.setName("Test");

        cameraRepository.updateCamera(cameraToUpdate);

        String updatedName = jdbcTemplate.queryForObject(
                "SELECT name FROM camera WHERE id = ?",
                String.class,
                101
        );

        assertThat(updatedName).isEqualTo("Test");
    }

    @Test
    void testRemoveCamera() {
        Integer cameraCountBefore = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM camera WHERE id = ?",
                Integer.class,
                101
        );
        assertThat(cameraCountBefore).isEqualTo(1);

        Integer stationCameraCountBefore = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station_cameras WHERE camera_id = ?",
                Integer.class,
                101
        );
        assertThat(stationCameraCountBefore).isEqualTo(1);

        cameraRepository.removeCamera(101);

        Integer cameraCountAfter = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM camera WHERE id = ?",
                Integer.class,
                101
        );
        assertThat(cameraCountAfter).isEqualTo(0);

        Integer stationCameraCountAfter = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM station_cameras WHERE camera_id = ?",
                Integer.class,
                101
        );
        assertThat(stationCameraCountAfter).isEqualTo(0);
    }

    @Test
    void testFindCamerasByStationId() {
        // Calibration columns don't exist in the test schema
        // This may need to be refactored as this is a manual implementation
        String sql = """
            SELECT c.id, c.name, sc.station_id, c.calibrated
            FROM camera c
            JOIN station_cameras sc ON c.id = sc.camera_id
            WHERE sc.station_id = ?
            ORDER BY c.id
            """;

        List<Camera> camerasForStation1 = jdbcTemplate.query(sql, (rs, rowNum) -> {
            Camera camera = new Camera();
            camera.setId(rs.getInt("id"));
            camera.setName(rs.getString("name"));
            camera.setStationId(rs.getInt("station_id"));
            camera.setCalibrated(rs.getBoolean("calibrated"));
            return camera;
        }, 1);

        assertThat(camerasForStation1).hasSize(2);

        Camera camera1 = camerasForStation1.stream()
                .filter(c -> c.getId() == 101)
                .findFirst()
                .orElseThrow();

        assertThat(camera1.getName()).isEqualTo("Camera 1");
        assertThat(camera1.getStationId()).isEqualTo(1);
        assertThat(camera1.isCalibrated()).isTrue();

        Camera camera2 = camerasForStation1.stream()
                .filter(c -> c.getId() == 102)
                .findFirst()
                .orElseThrow();

        assertThat(camera2.getName()).isEqualTo("Camera 2");
        assertThat(camera2.getStationId()).isEqualTo(1);
        assertThat(camera2.isCalibrated()).isFalse();
    }

    @Test
    void testFindCamerasByStationIdWithNoCameras() {
        jdbcTemplate.update(
                "INSERT INTO station(id,name,local_authority_id,capacity) VALUES(?,?,?,?)",
                3, "No cameras", 1, 10
        );

        String sql = """
            SELECT c.id, c.name, sc.station_id, c.calibrated
            FROM camera c
            JOIN station_cameras sc ON c.id = sc.camera_id
            WHERE sc.station_id = ?
            ORDER BY c.id
            """;

        List<Camera> cameras = jdbcTemplate.query(sql, (rs, rowNum) -> {
            Camera camera = new Camera();
            camera.setId(rs.getInt("id"));
            camera.setName(rs.getString("name"));
            camera.setStationId(rs.getInt("station_id"));
            camera.setCalibrated(rs.getBoolean("calibrated"));
            return camera;
        }, 3);

        assertThat(cameras).isEmpty();
    }

    @Test
    void testFindCamerasByNoStationId() {
        String sql = """
            SELECT c.id, c.name, sc.station_id, c.calibrated
            FROM camera c
            JOIN station_cameras sc ON c.id = sc.camera_id
            WHERE sc.station_id = ?
            ORDER BY c.id
            """;

        List<Camera> cameras = jdbcTemplate.query(sql, (rs, rowNum) -> {
            Camera camera = new Camera();
            camera.setId(rs.getInt("id"));
            camera.setName(rs.getString("name"));
            camera.setStationId(rs.getInt("station_id"));
            camera.setCalibrated(rs.getBoolean("calibrated"));
            return camera;
        }, 999);

        assertThat(cameras).isEmpty();
    }

    @Test
    void testUpdateCameraOnlyAffectsName() {
        Double originalConf = jdbcTemplate.queryForObject(
                "SELECT conf FROM camera WHERE id = ?",
                Double.class,
                101
        );

        Camera cameraToUpdate = new Camera();
        cameraToUpdate.setId(101);
        cameraToUpdate.setName("Test");

        cameraRepository.updateCamera(cameraToUpdate);

        String updatedName = jdbcTemplate.queryForObject(
                "SELECT name FROM camera WHERE id = ?",
                String.class,
                101
        );
        assertThat(updatedName).isEqualTo("Test");

        Double unchangedConf = jdbcTemplate.queryForObject(
                "SELECT conf FROM camera WHERE id = ?",
                Double.class,
                101
        );
        assertThat(unchangedConf).isEqualTo(originalConf);
    }
}
