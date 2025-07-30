package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import dream.team.tfwcycleinsights.repository.SensorEventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Sinks;

@Service
public class SensorEventService {
    private final SensorEventRepository eventRepo;
    private final Sinks.Many<SensorEventDTO> sink;

    @Autowired
    public SensorEventService(SensorEventRepository eventRepo,
                              Sinks.Many<SensorEventDTO> sink) {
        this.eventRepo = eventRepo;
        this.sink = sink;
    }

    //constructor for SensorServiceTest - ignored during normal springboot execution
    public SensorEventService(SensorEventRepository eventRepo) {
        this(eventRepo,
                Sinks.many().multicast().onBackpressureBuffer()
        );
    }

    public void record(SensorEventDTO dto) {
        eventRepo.saveEvent(dto);
        sink.tryEmitNext(dto);
    }
}
