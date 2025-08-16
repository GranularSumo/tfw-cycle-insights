package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.object.Camera;
import dream.team.tfwcycleinsights.service.CameraService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CameraController.class)
class CameraControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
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
    void testUpdateCamera() throws Exception {
        doNothing().when(cameraService).updateCamera(any(Camera.class));

        mockMvc.perform(put("/api/cameras/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                              "name": "Test"
                            }
                            """))
                .andExpect(status().isOk());

        verify(cameraService).updateCamera(argThat(camera ->
                camera.getId() == 1 &&
                        "Test".equals(camera.getName())
        ));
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
                new Camera(1, "test1", 1, false, null, null, null),
                new Camera(2, "test2", 2, true, null, null, null)
        );
        when(cameraService.getCamerasByStationId(2)).thenReturn(cameras);

        mockMvc.perform(get("/api/stations/2/cameras"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].stationId").value(1))
                .andExpect(jsonPath("$[0].name").value("test1"))
                .andExpect(jsonPath("$[1].calibrated").value(true))
                .andExpect(jsonPath("$[1].name").value("test2"));

        verify(cameraService).getCamerasByStationId(2);
    }
}
