package dream.team.tfwcycleinsights.dto;

import java.time.LocalDateTime;

public record ReportDTO(
        Long stationId,
        String stationName,
        Long cameraId,        // null if this row is a sensor event
        Integer bikeCount,    // null if this row is a sensor event
        Long sensorId,        // null if this row is a camera event
        Boolean isOn,         // null if this row is a camera event
        LocalDateTime timestamp

) {
}
