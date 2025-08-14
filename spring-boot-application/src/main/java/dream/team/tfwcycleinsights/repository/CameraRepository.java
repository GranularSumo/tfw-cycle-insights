package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.Camera;
import dream.team.tfwcycleinsights.object.Station;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class CameraRepository {

    private final JdbcTemplate jdbc;
    public void addCamera(Camera camera) {
        String cameraSql = "INSERT INTO camera (name, conf, iou, imgsz) VALUES (?,?,?,?)";
        jdbc.update(cameraSql, camera.getName(), 0.5, 0.8, 640);

        Integer generatedCameraId = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);

        String stationSql = "INSERT INTO station_cameras (station_id, " +
                "camera_id) VALUES (?, ?)";
        jdbc.update(stationSql, camera.getStationId(), generatedCameraId);
    }

    public void updateCamera(Camera camera) {
        String sql = "UPDATE camera SET name = ? WHERE id = ?";
        jdbc.update(sql, camera.getName(), camera.getId());
    }

    public void removeCamera(int cameraId) {
        String stationSql = "DELETE FROM station_cameras WHERE camera_id = ?";
        jdbc.update(stationSql, cameraId);

        String cameraSql = "DELETE FROM camera WHERE id = ?";
        jdbc.update(cameraSql, cameraId);
    }

    public List<Camera> findCamerasByStationId(int stationId) {
        String sql = """
            SELECT c.id, c.name, sc.station_id, c.calibrated,
                   c.calibration_accuracy, c.calibration_message, c.calibrated_at
            FROM camera c
            JOIN station_cameras sc ON c.id = sc.camera_id
            WHERE sc.station_id = ?
            ORDER BY c.id
            """;

        return jdbc.query(sql, (rs, rowNum) -> {
            Camera camera = new Camera();
            camera.setId(rs.getInt("id"));
            camera.setName(rs.getString("name"));
            camera.setStationId(rs.getInt("station_id"));
            camera.setCalibrated(rs.getBoolean("calibrated"));
            camera.setCalibrationAccuracy(rs.getBigDecimal("calibration_accuracy"));
            camera.setCalibrationMessage(rs.getString("calibration_message"));
            camera.setCalibratedAt(rs.getTimestamp("calibrated_at") != null ?
                rs.getTimestamp("calibrated_at").toLocalDateTime() : null);
            return camera;
        }, stationId);
    }
}
