package dream.team.tfwcycleinsights.object;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SensorUpdateEvent {
    private long id;
    private long sensorId;
    private LocalDateTime timestamp;
    private boolean isOn;
}
