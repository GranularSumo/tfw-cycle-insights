package dream.team.tfwcycleinsights.controller;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

@RestController
@RequestMapping("/api")
public class LiveDashboardController {
    private final Sinks.Many<String> sink =
            Sinks.many().multicast().onBackpressureBuffer();

    @CrossOrigin(origins = "http://localhost:5173")
    @PostMapping("/upload")
    public ResponseEntity<?> handleUpload(@RequestBody String jsonPayload) {
        sink.tryEmitNext(jsonPayload);
        System.out.println("Emitting payload: " + jsonPayload);
        return ResponseEntity.ok().body("{\"status\":\"received\"}");
    }

    @CrossOrigin(origins = "http://localhost:5173")
    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> streamData() {
        return sink.asFlux();
    }
}
