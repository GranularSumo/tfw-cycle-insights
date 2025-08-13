package dream.team.tfwcycleinsights.object;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

public class SensorTest {
    //create sensor instance
    Sensor sensor = new Sensor(1L, 2L, "TestSensor");

    @Test
    void testChangingInitialValuesAndGetThemAllArgs() {
        assertThat(sensor.getId()).isEqualTo(1L);
        assertThat(sensor.getStationId()).isEqualTo(2L);
        assertThat(sensor.getName()).isEqualTo("TestSensor");

        //set new values
        sensor.setId(3L);
        sensor.setStationId(4L);
        sensor.setName("TestSensor2");

        assertThat(sensor.getId()).isEqualTo(3L);
        assertThat(sensor.getStationId()).isEqualTo(4L);
        assertThat(sensor.getName()).isEqualTo("TestSensor2");
    }

    @Test
    void testNoArgsConstructorAndSetters() {
        Sensor sensor = new Sensor();
        sensor.setId(1L);
        sensor.setStationId(2L);
        sensor.setName("TestSensor");

        assertThat(sensor.getId()).isEqualTo(1L);
        assertThat(sensor.getStationId()).isEqualTo(2L);
        assertThat(sensor.getName()).isEqualTo("TestSensor");
    }
}
