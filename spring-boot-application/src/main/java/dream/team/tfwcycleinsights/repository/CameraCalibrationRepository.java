package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.BestCalibrationResultDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class CameraCalibrationRepository {
  private final JdbcTemplate jdbc;

  public void saveCameraCalibration(
          BestCalibrationResultDTO calibrationResult,
          int cameraId)
  {

    String sql =
            "UPDATE camera SET " +
            "conf = ?, " +
            "iou = ?, " +
            "imgsz = ?, " +
            "calibrated = ? " +
            "WHERE id = ?";
    jdbc.update(
            sql,
            calibrationResult.getThreshold(),
            calibrationResult.getIou(),
            calibrationResult.getImgsz(),
            true,
            cameraId);
  }
}
