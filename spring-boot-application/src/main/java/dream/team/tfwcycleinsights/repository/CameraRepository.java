package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.Camera;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class CameraRepository {

    private final JdbcTemplate jdbc;
    public void addCamera(Camera camera) {
        String cameraSql = "INSERT INTO camera (preferred_model) VALUES (?)";
        jdbc.update(cameraSql, camera.getPreferredModel());

        Integer generatedCameraId = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Integer.class);

        String stationSql = "INSERT INTO station_cameras (station_id, " +
                "camera_id) VALUES (?, ?)";
        jdbc.update(stationSql, camera.getStationId(), generatedCameraId);
    }

    public void removeCamera(int cameraId) {
        String stationSql = "DELETE FROM station_cameras WHERE camera_id = ?";
        jdbc.update(stationSql, cameraId);

        String cameraSql = "DELETE FROM camera WHERE id = ?";
        jdbc.update(cameraSql, cameraId);
    }

    public List<Camera> findCamerasByStationId(int stationId) {
        String sql = """
            SELECT c.id, c.preferred_model, sc.station_id
            FROM camera c
            JOIN station_cameras sc ON c.id = sc.camera_id
            WHERE sc.station_id = ?
            ORDER BY c.id
            """;

        return jdbc.query(sql, (rs, rowNum) -> {
            Camera camera = new Camera();
            camera.setId(rs.getInt("id"));
            camera.setPreferredModel(rs.getString("preferred_model"));
            camera.setStationId(rs.getInt("station_id"));
            return camera;
        }, stationId);
    }
}
