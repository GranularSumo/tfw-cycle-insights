package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.object.Camera;
import dream.team.tfwcycleinsights.service.CameraService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CameraController.class)
class CameraControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CameraService cameraService;

    @Test
    void testAddCamera() throws Exception {
        doNothing().when(cameraService).addCamera(any(Camera.class));

        mockMvc.perform(post("/api/cameras")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""

                                {
                          "stationId": 1,
                          "preferredModel": null
                        }
                        """))
                .andExpect(status().isOk());

        verify(cameraService).addCamera(any(Camera.class));
    }

    @Test
    void testRemoveCamera() throws Exception {

        doNothing().when(cameraService).removeCamera(5);

        mockMvc.perform(delete("/api/cameras/5"))
                .andExpect(status().isOk());

        verify(cameraService).removeCamera(5);
    }

    @Test
    void testGetCamerasByStation() throws Exception {

        List<Camera> cameras = Arrays.asList(
                new Camera(1, "YOLOv8", 2),
                new Camera(2, null, 2)
        );
        when(cameraService.getCamerasByStationId(2)).thenReturn(cameras);

        mockMvc.perform(get("/api/stations/2/cameras"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].stationId").value(2))
                .andExpect(jsonPath("$[0].preferredModel").value("YOLOv8"))
                .andExpect(jsonPath("$[1].id").value(2))
                .andExpect(jsonPath("$[1].preferredModel").isEmpty());

        verify(cameraService).getCamerasByStationId(2);
    }

    @Test
    void addCamera_shouldCallServiceWithCorrectData() throws Exception {
        // Given
        doNothing().when(cameraService).addCamera(any(Camera.class));

        // When & Then
        mockMvc.perform(post("/api/cameras")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                          "stationId": 3,
                          "preferredModel": "Detectron2"
                        }
                        """))
                .andExpect(status().isOk());

        verify(cameraService).addCamera(any(Camera.class));
    }
}
