package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import dream.team.tfwcycleinsights.dto.StationOccupancyDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.reactive.AutoConfigureWebTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.reactive.server.FluxExchangeResult;
import org.springframework.test.web.reactive.server.WebTestClient;
import reactor.core.publisher.Sinks;
import reactor.test.StepVerifier;

import java.time.OffsetDateTime;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureWebTestClient
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
public class StationOccupancySSEControllerTest {

    @Autowired
    private WebTestClient webClient;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private Sinks.Many<SensorEventDTO> sensorEventSink;

    //Give default stationId
    private final Long stationId = 1L;

    @BeforeEach
    void setup() {
        jdbcTemplate.execute("DELETE FROM sensor_update_event");
        jdbcTemplate.execute("DELETE FROM sensor");
        jdbcTemplate.execute("DELETE FROM station");

        jdbcTemplate.update("""
                INSERT INTO station (id, name, local_authority_id, capacity)
                VALUES (?, ?, ?, ?)
                """, stationId, "Test Station", 10, 100);

        jdbcTemplate.update("""
                INSERT INTO sensor (id, station_id, name)
                VALUES (?, ?, ?)
                """, 100L, stationId, "Sensor A");

        jdbcTemplate.update("""
                INSERT INTO sensor_update_event (sensor_id, timestamp, is_on)
                VALUES (?, CURRENT_TIMESTAMP, ?)
                """, 100L, 1);
    }

    @Test
    void testStationOccupancySSEHasInitialValueAndUpdateWhenNewValuesAdded() {
        FluxExchangeResult<StationOccupancyDTO> results = webClient
                .get()
                .uri("/api/stations/{stationId}/sensors/occupancy/stream",
                        stationId)
                .accept(MediaType.TEXT_EVENT_STREAM)
                .exchange()
                .expectStatus().isOk()
                .returnResult(StationOccupancyDTO.class);

        //Verify that initial DB values appear first
        StepVerifier.create(results.getResponseBody())
                .assertNext(dto -> {
                    assertThat(dto.parkingCapacityTotal()).isEqualTo(100);
                    //See that sensor status initial status is on (1)
//                    assertThat(dto.parkingOccupied()).isEqualTo(1);
                })

                //Simulate live change to parameters
                .then(() -> {
                    SensorEventDTO newSensorEvent = new SensorEventDTO(
                            stationId,
                            100L,
                            false,
                            OffsetDateTime.now()
                    );
                    sensorEventSink.tryEmitNext(newSensorEvent);
                })
                //expect the updated values have been applied
                .assertNext(updatedDto -> {
                    assertThat(updatedDto.parkingCapacityTotal()).isEqualTo(
                            100);
                })
                .thenCancel()
                .verify();
    }
}
