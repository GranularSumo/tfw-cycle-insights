package dream.team.tfwcycleinsights.dto;

import java.time.LocalDateTime;

public record SensorStatusDTO(Long sensorId,
                              String name,
                              Boolean isOn,
                              LocalDateTime lastUpdated) {
}
