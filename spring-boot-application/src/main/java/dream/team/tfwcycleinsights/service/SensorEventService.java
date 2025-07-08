package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import dream.team.tfwcycleinsights.entity.SensorUpdateEvent;
import dream.team.tfwcycleinsights.repository.SensorRepository;
import dream.team.tfwcycleinsights.repository.SensorUpdateEventRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class SensorEventService {
    private final SensorRepository sensorRepo;
    private final SensorUpdateEventRepository eventRepo;

    public SensorEventService(
            SensorRepository sensorRepo,
            SensorUpdateEventRepository eventRepo
    ) {
        this.sensorRepo = sensorRepo;
        this.eventRepo = eventRepo;
    }

    public void record(SensorEventDTO dto) {
        var sensor = sensorRepo.findById(dto.sensorId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "no sensor " + dto.sensorId()));

        var e = new SensorUpdateEvent();
        e.setSensor(sensor);
        e.setIsOn(dto.isOn());
        e.setTimestamp(dto.timestamp().toLocalDateTime());
        eventRepo.save(e);
    }
}