package dream.team.tfwcycleinsights.dto;

import java.time.LocalDateTime;

public record ReportDTO(
        Long stationId,
        String stationName,
        String localAuthority,
        Integer cameraCount,
        Integer sensorCount,
        Double averageCount,
        LocalDateTime start,
        LocalDateTime end

) {
}
