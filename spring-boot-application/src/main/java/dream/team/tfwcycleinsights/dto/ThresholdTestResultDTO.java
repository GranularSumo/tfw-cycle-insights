package dream.team.tfwcycleinsights.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@AllArgsConstructor
@Getter
@Setter
public class ThresholdTestResultDTO {
  private List<ThresholdErrorEntryDTO> errorDistances;
}
