package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.object.Camera;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.repository.CameraRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CameraService {

    @Autowired
    private CameraRepository cameraRepository;
    public void addCamera(Camera camera) {
        cameraRepository.addCamera(camera);
    }

    public void updateCamera(Camera camera) {
        cameraRepository.updateCamera(camera);
    }

    public void removeCamera(int cameraId) {
        cameraRepository.removeCamera(cameraId);
    }

    public List<Camera> getCamerasByStationId(int stationId) {
        return cameraRepository.findCamerasByStationId(stationId);
    }
}
