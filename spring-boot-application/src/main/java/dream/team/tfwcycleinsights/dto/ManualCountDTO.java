package dream.team.tfwcycleinsights.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ManualCountDTO {
    private Integer cameraId;
    private Integer count;
    private String timestamp;
}
