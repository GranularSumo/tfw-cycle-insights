package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.StationDetailsDTO;
import dream.team.tfwcycleinsights.dto.StationOccupancyDTO;
import dream.team.tfwcycleinsights.object.Sensor;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.service.SensorEventService;
import dream.team.tfwcycleinsights.service.StationService;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@WebMvcTest(StationController.class)
public class StationControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private StationService stationService;

    @MockitoBean
    private SensorEventService sensorEventService;

    @Test
    void addStationReturnsOk() throws Exception {
        doNothing().when(stationService).addStation(any(Station.class));

        mockMvc.perform(MockMvcRequestBuilders.post("/api/stations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                {
                  "name": "Test station",
                  "localAuthorityId": 1,
                  "capacity": 10
                }
                """))
                .andExpect(status().isOk());

        verify(stationService).addStation(any(Station.class));
    }

    @Test
    void updateStationReturnsOk() throws Exception {
        doNothing().when(stationService).updateStation(any(Station.class));

        mockMvc.perform(MockMvcRequestBuilders.put("/api/stations/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
            {
              "name": "Test station",
              "localAuthorityId": 1,
              "capacity": 10
            }
            """))
                .andExpect(status().isOk());

        verify(stationService).updateStation(argThat(station ->
                station.getId() == 1 &&
                        station.getName().equals("Test station") &&
                        station.getLocalAuthorityId() == 1 &&
                        station.getCapacity() == 10));
    }

    @Test
    void deleteStationReturnsOk() throws Exception {
        doNothing().when(stationService).removeStation(1);

        mockMvc.perform(delete("/api/stations/1"))
                .andExpect(status().isOk());

        verify(stationService).removeStation(1);
    }

    @Test
    void testGetAllStations() throws Exception {
        Station station1 = new Station();
        station1.setId(1);
        station1.setName("test");
        station1.setCapacity(40);

        Station station2 = new Station();
        station2.setId(2);
        station2.setName("test2");
        station2.setCapacity(45);

        when(stationService.getAllStations())
                .thenReturn(Arrays.asList(station1, station2));

        mockMvc.perform(get("/api/stations")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name").value("test"))
                .andExpect(jsonPath("$[1].capacity").value(45));
    }

    @Test
    void testGetListOfSensors() throws Exception {
        List<Sensor> sensors = List.of(new Sensor(1L, 1L, "Sensor1"));
        given(stationService.getSensors(1L)).willReturn(sensors);

        mockMvc.perform(get("/api/stations/1/sensors")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(1));
    }

    @Test
    void testReturnOccupancyAtStation() throws Exception {
        var occupancy = new StationOccupancyDTO(10, 5, 5, LocalDateTime.now(), List.of());
        given(stationService.computeOccupancy(1L)).willReturn(occupancy);

        mockMvc.perform(get("/api/stations/1/sensors/occupancy"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.parkingCapacityTotal").value(10));
    }

    @Test
    void testGetSensorsFromUnknownStationReturnEmptyList() throws Exception {
        given(stationService.getSensors(999L)).willReturn(List.of());
        mockMvc.perform(get("/api/stations/999/sensors")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void testGetListOfContentForStationOverViewTableView() throws Exception {
        StationDetailsDTO dto1 = new StationDetailsDTO(
                1L, "Station A", "Authority1", 2, 1, true, true
        );
        StationDetailsDTO dto2 = new StationDetailsDTO(
                2L, "Station B", "Authority2", 0, 0, false, false
        );
        List<StationDetailsDTO> dto = List.of(dto1, dto2);

        when(stationService.getAllStationDetails()).thenReturn(dto);

        mockMvc.perform(get("/api/details")) // Fixed: added /api prefix
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(2))
                // Verify first dto
                .andExpect(jsonPath("$[0].stationId").value(1))
                .andExpect(jsonPath("$[0].stationName").value("Station A"))
                .andExpect(jsonPath("$[0].localAuthorityName").value("Authority1"))
                .andExpect(jsonPath("$[0].cameraCount").value(2))
                .andExpect(jsonPath("$[0].sensorCount").value(1))
                .andExpect(jsonPath("$[0].hasCameras").value(true))
                .andExpect(jsonPath("$[0].hasSensors").value(true))
                // Verify second dto
                .andExpect(jsonPath("$[1].stationId").value(2))
                .andExpect(jsonPath("$[1].stationName").value("Station B"))
                .andExpect(jsonPath("$[1].localAuthorityName").value("Authority2"))
                .andExpect(jsonPath("$[1].cameraCount").value(0))
                .andExpect(jsonPath("$[1].sensorCount").value(0))
                .andExpect(jsonPath("$[1].hasCameras").value(false))
                .andExpect(jsonPath("$[1].hasSensors").value(false));
    }

    @Test
    void addStationWithNoData() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.post("/api/stations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                //fills with defaults
                .andExpect(status().isOk());
    }

    @Test
    void updateStationWithInvalidIdFormat() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.put("/api/stations/invalid")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
            {
              "name": "Test station",
              "localAuthorityId": 1,
              "capacity": 10
            }
            """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deleteStationWithInvalidIdFormat() throws Exception {
        mockMvc.perform(delete("/api/stations/invalid"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getSensorsWithInvalidIdFormat() throws Exception {
        mockMvc.perform(get("/api/stations/invalid/sensors"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getOccupancyWithInvalidIdFormat() throws Exception {
        mockMvc.perform(get("/api/stations/invalid/sensors/occupancy"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getAllStationsWithEmptyList() throws Exception {
        when(stationService.getAllStations()).thenReturn(List.of());

        mockMvc.perform(get("/api/stations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void getStationDetailsWithEmptyList() throws Exception {
        when(stationService.getAllStationDetails()).thenReturn(List.of());

        mockMvc.perform(get("/api/details"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void addStationWithValidData() throws Exception {
        doNothing().when(stationService).addStation(any(Station.class));

        mockMvc.perform(MockMvcRequestBuilders.post("/api/stations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                {
                  "name": "Test Station",
                  "localAuthorityId": 5,
                  "capacity": 150
                }
                """))
                .andExpect(status().isOk());

        verify(stationService).addStation(argThat(station ->
                station.getName().equals("Test Station") &&
                        station.getLocalAuthorityId() == 5 &&
                        station.getCapacity() == 150));
    }

    @Test
    void updateStationWithValidData() throws Exception {
        doNothing().when(stationService).updateStation(any(Station.class));

        mockMvc.perform(MockMvcRequestBuilders.put("/api/stations/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
            {
              "name": "Updated test",
              "localAuthorityId": 3,
              "capacity": 200
            }
            """))
                .andExpect(status().isOk());

        verify(stationService).updateStation(argThat(station ->
                station.getId() == 10 &&
                        station.getName().equals("Updated test") &&
                        station.getLocalAuthorityId() == 3 &&
                        station.getCapacity() == 200));
    }
}
