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
          int cameraId,
          String calibrationMessage) {

    String sql =
            "UPDATE camera SET " +
            "conf = ?, " +
            "iou = ?, " +
            "imgsz = ?, " +
            "calibrated = ?, " +
            "calibration_accuracy = ?, " +
            "calibration_message = ?, " +
            "calibrated_at = NOW() " +
            "WHERE id = ?";
    jdbc.update(
            sql,
            calibrationResult.getThreshold(),
            calibrationResult.getIou(),
            calibrationResult.getImgsz(),
            true,
            calibrationResult.getCountAccuracy(),
            calibrationMessage,
            cameraId);
  }
}
