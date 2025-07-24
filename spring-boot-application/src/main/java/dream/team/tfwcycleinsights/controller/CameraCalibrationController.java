package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.CalibrationDataDTO;
import dream.team.tfwcycleinsights.service.CameraCalibrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class CameraCalibrationController {

  private final CameraCalibrationService cameraCalibrationService;

  @Value("${fastapi.calibration.url}")
  String calibrationUrl;

  @PostMapping(value = "/calibrate", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ResponseEntity<Map<String, String>> uploadCalibrationImages(
          @ModelAttribute CalibrationDataDTO calibrationDataDTO) {

    System.out.println(calibrationDataDTO);
//    cameraCalibrationService.CalibrateCamera(calibrationDataDTO);
    Map<String, String> resp = Map.of("Test", "Some Value");
    return ResponseEntity.ok(resp);
  }


}
