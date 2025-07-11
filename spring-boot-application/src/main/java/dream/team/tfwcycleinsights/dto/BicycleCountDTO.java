package dream.team.tfwcycleinsights.dto;

public record BicycleCountDTO(
        int count,
        String timestamp,
        String sourceType,
        String siteId
) {
}

