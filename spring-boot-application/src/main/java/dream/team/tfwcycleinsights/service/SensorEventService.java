package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import dream.team.tfwcycleinsights.repository.SensorEventRepository;
import org.springframework.stereotype.Service;

@Service
public class SensorEventService {
    private final SensorEventRepository eventRepo;


    public SensorEventService(SensorEventRepository eventRepo) {
        this.eventRepo = eventRepo;
    }

    public void record(SensorEventDTO dto) {
        eventRepo.saveEvent(dto);
    }
}
