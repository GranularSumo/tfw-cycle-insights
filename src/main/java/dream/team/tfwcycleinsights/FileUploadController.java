package dream.team.tfwcycleinsights;

import dream.team.tfwcycleinsights.DTO.BicycleCountDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

@Controller
public class FileUploadController {

  @GetMapping("/upload")
  public String getUploadPage() {
    return "imageUpload";
  }

  @PostMapping("/upload")
  public ResponseEntity<?> receiveBicycleCount(@RequestBody
                                               BicycleCountDTO payload) {

    int count = payload.count();
    System.out.println("Bicycles detected: " + count);

    return ResponseEntity.ok(Map.of("status", "saved", "received", count));
  }

}
