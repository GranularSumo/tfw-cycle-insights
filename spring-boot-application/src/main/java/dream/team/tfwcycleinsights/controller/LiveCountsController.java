package dream.team.tfwcycleinsights.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dream.team.tfwcycleinsights.object.BicycleCount;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PathVariable;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class LiveCountsController {

    private final JdbcTemplate jdbcTemplate;
    private int lastCountUpdate = 0;
    private final ObjectMapper mapper;
    private final BicycleCountService bicycleCountService;

    private final Sinks.Many<String> sink =
            Sinks.many().multicast().onBackpressureBuffer();

    @PostMapping("/upload")
    public ResponseEntity<?> handleUpload(@RequestBody BicycleCount payload)
            throws JsonProcessingException {
        Map<String, Object> deltaEvent =
                bicycleCountService.processBicycleCount(payload);
        String json = mapper.writeValueAsString(deltaEvent);
        sink.tryEmitNext(json);

        System.out.println("Emitting delta event" + json);
        return ResponseEntity.ok(Collections.singletonMap("status", "received"));
    }

    @GetMapping(value = "/overview/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<ServerSentEvent<String>> streamData() {
        return sink.asFlux()
                .doOnSubscribe(s -> System.out.println("→ [SSE] subscriber connected"))
                .doOnNext(d -> System.out.println("→ [SSE] sending: " + d))
                .map(d -> ServerSentEvent.builder(d).build());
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
                .doOnSubscribe(s -> System.out.println("[SSE] station " + stationId + "subscriber connected"))
                .map(data -> ServerSentEvent.builder(data).build());
    }
}



