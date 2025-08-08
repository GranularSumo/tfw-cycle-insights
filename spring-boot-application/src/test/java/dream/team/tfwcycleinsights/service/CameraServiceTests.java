package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.object.Camera;
import dream.team.tfwcycleinsights.repository.CameraRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CameraServiceTests {

    @Mock
    private CameraRepository cameraRepository;

    @InjectMocks
    private CameraService cameraService;

    @Test
    void addCameraToRepository() {

        Camera camera = new Camera();
        camera.setStationId(1);
        camera.setPreferredModel(null);

        doNothing().when(cameraRepository).addCamera(camera);
        cameraService.addCamera(camera);
        verify(cameraRepository).addCamera(camera);
    }

    @Test
    void removeCameraToRepository() {

        int cameraId = 5;

        doNothing().when(cameraRepository).removeCamera(cameraId);
        cameraService.removeCamera(cameraId);
        verify(cameraRepository).removeCamera(cameraId);
    }

    @Test
    void getCamerasByStationIdToRepositoryResult() {

        int stationId = 2;
        List<Camera> expectedCameras = Arrays.asList(
                new Camera(1, "YOLOv8", 2),
                new Camera(2, null, 2)
        );
        when(cameraRepository.findCamerasByStationId(stationId)).thenReturn(
                expectedCameras);

        List<Camera> result = cameraService.getCamerasByStationId(stationId);
        assertEquals(expectedCameras, result);
        assertEquals(2, result.size());
        assertEquals(1, result.get(0).getId());
        assertEquals("YOLOv8", result.get(0).getPreferredModel());
        assertEquals(2, result.get(0).getStationId());

        verify(cameraRepository).findCamerasByStationId(stationId);
    }
}
