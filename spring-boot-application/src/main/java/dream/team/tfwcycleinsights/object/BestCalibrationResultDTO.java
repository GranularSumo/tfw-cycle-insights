package dream.team.tfwcycleinsights.object;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@AllArgsConstructor
@Getter
@Setter
public class BestCalibrationResultDTO {
  private double confidence;
  private double iou;
  private double meanError;
  private double stdDev;
}
