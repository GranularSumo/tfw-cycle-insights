package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.CalibrationDataDTO;
import dream.team.tfwcycleinsights.object.BestCalibrationResultDTO;
import dream.team.tfwcycleinsights.service.CameraCalibrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class CameraCalibrationController {

  private final CameraCalibrationService cameraCalibrationService;

  @Value("${fastapi.calibration.url}")
  String calibrationUrl;

  @PostMapping(value = "/calibrate", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ResponseEntity<BestCalibrationResultDTO>
  uploadCalibrationImages(@ModelAttribute CalibrationDataDTO calibrationDataDTO) {

    BestCalibrationResultDTO results = cameraCalibrationService.calibrateCamera(calibrationDataDTO);
    return ResponseEntity.ok(results);

  }


}
