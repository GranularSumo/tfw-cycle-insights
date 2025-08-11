package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.dto.BestCalibrationResultDTO;
import dream.team.tfwcycleinsights.dto.CalibrationDataDTO;
import dream.team.tfwcycleinsights.service.CameraCalibrationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CameraCalibrationController.class)
public class CameraCalibrationControllerTests {

  @Autowired
  private MockMvc mockMvc;

  @MockitoBean
  private CameraCalibrationService cameraCalibrationService;

  @Test
  void uploadCalibrationImagesReturnsBestCalibrationResultDTO() throws Exception {
    BestCalibrationResultDTO fakeResult = new BestCalibrationResultDTO(
            0.75f,
            0.82f,
            1024,
            1.23f,
            0.45f,
            10,
            4,
            0.40f,
            6
    );
    when(cameraCalibrationService.calibrateCamera(any(CalibrationDataDTO.class)))
            .thenReturn(fakeResult);

        MockMultipartFile img1 = new MockMultipartFile(
            "images", "img1.jpg", MediaType.IMAGE_JPEG_VALUE, new byte[]{1, 2, 3}
        );

        MockMultipartFile img2 = new MockMultipartFile(
            "images", "img2.jpg", MediaType.IMAGE_JPEG_VALUE, new byte[]{4, 5, 6}
        );

        mockMvc.perform(multipart("/api/calibrate")
                .file(img1)
                .file(img2)
                .param("cameraId", "1")
                .param("checkerboardSquareSize", "25.0")
                .param("gridRows", "6")
                .param("gridCols", "9")
                .contentType(MediaType.MULTIPART_FORM_DATA)
            )
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$.threshold").value(0.75))
            .andExpect(jsonPath("$.iou").value(0.82))
            .andExpect(jsonPath("$.imgsz").value(1024))
            .andExpect(jsonPath("$.meanError").value(1.23))
            .andExpect(jsonPath("$.stdError").value(0.45))
            .andExpect(jsonPath("$.totalImages").value(10))
            .andExpect(jsonPath("$.exactMatches").value(4))
            .andExpect(jsonPath("$.countAccuracy").value(0.40))
            .andExpect(jsonPath("$.difference").value(6));
    }

}
