package dream.team.tfwcycleinsights.object;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.sql.Timestamp;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class BicycleCount {
    private int count;
    private Timestamp timestamp;
    private int siteId;
    private int cameraId;
    private String sourceType;
}
