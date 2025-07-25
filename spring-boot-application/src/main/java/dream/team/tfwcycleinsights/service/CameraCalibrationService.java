package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.CalibrationDataDTO;
import dream.team.tfwcycleinsights.dto.ImageAndReferenceValueDTO;
import dream.team.tfwcycleinsights.dto.ThresholdTestResultDTO;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@Slf4j
public class CameraCalibrationService {

  private final WebClient webClient;

  @Value("${fastapi.calibration.url}")
  private String fastApiCalibrationUrl;

  public CameraCalibrationService() {
    this.webClient = WebClient.builder().build();
  }

  public void CalibrateCamera(@NotNull CalibrationDataDTO calibrationData) {

    Map<Integer, List<Double>> resultMap = new HashMap<>();

    for (int i = 0; i < calibrationData.getImages().size(); i++) {
      ImageAndReferenceValueDTO imageReferencePair =
              new ImageAndReferenceValueDTO(
                      calibrationData.getImages().get(i),
                      calibrationData.getReferenceValues().get(i)
              );

      List<Double> thresholdErrors = sendImageForCalibration(imageReferencePair, i);
      System.out.println(thresholdErrors);
    }
  }

  public List<Double> sendImageForCalibration(ImageAndReferenceValueDTO dto, int imageIndex) {
    try {

      MultipartBodyBuilder builder = new MultipartBodyBuilder();
      builder.part("image", dto.getFile()
              .getResource())
              .filename(Objects.requireNonNull(
                      dto.getFile().getOriginalFilename()))
              .contentType(dto.getFile()
                      .getContentType() != null ?
                      MediaType.parseMediaType(dto.getFile().getContentType()) :
                      MediaType.APPLICATION_OCTET_STREAM);
      builder.part("referenceValue", String.valueOf(dto.getReferenceValue()));

      MultiValueMap<String, HttpEntity<?>>  multipartData = builder.build();

      ResponseEntity<ThresholdTestResultDTO> response = webClient.post()
              .uri(fastApiCalibrationUrl)
              .contentType(MediaType.MULTIPART_FORM_DATA)
              .bodyValue(multipartData)
              .retrieve()
              .toEntity(ThresholdTestResultDTO.class)
              .block();

      if (response != null &&  response.getBody() != null) {
        return response.getBody().getErrorDistances();
      } else {
        throw new RuntimeException("No response received from the calibration service for image: " + imageIndex);
      }
    } catch (WebClientResponseException e) {
      log.error("HTTP error calling calibration service for image {}: {} - {}",
              imageIndex, e.getStatusCode(), e.getResponseBodyAsString());
      throw new RuntimeException("Calibration service error for image " + imageIndex, e);
    }
  }
}

/*
* TODO
*   - The model should return a list of values that represent the error-distance for each threshold tested.
*   - The result should be added to a map, with the image index as the key.
*   - Then we loop through the results checking how close to each of the reference values that threshold setting was.
*   - The threshold that is closest and has the least variance between all images is the selected setting.
*   - The preferred setting is then added to the database for future detections.
* */