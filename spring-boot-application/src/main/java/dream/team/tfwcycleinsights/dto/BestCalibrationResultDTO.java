package dream.team.tfwcycleinsights.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class BestCalibrationResultDTO {
  private double threshold;
  private float iou;
  private int imgsz;
  private double meanError;
  private double stdError;
  private int totalImages;
  private int exactMatches;
  private float countAccuracy;
  private int difference;
}
