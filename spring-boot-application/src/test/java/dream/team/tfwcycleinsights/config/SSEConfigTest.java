package dream.team.tfwcycleinsights.config;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.junit.jupiter.SpringExtension;
import reactor.core.publisher.Sinks;
import reactor.test.StepVerifier;

import java.time.OffsetDateTime;

import static org.assertj.core.api.Assertions.assertThat;

@ExtendWith(SpringExtension.class)
// Only load the SSEConfig class in this test
@ContextConfiguration(classes = {SSEConfig.class})
@Import(SSEConfig.class)
public class SSEConfigTest {

    @Autowired
    private Sinks.Many<SensorEventDTO> sensorSink;

    @Test
    void testThatBeanIsCreated() {
        assertThat(sensorSink).isNotNull();
    }

    @Test
    void testThatSSEConfigPublishesEventToSubscribers() {
        StepVerifier.create(sensorSink.asFlux().take(1))
                .then(() -> {
                    SensorEventDTO dto = new SensorEventDTO(
                            1L,
                            2L,
                            true,
                            OffsetDateTime.now()
                    );
                    sensorSink.tryEmitNext(dto);
                })

                .expectNextMatches(updatedDto ->
                        updatedDto.stationId().equals(1L)
                                && updatedDto.sensorId().equals(2L)
                                && updatedDto.isOn().equals(true)
                )
                .thenCancel()
                .verify();
    }
}
