package dream.team.tfwcycleinsights.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import dream.team.tfwcycleinsights.object.BicycleCount;
import dream.team.tfwcycleinsights.repository.BicycleCountRepository;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.reactive.server.WebTestClient;
import org.springframework.web.reactive.function.BodyInserters;
import reactor.core.publisher.Flux;
import reactor.test.StepVerifier;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.ArgumentMatchers.anyInt;

class LiveCountsControllerTest {

    private WebTestClient webTestClient;
    private BicycleCountService bicycleCountService;
    private JdbcTemplate jdbcTemplate;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        bicycleCountService = mock(BicycleCountService.class);
        jdbcTemplate = mock(JdbcTemplate.class);
        objectMapper = new ObjectMapper();

        LiveCountsController controller =
                new LiveCountsController(objectMapper, bicycleCountService);
        webTestClient = WebTestClient.bindToController(controller).build();
    }

    @Test
    void testHandleUpload() throws Exception {
        BicycleCount payload = new BicycleCount();
        Map<String, Object> mockResponse = Map.of("stationId", 1, "delta", 5);

        when(bicycleCountService.processBicycleCount(any())).thenReturn(mockResponse);

        webTestClient.post()
                .uri("/api/upload")
                .contentType(MediaType.APPLICATION_JSON)
                .body(BodyInserters.fromValue(payload))
                .exchange()
                .expectStatus().isOk()
                .expectBody()
                .jsonPath("$.status").isEqualTo("received");

        verify(bicycleCountService, times(1)).processBicycleCount(any());
    }

    @Test
    void testStreamData() {
        var snapshot = new BicycleCountRepository
                .LiveSnapshot(42, LocalDateTime.of(2025, 8, 6, 12, 0));
        when(bicycleCountService.getTotalUsageAcrossAllStations()).thenReturn(snapshot);

        webTestClient.get()
                .uri("/api/overview/stream")
                .accept(MediaType.TEXT_EVENT_STREAM)
                .exchange()
                .expectStatus().isOk()
                .returnResult(String.class);
    }

    @Test
    void testGetCurrentTotalCount() {
        var snapshot = new BicycleCountRepository
                .LiveSnapshot(42, LocalDateTime.of(2025, 8, 6, 12, 0));
        when(bicycleCountService.getTotalUsageAcrossAllStations()).thenReturn(snapshot);

        webTestClient.get()
                .uri("/api/overview/current-count")
                .exchange()
                .expectStatus().isOk()
                .expectBody()
                .jsonPath("$.count").isEqualTo(42)
                .jsonPath("$.lastUpdated[0]").isEqualTo(2025)
                .jsonPath("$.lastUpdated[1]").isEqualTo(8)
                .jsonPath("$.lastUpdated[2]").isEqualTo(6)
                .jsonPath("$.lastUpdated[3]").isEqualTo(12)
                .jsonPath("$.lastUpdated[4]").isEqualTo(0);

    }

    @Test
    void testStreamStationData() {
        when(bicycleCountService.getStationStream(anyInt()))
                .thenReturn(Flux.just("station-data"));

        webTestClient.get()
                .uri("/api/stations/101/stream")
                .accept(MediaType.TEXT_EVENT_STREAM)
                .exchange()
                .expectStatus().isOk()
                .expectBody(String.class).consumeWith(response -> {
                    String body = response.getResponseBody();
                    assert body != null && body.contains("station-data");
                });
    }

    @Test
    void testStreamDataWithKeepAlive() {
        var snapshot = new BicycleCountRepository
                .LiveSnapshot(
                        42,
                LocalDateTime.of(
                        2025,
                        8,
                        6,
                        12,
                        0
                )
        );
        when(bicycleCountService.getTotalUsageAcrossAllStations()).thenReturn(snapshot);

        LiveCountsController controller = new LiveCountsController(
                objectMapper,
                bicycleCountService
        );
        
        StepVerifier.create(
                controller.streamData()
                        .take(Duration.ofSeconds(20))
        )
        .expectNextMatches(
                event -> event.data() != null
        )
        .expectNextMatches(
                event ->
                        event.comment() != null &&
                                event.comment()
                                        .equals("ping"))
        .thenCancel()
        .verify();
    }
}
