package dream.team.tfwcycleinsights.object;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Camera {
    private int id;
    private String preferredModel;
    private int stationId;
}
