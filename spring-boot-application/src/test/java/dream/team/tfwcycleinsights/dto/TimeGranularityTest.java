package dream.team.tfwcycleinsights.dto;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TimeGranularityTest {

    @Test
    void shouldParseGranularityFromString() {
        assertThat(TimeGranularity.fromString("hourly")).isEqualTo(
                TimeGranularity.HOURLY);
        assertThat(TimeGranularity.fromString("daily")).isEqualTo(
                TimeGranularity.DAILY);
        assertThat(TimeGranularity.fromString("invalid")).isEqualTo(
                TimeGranularity.DAILY);
        assertThat(TimeGranularity.fromString(null)).isEqualTo(
                TimeGranularity.DAILY);
    }

    @Test
    void shouldProvideCorrectValues() {
        assertThat(TimeGranularity.HOURLY.getValue()).isEqualTo("hourly");
        assertThat(TimeGranularity.DAILY.getValue()).isEqualTo("daily");
    }

}
