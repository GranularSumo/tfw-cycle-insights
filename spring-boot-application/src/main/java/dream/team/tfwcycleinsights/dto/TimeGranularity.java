package dream.team.tfwcycleinsights.dto;

import lombok.Getter;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

// This Enum represents two time granularities for the historical charts.

@Getter
public enum TimeGranularity {
    HOURLY("hourly", "CONCAT(CAST(bcu.timestamp AS DATE), ' ', HOUR(bcu.timestamp), ':00')"),
    DAILY("daily", "CAST(bcu.timestamp AS DATE)");

    private final String value;
    private final String mysqlDateFormat;

    TimeGranularity(String value, String mysqlDateFormat) {
        this.value = value;
        this.mysqlDateFormat = mysqlDateFormat;
    }

    public static TimeGranularity fromString(String value) {
        if (value == null) {
            return DAILY; // Default
        }
        return switch (value.toLowerCase()) {
            case "hourly", "hour" -> HOURLY;
            default -> DAILY;
        };
    }

    // Formats a LocalDateTime according to this granularity for display.
    public String formatDateTime(LocalDateTime dateTime) {
        return switch (this) {
            case HOURLY -> dateTime.format(
                    DateTimeFormatter.ofPattern("yyyy-MM-dd HH:00"));
            case DAILY ->
                    dateTime.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        };
    }
}
