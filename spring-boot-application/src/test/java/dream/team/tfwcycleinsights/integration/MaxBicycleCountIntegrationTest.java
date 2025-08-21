package dream.team.tfwcycleinsights.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@Disabled("Disabled due to Spring context caching issues with H2/MySQL compatibility")
class MaxBicycleCountIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @Sql(statements = {
            "INSERT INTO local_authority (id, name) VALUES (1, 'Test Authority')",
            "INSERT INTO station (id, name, capacity, local_authority_id) " +
                    "VALUES (1, 'Test Station', 50, 1)",
            "INSERT INTO camera (id, name, conf, iou, imgsz, calibrated) " +
                    "VALUES (101, 'Test Camera', 0.80, 0.50, 640, true)",
            "INSERT INTO station_cameras (station_id, camera_id) " +
                    "VALUES (1, 101)",
            "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                    "VALUES (1, 101, '2025-01-15 08:00:00', 10)",
            "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                    "VALUES (2, 101, '2025-01-15 12:00:00', 25)",
            "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                    "VALUES (3, 101, '2025-01-15 18:00:00', 15)",
            "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                    "VALUES (4, 101, '2025-01-16 09:00:00', 30)",
            "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                    "VALUES (5, 101, '2025-01-16 14:00:00', 42)",
            "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                    "VALUES (6, 101, '2025-01-16 20:00:00', 18)",
            "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                    "VALUES (1, '2025-01-15 08:00:00', 10)",
            "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                    "VALUES (1, '2025-01-15 12:00:00', 25)",
            "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                    "VALUES (1, '2025-01-15 18:00:00', 15)",
            "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                    "VALUES (1, '2025-01-16 09:00:00', 30)",
            "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                    "VALUES (1, '2025-01-16 14:00:00', 42)",
            "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                    "VALUES (1, '2025-01-16 20:00:00', 18)"
    })
    void shouldReturnMaxBicycleCountsForStationWithDateRange()
            throws Exception {
        // Act & Assert
        String responseJson = mockMvc.perform(get("/api/stations/1/max-counts")
                        .param("start", "2025-01-15")
                        .param("end", "2025-01-16"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("application/json"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        // Parse response and verify structure
        @SuppressWarnings("unchecked")
        Map<String, Integer> response =
                objectMapper.readValue(responseJson, Map.class);

        // Verify max counts per day
        assertNotNull(response);
        assertEquals(2, response.size(), "Should return data for 2 days");
        assertEquals(25, response.get("2025-01-15"),
                "Max count for 2025-01-15 should be 25");
        assertEquals(42, response.get("2025-01-16"),
                "Max count for 2025-01-16 should be 42");

        // Verify chronological order (LinkedHashMap should preserve order)
        String[] dates = response.keySet().toArray(new String[0]);
        assertEquals("2025-01-15", dates[0]);
        assertEquals("2025-01-16", dates[1]);
    }

    @Test
    @Sql(statements = {
            "INSERT INTO local_authority (id, name) " +
                    "VALUES (2, 'Another Authority')",
            "INSERT INTO station (id, name, capacity, local_authority_id) " +
                    "VALUES (2, 'Empty Station', 30, 2)",
            "INSERT INTO camera (id, name, conf, iou, imgsz, calibrated) " +
                    "VALUES (102, 'Empty Camera', 0.75, 0.45, 640, true)",
            "INSERT INTO station_cameras (station_id, camera_id) " +
                    "VALUES (2, 102)"
    })
    void shouldReturnEmptyMapWhenNoDataExistsForStation() throws Exception {
        // Act & Assert
        String responseJson = mockMvc.perform(get("/api/stations/2/max-counts")
                        .param("start", "2025-01-01")
                        .param("end", "2025-01-31"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("application/json"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        @SuppressWarnings("unchecked")
        Map<String, Integer> response =
                objectMapper.readValue(responseJson, Map.class);

        assertNotNull(response);
        assertTrue(response.isEmpty(),
                "Should return empty map when no bicycle count data exists");
    }

    @Test
    @Sql(statements = {
            "INSERT INTO local_authority (id, name) VALUES (3, 'Multi Camera Authority')",
            "INSERT INTO station (id, name, capacity, local_authority_id) " +
                    "VALUES (3, 'Multi Camera Station', 100, 3)",
            "INSERT INTO camera (id, name, conf, iou, imgsz, calibrated) " +
                    "VALUES (103, 'Camera A', 0.80, 0.50, 640, true)",
            "INSERT INTO camera (id, name, conf, iou, imgsz, calibrated) " +
                    "VALUES (104, 'Camera B', 0.85, 0.55, 640, true)",
            "INSERT INTO station_cameras (station_id, camera_id) " +
                    "VALUES (3, 103)",
            "INSERT INTO station_cameras (station_id, camera_id) " +
                    "VALUES (3, 104)",
            "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                    "VALUES (10, 103, '2025-01-20 10:00:00', 20)",
            "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                    "VALUES (11, 103, '2025-01-20 14:00:00', 35)",
            "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                    "VALUES (12, 104, '2025-01-20 11:00:00', 15)",
            "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                    "VALUES (13, 104, '2025-01-20 15:00:00', 28)",
            "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                    "VALUES (3, '2025-01-20 10:00:00', 20)",
            "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                    "VALUES (3, '2025-01-20 11:00:00', 35)",
            "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                    "VALUES (3, '2025-01-20 14:00:00', 35)",
            "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                    "VALUES (3, '2025-01-20 15:00:00', 63)"
    })
    void shouldReturnMaxCountAcrossMultipleCamerasForSameDay()
            throws Exception {
        // Act & Assert
        String responseJson = mockMvc.perform(get("/api/stations/3/max-counts")
                        .param("start", "2025-01-20")
                        .param("end", "2025-01-20"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("application/json"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        @SuppressWarnings("unchecked")
        Map<String, Integer> response =
                objectMapper.readValue(responseJson, Map.class);

        assertNotNull(response);
        assertEquals(1, response.size(), "Should return data for 1 day");
        assertEquals(63, response.get("2025-01-20"),
                "Should return the maximum total station count across all cameras for the day (63)");
    }

    @Test
    void shouldReturnMaxCountsWithoutDateParametersUsingAllData()
            throws Exception {
        // Setup data across multiple dates
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) " +
                        "VALUES (4, 'All Data Authority')");
        jdbcTemplate.update(
                "INSERT INTO station (id, name, capacity, local_authority_id) " +
                        "VALUES (4, 'All Data Station', 60, 4)");
        jdbcTemplate.update(
                "INSERT INTO camera (id, name, conf, iou, imgsz, calibrated) " +
                        "VALUES (105, 'All Data Camera', 0.80, 0.50, 640, true)");
        jdbcTemplate.update(
                "INSERT INTO station_cameras (station_id, camera_id) " +
                        "VALUES (4, 105)");
        jdbcTemplate.update(
                "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                        "VALUES (20, 105, '2024-12-01 10:00:00', 12)");
        jdbcTemplate.update(
                "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                        "VALUES (21, 105, '2024-12-01 15:00:00', 22)");
        jdbcTemplate.update(
                "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                        "VALUES (22, 105, '2025-02-01 11:00:00', 33)");
        jdbcTemplate.update(
                "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                        "VALUES (23, 105, '2025-02-01 16:00:00', 55)");
        jdbcTemplate.update(
                "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                        "VALUES (4, '2024-12-01 10:00:00', 12)");
        jdbcTemplate.update(
                "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                        "VALUES (4, '2024-12-01 15:00:00', 22)");
        jdbcTemplate.update(
                "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                        "VALUES (4, '2025-02-01 11:00:00', 33)");
        jdbcTemplate.update(
                "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                        "VALUES (4, '2025-02-01 16:00:00', 55)");

        // Act & Assert - No date parameters should return all data
        String responseJson = mockMvc.perform(get("/api/stations/4/max-counts"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("application/json"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        @SuppressWarnings("unchecked")
        Map<String, Integer> response =
                objectMapper.readValue(responseJson, Map.class);

        assertNotNull(response);
        assertEquals(2, response.size(),
                "Should return data for 2 different days");
        assertEquals(22, response.get("2024-12-01"),
                "Max count for 2024-12-01 should be 22");
        assertEquals(55, response.get("2025-02-01"),
                "Max count for 2025-02-01 should be 55");
    }

    @Test
    void shouldValidateDateParameterFormat() throws Exception {
        // Setup minimal data for the test
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) " +
                        "VALUES (5, 'Date Test Authority')");
        jdbcTemplate.update(
                "INSERT INTO station (id, name, capacity, local_authority_id) " +
                        "VALUES (5, 'Date Test Station', 40, 5)");
        jdbcTemplate.update(
                "INSERT INTO camera (id, name, conf, iou, imgsz, calibrated) " +
                        "VALUES (106, 'Date Test Camera', 0.80, 0.50, 640, true)");
        jdbcTemplate.update(
                "INSERT INTO station_cameras (station_id, camera_id) " +
                        "VALUES (5, 106)");

        // Act & Assert - Invalid date format should return 400
        mockMvc.perform(get("/api/stations/5/max-counts")
                        .param("start", "invalid-date")
                        .param("end", "2025-01-31"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldHandleDateRangeEdgeCases() throws Exception {
        // Setup data
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) " +
                        "VALUES (6, 'Edge Case Authority')");
        jdbcTemplate.update(
                "INSERT INTO station (id, name, capacity, local_authority_id) " +
                        "VALUES (6, 'Edge Case Station', 45, 6)");
        jdbcTemplate.update(
                "INSERT INTO camera (id, name, conf, iou, imgsz, calibrated) " +
                        "VALUES (107, 'Edge Case Camera', 0.80, 0.50, 640, true)");
        jdbcTemplate.update(
                "INSERT INTO station_cameras (station_id, camera_id) " +
                        "VALUES (6, 107)");
        jdbcTemplate.update(
                "INSERT INTO bicycle_count_update (id, camera_id, timestamp, bike_count) " +
                        "VALUES (30, 107, '2025-01-15 12:00:00', 88)");
        jdbcTemplate.update(
                "INSERT INTO station_total_update (station_id, timestamp, total_count) " +
                        "VALUES (6, '2025-01-15 12:00:00', 88)");

        // Test same start and end date (single day)
        String responseJson = mockMvc.perform(get("/api/stations/6/max-counts")
                        .param("start", "2025-01-15")
                        .param("end", "2025-01-15"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        @SuppressWarnings("unchecked")
        Map<String, Integer> response =
                objectMapper.readValue(responseJson, Map.class);

        assertEquals(1, response.size(), "Should return data for single day");
        assertEquals(88, response.get("2025-01-15"),
                "Should return max count for the single day");
    }
}
