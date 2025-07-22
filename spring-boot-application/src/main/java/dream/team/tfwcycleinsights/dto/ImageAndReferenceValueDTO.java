package dream.team.tfwcycleinsights.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.web.multipart.MultipartFile;

@AllArgsConstructor
@Getter
public class ImageAndReferenceValueDTO {
  private MultipartFile file;
  private int referenceValue;
}
