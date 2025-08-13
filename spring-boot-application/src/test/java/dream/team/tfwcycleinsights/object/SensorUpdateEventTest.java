package dream.team.tfwcycleinsights.object;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

public class SensorUpdateEventTest {

    LocalDateTime now = LocalDateTime.now();

    @Test
    void testChangingInitialValuesAndGetThemAllArgs() {
        SensorUpdateEvent event = new SensorUpdateEvent(1L, 2L, now, true);

        assertThat(event.getId()).isEqualTo(1L);
        assertThat(event.getSensorId()).isEqualTo(2L);
        assertThat(event.getTimestamp()).isEqualTo(now);
        assertThat(event.isOn()).isTrue();

        //set new values
        LocalDateTime later = now.plusMinutes(5);

        event.setId(2L);
        event.setSensorId(11L);
        event.setTimestamp(later);
        event.setOn(false);

        //get new values
        assertThat(event.getId()).isEqualTo(2L);
        assertThat(event.getSensorId()).isEqualTo(11L);
        assertThat(event.getTimestamp()).isEqualTo(later);
        assertThat(event.isOn()).isFalse();
    }

    @Test
    void testNoArgsConstructorAndSetters() {
        SensorUpdateEvent event = new SensorUpdateEvent();
        event.setId(3L);
        event.setSensorId(12L);
        event.setTimestamp(now);
        event.setOn(true);


        assertThat(event.getId()).isEqualTo(3L);
        assertThat(event.getSensorId()).isEqualTo(12L);
        assertThat(event.getTimestamp()).isEqualTo(now);
        assertThat(event.isOn()).isTrue();
    }
}
