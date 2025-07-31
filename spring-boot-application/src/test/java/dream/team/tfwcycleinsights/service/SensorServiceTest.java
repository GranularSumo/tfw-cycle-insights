package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import dream.team.tfwcycleinsights.repository.SensorEventRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import reactor.core.publisher.Sinks;
import reactor.test.StepVerifier;

import java.time.OffsetDateTime;

import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
public class SensorServiceTest {

    @Mock
    private SensorEventRepository eventRepo;

    private Sinks.Many<SensorEventDTO> sink;

    private SensorEventService sensorEventService;

    @BeforeEach
    void setUp() {
        sink = Sinks.many().multicast()
                .onBackpressureBuffer(); //As in SSEconfig
        sensorEventService = new SensorEventService(eventRepo, sink);
    }

    @Test
    void callSaveEventWithGivenDTO() {
        SensorEventDTO dto =
                new SensorEventDTO(1L, 2L, true, OffsetDateTime.now());

        StepVerifier.create(sink.asFlux())
                .then(() -> sensorEventService.record(dto))
                //Expect the same Dto to match the emit
                .expectNextMatches(
                        emitted -> emitted.stationId().equals(dto.stationId())
                                && emitted.sensorId().equals(dto.sensorId())
                                && emitted.isOn().equals(dto.isOn())
                )
                .thenCancel()
                .verify();

        //verify the values can be saved
        verify(eventRepo).saveEvent(dto);
    }
}
