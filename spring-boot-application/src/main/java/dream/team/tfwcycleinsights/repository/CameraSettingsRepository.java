package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.CameraSettingsDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class CameraSettingsRepository {

  private final JdbcTemplate jdbcTemplate;

  public CameraSettingsDTO getCameraSettings(int cameraId) {
    String sql = "SELECT conf, iou, imgsz FROM camera WHERE id = ?";

    return jdbcTemplate.queryForObject(sql,
            (rs, row) -> new CameraSettingsDTO(
                    rs.getFloat("conf"),
                    rs.getFloat("iou"),
                    rs.getInt("imgsz")
    ), cameraId);
  }

}
