package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import dream.team.tfwcycleinsights.dto.StationOccupancyDTO;
import dream.team.tfwcycleinsights.service.StationService;
import org.springframework.http.MediaType;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

import java.time.Duration;

@RestController
@RequestMapping("/api/stations/{stationId}/sensors/occupancy")
public class SensorSseController {
    private final Sinks.Many<SensorEventDTO> sensorsFlux;
    private final StationService stationService;

    public SensorSseController(Sinks.Many<SensorEventDTO> sensorEventSink,
                               StationService stationService) {
        this.sensorsFlux = sensorEventSink;
        this.stationService = stationService;
    }

    /**
     * Stream live occupancy updates for a station
     */
    @GetMapping(path = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<StationOccupancyDTO> streamOccupancy(
            @PathVariable Long stationId) {
        
        Flux<StationOccupancyDTO> initial =
                Flux.just(stationService.computeOccupancy(stationId));

        //On each SensorEventDTO for current station update and emit values
        Flux<StationOccupancyDTO> updates = sensorsFlux.asFlux()
                .filter(evt -> evt.stationId().equals(stationId))
                .map(evt -> stationService.computeOccupancy(stationId));

        return Flux.concat(initial, updates);
    }
}
