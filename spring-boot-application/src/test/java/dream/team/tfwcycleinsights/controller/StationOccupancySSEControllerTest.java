package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.reactive.AutoConfigureWebTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.reactive.server.WebTestClient;
import reactor.core.publisher.Sinks;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureWebTestClient
public class StationOccupancySSEControllerTest {

    @Autowired
    private WebTestClient webClient;

    private Sinks.Many<SensorEventDTO> sensorEventSink;
}
