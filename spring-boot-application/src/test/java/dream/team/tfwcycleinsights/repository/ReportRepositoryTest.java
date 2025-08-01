package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.ReportDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@JdbcTest
@Import(ReportRepository.class)
public class ReportRepositoryTest {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private ReportRepository reportRepository;

    private LocalDateTime startTime;
    //value that would be in the database
    private LocalDateTime timestampTime;
    private LocalDateTime endTime;

    @BeforeEach
    void setUpDatabase() {
        // Initialize time boundaries
        startTime = LocalDateTime.of(2025, 7, 1, 0, 0, 0);
        timestampTime = LocalDateTime.of(2025, 7, 2, 12, 0, 0);
        endTime = LocalDateTime.of(2025, 7, 3, 23, 59, 59);

        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) VALUES (?, ?)", 1,
                "Auth1");
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) VALUES (?, ?)", 2,
                "Auth2");

        jdbcTemplate.update(
                "INSERT INTO station (id, name, capacity, local_authority_id) VALUES (?, ?, ?, ?)",
                1, "Station One", 100, 1);
        jdbcTemplate.update(
                "INSERT INTO station (id, name, capacity, local_authority_id) VALUES (?, ?, ?, ?)",
                2, "Station Two", 50, 2);

        jdbcTemplate.update(
                "INSERT INTO camera (id, name, conf, iou, imgsz, calibrated) VALUES (?, ?, ?, ?, ?, ?)",
                101, "test", 0.1, 0.2, 46, true);
        jdbcTemplate.update(
                "INSERT INTO station_cameras (station_id, camera_id) VALUES (?, ?)",
                1, 101);

        jdbcTemplate.update(
                "INSERT INTO sensor (id, station_id, name) VALUES (?, ?, ?)",
                201, 2, "Sen-1");
        jdbcTemplate.update(
                "INSERT INTO station_sensors (station_id, sensor_id) VALUES (?, ?)",
                2, 201);

        //Insert timestampTime values into the sensor and camera counts
        Timestamp midTs = Timestamp.valueOf(timestampTime);
        jdbcTemplate.update(
                "INSERT INTO bicycle_count_update (camera_id, timestamp, bike_count) VALUES (?, ?, ?)",
                101, midTs, 5);
        jdbcTemplate.update(
                "INSERT INTO sensor_update_event (id, timestamp, is_on, sensor_id) VALUES (?, ?, ?, ?)",
                201, midTs, true, 201);
    }

    @Test
    void whenNoMetricIsSelectedReturnEmptyList() {
        List<ReportDTO> rows =
                reportRepository.queryReport(List.of(1L, 2L), startTime,
                        endTime, false,
                        false);
        assertThat(rows).isEmpty();
    }

    @Test
    void whenMetricCameraOnlySelectedReturnCameraRows() {
        List<ReportDTO> rows =
                reportRepository.queryReport(null, startTime, endTime, true,
                        false);
        assertThat(rows).hasSize(1);
        ReportDTO dto = rows.get(0);
        assertThat(dto.stationId()).isEqualTo(1L);
        assertThat(dto.stationName()).isEqualTo("Station One");
        assertThat(dto.cameraId()).isEqualTo(101L);
        assertThat(dto.bikeCount()).isEqualTo(5);
        assertThat(dto.sensorId()).isNull();
        assertThat(dto.isOn()).isNull();
        assertThat(dto.ts()).isEqualTo(timestampTime);
    }

    @Test
    void whenMetricSensorOnlySelectedReturnSenorRows() {
        List<ReportDTO> rows =
                reportRepository.queryReport(null, startTime, endTime, false,
                        true);
        assertThat(rows).hasSize(1);
        ReportDTO dto = rows.get(0);
        assertThat(dto.stationId()).isEqualTo(2L);
        assertThat(dto.stationName()).isEqualTo("Station Two");
        assertThat(dto.cameraId()).isNull();
        assertThat(dto.bikeCount()).isNull();
        assertThat(dto.sensorId()).isEqualTo(201L);
        assertThat(dto.isOn()).isTrue();
        assertThat(dto.ts()).isEqualTo(timestampTime);
    }

    @Test
    void whenBothMetricsAreSelectedReturnCombinedRows() {
        List<ReportDTO> rows =
                reportRepository.queryReport(null, startTime, endTime, true,
                        true);
        assertThat(rows).hasSize(2);
        // Should be ordered by stationId then ts
        assertThat(rows.get(0).stationId()).isEqualTo(1L);
        assertThat(rows.get(1).stationId()).isEqualTo(2L);
    }

    @Test
    void whenFilterByStationIdThenApplyFilter() {
        List<ReportDTO> rows =
                reportRepository.queryReport(List.of(2L), startTime, endTime,
                        true,
                        true);
        // Only sensor row for station 2 should return (camera for 1 filtered out)
        assertThat(rows).hasSize(1);
        assertThat(rows.get(0).stationId()).isEqualTo(2L);
    }
}
