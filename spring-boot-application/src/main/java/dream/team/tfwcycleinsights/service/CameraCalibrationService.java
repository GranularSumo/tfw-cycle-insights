package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.CalibrationDataDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class CameraCalibrationService {

  private final WebClient webClient;

  @Value("${fastapi.calibration.url}")
  private String fastApiCalibrationUrl;

  public CameraCalibrationService() {
    this.webClient = WebClient.builder().build();
  }

  public ResponseEntity<String> CalibrateCamera(CalibrationDataDTO calibrationData) {
    return webClient.post()
            .uri(fastApiCalibrationUrl)
            .contentType(MediaType.MULTIPART_FORM_DATA)
            .bodyValue(calibrationData)
            .retrieve()
            .toEntity(String.class).block();
  }
}

/*
* TODO
*   - Send each image along with the reference count for that image.
*   - The model should return a list of values that represent the error-distance for each threshold tested.
*   - The result should be added to a map, with the image index as the key.
*   - Then we loop through the results checking how close to each of the reference values that threshold setting was.
*   - The threshold that is closest and has the least variance between all images is the selected setting.
*   - The preferred setting is then added to the database for future detections.
* */