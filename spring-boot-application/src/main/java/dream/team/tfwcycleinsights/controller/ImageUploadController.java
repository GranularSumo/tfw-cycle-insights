package dream.team.tfwcycleinsights.controller;


import dream.team.tfwcycleinsights.service.ImageUploadService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import reactor.core.publisher.Mono;

import java.io.IOException;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ImageUploadController {

  private final ImageUploadService imageUploadService;

  @PostMapping("/uploadImage")
  public Mono<ResponseEntity<String>> uploadImageToModel(
          @RequestParam MultipartFile image,
          @RequestParam int cameraId
  ) throws IOException {
    return imageUploadService.uploadImageToModel(image,  cameraId);
  }
}
