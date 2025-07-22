package dream.team.tfwcycleinsights.dto;

public record StationDetailsDTO(
        long stationId,
        String stationName,
        String localAuthorityName,
        int cameraCount,
        int sensorCount,
        boolean hasCameras,
        boolean hasSensors

) {
}
