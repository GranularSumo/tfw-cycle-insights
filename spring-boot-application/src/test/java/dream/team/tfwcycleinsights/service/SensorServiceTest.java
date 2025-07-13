package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import dream.team.tfwcycleinsights.repository.SensorEventRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.OffsetDateTime;

import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
public class SensorServiceTest {

    @Mock
    private SensorEventRepository eventRepo;

    private SensorEventService sensorEventService;

    @BeforeEach
    void setUp() {
        sensorEventService = new SensorEventService(eventRepo);
    }

    @Test
    void record_shouldCallSaveEventWithGivenDTO() {
        SensorEventDTO dto =
                new SensorEventDTO(1L, 2L, true, OffsetDateTime.now());

        sensorEventService.record(dto);

        verify(eventRepo).saveEvent(dto);
    }
}
