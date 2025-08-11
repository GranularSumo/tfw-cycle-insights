package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.BestCalibrationResultDTO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
public class CalibrationRepositoryTests {
  @Mock
  private JdbcTemplate jdbcTemplate;

  @InjectMocks
  private CameraCalibrationRepository repository;

  @Test
  void saveCameraCalibrationExecutesUpdateWithCorrectSqlAndParams() {
    BestCalibrationResultDTO dto = new BestCalibrationResultDTO(
            /* threshold */ 0.55f,
            /* iou       */ 0.66f,
            /* imgsz     */ 800,
            /* meanError */ 0,
            /* stdError  */ 0,
            /* totalImgs */ 0,
            /* exactMatch*/ 0,
            /* countAcc  */ 0f,
            /* diff      */ 0
    );
    int cameraId = 123;


    String testMessage = "Test calibration message";
    repository.saveCameraCalibration(dto, cameraId, testMessage);


    String expectedSql = ""
            + "UPDATE camera SET "
            + "conf = ?, "
            + "iou = ?, "
            + "imgsz = ?, "
            + "calibrated = ?, "
            + "calibration_accuracy = ?, "
            + "calibration_message = ?, "
            + "calibrated_at = NOW() "
            + "WHERE id = ?";
    verify(jdbcTemplate).update(
            expectedSql,
            dto.getThreshold(),
            dto.getIou(),
            dto.getImgsz(),
            true,
            dto.getCountAccuracy(),
            testMessage,
            cameraId
    );
  }
}
