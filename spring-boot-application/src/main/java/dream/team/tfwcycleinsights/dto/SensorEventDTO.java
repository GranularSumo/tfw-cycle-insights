package dream.team.tfwcycleinsights.dto;

import java.time.OffsetDateTime;

public record SensorEventDTO(Long stationId, Long sensorId,
                             Boolean isOn,
                             OffsetDateTime timestamp) {
}
