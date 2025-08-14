package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.object.Camera;
import dream.team.tfwcycleinsights.service.CameraService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin
public class CameraController {

    @Autowired
    private CameraService cameraService;

    @PostMapping("/cameras")
    public ResponseEntity<Void> addCamera(@RequestBody Camera camera) {
        cameraService.addCamera(camera);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/cameras/{id}")
    public ResponseEntity<Void> updateCameraName(@PathVariable int id,
                                                 @RequestBody Camera camera) {
        camera.setId(id);
        cameraService.updateCamera(camera);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/cameras/{id}")
    public ResponseEntity<Void> deleteCamera(@PathVariable int id) {
        cameraService.removeCamera(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/stations/{stationId}/cameras")
    public ResponseEntity<List<Camera>> getCamerasByStation(
            @PathVariable int stationId) {

        List<Camera> cameras = cameraService.getCamerasByStationId(stationId);
        return ResponseEntity.ok(cameras);
    }
}
