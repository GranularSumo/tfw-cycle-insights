package dream.team.tfwcycleinsights.dto;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@RequiredArgsConstructor
public class CameraSettingsDTO {
  private final float conf;
  private final float iou;
  private final int imgsz;
}
