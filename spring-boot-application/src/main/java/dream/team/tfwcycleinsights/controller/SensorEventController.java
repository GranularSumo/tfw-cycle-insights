package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import dream.team.tfwcycleinsights.service.SensorEventService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sensors")
@CrossOrigin("*")
public class SensorEventController {
    private final SensorEventService svc;

    public SensorEventController(SensorEventService svc) {
        this.svc = svc;
    }

    @PostMapping("/events")
    public ResponseEntity<Void> post(@Valid @RequestBody SensorEventDTO dto) {
        svc.record(dto);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}
