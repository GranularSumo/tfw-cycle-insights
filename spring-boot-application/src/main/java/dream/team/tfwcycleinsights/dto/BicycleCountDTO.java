package dream.team.tfwcycleinsights.DTO;

public record BicycleCountDTO(
        int count,
        String timestamp,
        String sourceType,
        String siteId
) {
}

