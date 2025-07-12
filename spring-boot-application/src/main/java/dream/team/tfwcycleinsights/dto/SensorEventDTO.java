package dream.team.tfwcycleinsights.dto;

import jakarta.validation.constraints.NotNull;

import java.time.OffsetDateTime;

public record SensorEventDTO(
        @NotNull Long stationId,
        @NotNull Long sensorId,
        @NotNull Boolean isOn,
        @NotNull OffsetDateTime timestamp) {
}
