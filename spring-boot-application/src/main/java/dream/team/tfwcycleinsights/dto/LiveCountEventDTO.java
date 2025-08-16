package dream.team.tfwcycleinsights.dto;

import jakarta.validation.constraints.NotNull;

import java.time.OffsetDateTime;

public record LiveCountEventDTO(
        @NotNull Integer stationId,
        @NotNull Integer delta,
        @NotNull OffsetDateTime timestamp) {
}
