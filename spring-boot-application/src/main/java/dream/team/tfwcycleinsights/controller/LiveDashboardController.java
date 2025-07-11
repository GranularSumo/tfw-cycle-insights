package dream.team.tfwcycleinsights.controller;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

@RestController
@RequestMapping("/api")
public class LiveDashboardController {
    private final Sinks.Many<String> sink =
            Sinks.many().multicast().onBackpressureBuffer();

    @PostMapping("/upload")
    public ResponseEntity<?> handleUpload(@RequestBody String jsonPayload) {
        sink.tryEmitNext(jsonPayload);
        System.out.println("Emitting payload: " + jsonPayload);
        return ResponseEntity.ok().body("{\"status\":\"received\"}");
    }

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<ServerSentEvent<String>> streamData() {
          return sink.asFlux()
             .doOnSubscribe(s -> System.out.println("→ [SSE] subscriber connected"))
             .doOnNext(d    -> System.out.println("→ [SSE] sending: " + d))
             .map(d -> ServerSentEvent.builder(d).build());
    }
}
