package dream.team.tfwcycleinsights.controller;


import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.io.IOException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class ImageUploadController {

  @Value("${fastapi.url}")
  private String fastApi;

  private final WebClient webClient;

  public ImageUploadController() {
    this.webClient = WebClient.builder().build();
  }

  @PostMapping("/uploadImage")
  public Mono<ResponseEntity<String>> uploadImageToModel(
          @RequestParam MultipartFile image,
          //@RequestParam int stationId,
          @RequestParam int cameraId,
          @RequestParam String sourceType
  ) throws IOException {
    MultipartBodyBuilder builder = new MultipartBodyBuilder();
    builder.part("image",
            new ByteArrayResource(image.getBytes()) {
              @Override public String getFilename() {
                return image.getOriginalFilename();
              }
            }
    );
    //builder.part("siteId", stationId);
    builder.part("cameraId", cameraId);
    builder.part("sourceType", sourceType);

    MultiValueMap<String, HttpEntity<?>> multipartData = builder.build();

    return webClient.post()
            .uri(fastApi)
            .contentType(MediaType.MULTIPART_FORM_DATA)
            .bodyValue(multipartData)
            .retrieve()
            .toEntity(String.class);
  }

}
