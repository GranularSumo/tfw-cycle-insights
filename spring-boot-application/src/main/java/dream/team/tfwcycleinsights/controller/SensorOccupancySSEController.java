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
public class SensorOccupancySSEController {
    private final Sinks.Many<SensorEventDTO> sensorsFlux;
    private final StationService stationService;

    public SensorOccupancySSEController(
            Sinks.Many<SensorEventDTO> sensorEventSink,
            StationService stationService) {
        this.sensorsFlux = sensorEventSink;
        this.stationService = stationService;
    }

    /**
     * Stream live occupancy updates for a given station
     * It first sends the current snapshot, then update when senor-events come in
     * distinctUntilChanged avoids sending duplicate consecutive payloads
     **/
    @GetMapping(path = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<ServerSentEvent<StationOccupancyDTO>> streamOccupancy(
            @PathVariable Long stationId) {
        Flux<StationOccupancyDTO> updates = sensorsFlux.asFlux()
                .filter(evt -> evt.stationId().equals(stationId))
                .map(evt -> stationService.computeOccupancy(stationId))
                .distinctUntilChanged(); // works because DTO is a record

        /**
         *
         * Add hooks for logging subscribe/Next/error/cancel
         */
        Flux<StationOccupancyDTO> combined = Flux.concat(
                        Flux.just(stationService.computeOccupancy(stationId)),
                        //initial snapshot
                        updates //live updates
                )
                .doOnSubscribe(s -> System.out.println(
                        "-> [SSE] subscriber connected for station " +
                                stationId))
                .doOnNext(dto -> System.out.println(
                        "-> [SSE] emitting occupancy for station " + stationId +
                                ": " + dto))
                .doOnError(err -> System.err.println(
                        "-> [SSE] flux error for station " + stationId + ": " +
                                err.getMessage()))
                .doOnCancel(() -> System.out.println(
                        "-> [SSE] subscriber cancelled for station " +
                                stationId));

        //Wrap StationOccupancyDTO into SSE events with name 'occupancy'
        Flux<ServerSentEvent<StationOccupancyDTO>> occupancyEvents = combined
                .map(dto -> ServerSentEvent.<StationOccupancyDTO>builder()
                        .event("occupancy")
                        .data(dto)
                        .build());

        // periodic keep-alive comment every 15 seconds to stop proxies/clients from closing any idle connections
        Flux<ServerSentEvent<StationOccupancyDTO>> ping =
                Flux.interval(Duration.ofSeconds(15))
                        .map(i -> ServerSentEvent.<StationOccupancyDTO>builder()
                                .comment("ping")
                                .build());

        //Add the comment with the occupancy event to see both
        return Flux.merge(ping, occupancyEvents);
    }
}
