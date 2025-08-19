package dream.team.tfwcycleinsights.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BicycleUpdateDTO {
    private int cameraId;
    private Timestamp timestamp;
    private int bikeCount;
}
