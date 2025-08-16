package dream.team.tfwcycleinsights.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import dream.team.tfwcycleinsights.dto.LiveCountEventDTO;
import dream.team.tfwcycleinsights.object.BicycleCount;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PathVariable;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class LiveCountsController {

    private final ObjectMapper mapper;
    private final BicycleCountService bicycleCountService;

    private final Sinks.Many<LiveCountEventDTO> sink =
            Sinks.many().multicast().onBackpressureBuffer();

    // Create a shared, cached flux to prevent subscription multiplication
    private final Flux<LiveCountEventDTO> sharedEventStream = 
            sink.asFlux()
                .doOnNext(dto -> System.out.println("→ [SSE] emitting overview event: " + dto))
                .share(); // This ensures all subscribers share the same stream instance

    @PostMapping("/upload")
    public ResponseEntity<?> handleUpload(@RequestBody BicycleCount payload) {
        Map<String, Object> deltaEvent =
                bicycleCountService.processBicycleCount(payload);

        if (deltaEvent != null) {
            LiveCountEventDTO eventDTO = new LiveCountEventDTO(
                    (Integer) deltaEvent.get("stationId"),
                    (Integer) deltaEvent.get("count"),
                    OffsetDateTime.now()
            );
            sink.tryEmitNext(eventDTO);
            System.out.println("Emitting delta event: " + eventDTO);
            return ResponseEntity.ok(Collections.singletonMap("status", "received"));
        }
        return ResponseEntity.ok(Collections.singletonMap("status", "received"));
    }

    @GetMapping(value = "/overview/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<ServerSentEvent<LiveCountEventDTO>> streamData() {
        Flux<LiveCountEventDTO> initialState = Flux.just(getCurrentInitialCount());

        // Use the shared event stream instead of creating new subscriptions
        Flux<LiveCountEventDTO> combined = Flux.concat(initialState, sharedEventStream)
                .doOnSubscribe(s -> System.out.println("→ [SSE] overview subscriber connected"))
                .doOnError(err -> System.err.println("→ [SSE] overview flux error: " + err.getMessage()))
                .doOnCancel(() -> System.out.println("→ [SSE] overview subscriber cancelled"));
        
        Flux<ServerSentEvent<LiveCountEventDTO>> dataEvents = combined
                .map(dto -> ServerSentEvent.<LiveCountEventDTO>builder()
                        .data(dto)
                        .build());

        Flux<ServerSentEvent<LiveCountEventDTO>> keepAlive =
                Flux.interval(Duration.ofSeconds(15))
                        .map(i -> ServerSentEvent.<LiveCountEventDTO>builder()
                                .comment("ping")
                                .build());

        return Flux.merge(keepAlive, dataEvents);
    }

    private LiveCountEventDTO getCurrentInitialCount() {
        var snapshot = bicycleCountService.getTotalUsageAcrossAllStations();
        return new LiveCountEventDTO(
                null,
                snapshot.total(),
                OffsetDateTime.now()
        );
    }

    @GetMapping("/overview/current-count")
    public Map<String, Object> getCurrentTotalCount() {
        var snapshot = bicycleCountService.getTotalUsageAcrossAllStations();
        Map<String, Object> response = new HashMap<>();
        response.put("count", snapshot.total());
        response.put("lastUpdated", snapshot.lastUpdated());
        return response;
    }

    @GetMapping(value = "/stations/{stationId}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<ServerSentEvent<String>> streamStationData(@PathVariable int stationId) {
        return bicycleCountService.getStationStream(stationId)
                .doOnSubscribe(s -> System.out.println("→ [SSE] station " + stationId + " subscriber connected"))
                .doOnNext(data -> System.out.println("→ [SSE] emitting station " + stationId + " event: " + data))
                .doOnError(err -> System.err.println(
                        "→ [SSE] station " + stationId + " flux error: " + err.getMessage()
                ))
                .doOnCancel(() -> System.out.println(
                        "→ [SSE] station " + stationId + " subscriber cancelled"
                ))
                .map(data -> ServerSentEvent.builder(data)
                        .event("stationUpdate")
                        .build());
    }
}



