package dream.team.tfwcycleinsights.dto;


import java.time.LocalDateTime;

public record StationUsageDTO(
        int stationId,
        int capacity,
        int currentCount,
        double usageRate,
        boolean overCapacity,
        LocalDateTime lastUpdated

) {
}

