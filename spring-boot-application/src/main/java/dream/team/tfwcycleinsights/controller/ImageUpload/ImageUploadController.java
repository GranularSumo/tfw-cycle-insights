package dream.team.tfwcycleinsights.controller.ImageUpload;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class ImageUploadController {

    @Value("${fastapi.url:http://localhost:8000/detect}")
    private String fastApi;

    private final RestTemplate httpClient = new RestTemplate();

    @PostMapping("/uploadImage")
    public ResponseEntity<?> uploadImageToModel(
            @RequestParam("image") MultipartFile image,
            @RequestParam("stationId") int stationId,
            @RequestParam("cameraId") int cameraId
    ) throws IOException {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            //Request body uses React metadata
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("image", new FileStreamer(image.getInputStream(),
                    image.getOriginalFilename()));
            body.add("siteId", stationId);
            body.add("sourceType", cameraId);

            HttpEntity<MultiValueMap<String, Object>> httpRequest =
                    new HttpEntity<>(body, headers);

            //Sends request to Python server
            ResponseEntity<String> response =
                    httpClient.postForEntity(fastApi, httpRequest, String.class);

            return ResponseEntity.status(response.getStatusCode()).body(response.getBody());
    }
}
