package dream.team.tfwcycleinsights.object;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.math.BigDecimal;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Camera {
    private int id;
    private String name;
    private int stationId;
    private boolean calibrated;
    private BigDecimal calibrationAccuracy;
    private String calibrationMessage;
    private LocalDateTime calibratedAt;
}
