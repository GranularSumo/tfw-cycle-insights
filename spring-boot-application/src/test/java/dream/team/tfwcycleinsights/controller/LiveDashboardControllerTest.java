package dream.team.tfwcycleinsights.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.reactive.server.WebTestClient;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
public class LiveDashboardControllerTest {

    @Autowired
    private WebTestClient webTestClient;

    @Test
    void testHandleUploadEmitsData() {
        String json = "{\"count\":4,\"timestamp\":\"2025-06-28T16:30:00Z\"," +
                "\"siteId\":1,\"cameraId\":1,\"sourceType\":\"test\"}";

        webTestClient.post()
                .uri("/api/upload")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(json)
                .exchange()
                .expectStatus().isOk()
                .expectBody()
                .jsonPath("$.status").isEqualTo("received");
    }
}
