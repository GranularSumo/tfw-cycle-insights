package dream.team.tfwcycleinsights.object;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class bicycleCountUpdate {
    private Long id;
    private int cameraId;
    private LocalDateTime timestamp;
    private int bikeCount;
}
