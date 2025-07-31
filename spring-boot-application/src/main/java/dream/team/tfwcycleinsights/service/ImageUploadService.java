package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.CameraSettingsDTO;
import dream.team.tfwcycleinsights.repository.CameraSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.io.IOException;

@Service
@RequiredArgsConstructor
public class ImageUploadService {

  private final CameraSettingsRepository cameraSettingsRepository;
  private final WebClient webClient;

  @Value("${fastapi.url}")
  private String fastapiUrl;

  public CameraSettingsDTO getCameraSettings(int cameraId) {
    return cameraSettingsRepository.getCameraSettings(cameraId);
  }

  public Mono<ResponseEntity<String>> uploadImageToModel(
          MultipartFile image,
          int cameraId
  ) throws IOException {
    CameraSettingsDTO cameraSettings = getCameraSettings(cameraId);
    MultipartBodyBuilder builder = new MultipartBodyBuilder();

    builder.part("image", new ByteArrayResource(image.getBytes()) {
      @Override public String getFilename() {
        return image.getOriginalFilename();
      }
    }).header("Content-Type", image.getContentType());

    builder.part("cameraId", cameraId);
    builder.part("conf", cameraSettings.getConf());
    builder.part("iou", cameraSettings.getIou());
    builder.part("imgsz", cameraSettings.getImgsz());

    return webClient.post()
            .uri(fastapiUrl)
            .contentType(MediaType.MULTIPART_FORM_DATA)
            .bodyValue(builder.build())
            .retrieve()
            .toEntity(String.class);
  }
}
