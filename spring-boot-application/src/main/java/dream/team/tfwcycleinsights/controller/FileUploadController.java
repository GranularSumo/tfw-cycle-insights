package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.BicycleCountDTO;
import dream.team.tfwcycleinsights.service.BicycleCountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
@RequiredArgsConstructor
public class FileUploadController {

    private final BicycleCountService bicycleCountService;

    @GetMapping("/upload")
    public String upload() {
        return "imageUpload";  // serves imageUpload.html
    }

    @PostMapping("/upload")
    @ResponseBody
    public ResponseEntity<BicycleCountDTO> receiveNewCount(
            @RequestBody BicycleCountDTO dto) {
        bicycleCountService.save(dto.count()); // Or save entire dto
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }
}

