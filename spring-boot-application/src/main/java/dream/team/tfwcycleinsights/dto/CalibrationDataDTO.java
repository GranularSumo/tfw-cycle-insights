package dream.team.tfwcycleinsights.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@AllArgsConstructor
@Getter
public class CalibrationDataDTO {
  @NotEmpty
  private List<MultipartFile> images;
  @NotEmpty
  private List<Integer> referenceValues;
  @NotNull
  private int cameraId;

  private String sourceType;
}
