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
    private final Long sensorId = 2L;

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
                """, sensorId, stationId, "Sensor A");

        jdbcTemplate.update("""
                INSERT INTO sensor_update_event (sensor_id, timestamp, is_on)
                VALUES (?, CURRENT_TIMESTAMP, ?)
                """, sensorId, 1);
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
                    assertThat(dto.parkingOccupied()).isEqualTo(100);
                    assertThat(dto.parkingFreeSpace()).isEqualTo(0);
                })

                .then(() -> {
                    // update is_on station for sensorId to off
                    jdbcTemplate.update("""
                            INSERT INTO sensor_update_event (sensor_id, timestamp, is_on)
                            VALUES (?, CURRENT_TIMESTAMP, ?)
                            """, sensorId, 0);

                    //Simulate live change to parameters
                    SensorEventDTO newSensorEvent = new SensorEventDTO(
                            stationId,
                            100L,
                            false,
                            OffsetDateTime.now()
                    );
                    sensorEventSink.tryEmitNext(newSensorEvent);
                })

                //expect the updated values have been applied
                .assertNext(updatedDto ->

                {
                    assertThat(updatedDto.parkingCapacityTotal()).isEqualTo(
                            100);
                    assertThat(updatedDto.parkingOccupied()).isEqualTo(
                            99);
                    assertThat(updatedDto.parkingFreeSpace()).isEqualTo(
                            1);
                })
                .thenCancel()
                .verify();
    }
}
