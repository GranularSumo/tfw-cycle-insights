package dream.team.tfwcycleinsights.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@AllArgsConstructor
@Getter
@Setter
public class ThresholdErrorEntryDTO {
  private double conf;
  private double iou;
  private double error;
}
