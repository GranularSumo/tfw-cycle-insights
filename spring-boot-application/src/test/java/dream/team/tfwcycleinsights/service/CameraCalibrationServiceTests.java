package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.BestCalibrationResultDTO;
import dream.team.tfwcycleinsights.dto.CalibrationDataDTO;
import dream.team.tfwcycleinsights.repository.CameraCalibrationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class CameraCalibrationServiceTests {


    @Mock private WebClient webClient;
    @Mock private CameraCalibrationRepository cameraCalibrationRepository;

    @Mock private WebClient.RequestBodyUriSpec requestBodyUriSpec;
    @Mock private WebClient.RequestBodySpec requestBodySpec;
    @Mock @SuppressWarnings("rawtypes")
    private WebClient.RequestHeadersSpec requestHeadersSpec;
    @Mock private WebClient.ResponseSpec responseSpec;

    @InjectMocks private CameraCalibrationService cameraCalibrationService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(
            cameraCalibrationService,
            "fastApiCalibrationUrl",
            "http://fake-service/calibrate"
        );

        when(webClient.post()).thenReturn(requestBodyUriSpec);
        when(requestBodyUriSpec.uri(anyString())).thenReturn(requestBodySpec);
        when(requestBodySpec.contentType(MediaType.MULTIPART_FORM_DATA))
            .thenReturn(requestBodySpec);
        when(requestBodySpec.bodyValue(any()))
            .thenReturn(requestHeadersSpec);
        when(requestHeadersSpec.retrieve())
            .thenReturn(responseSpec);
    }

    @Test
    void calibrateCameraSuccessSavesAndReturnsResult() {
        MockMultipartFile img1 = new MockMultipartFile(
            "images", "a.jpg", MediaType.IMAGE_JPEG_VALUE, new byte[]{1}
        );
        MockMultipartFile img2 = new MockMultipartFile(
            "images", "b.jpg", MediaType.IMAGE_JPEG_VALUE, new byte[]{2}
        );

        List<MultipartFile> images = List.<MultipartFile>of(img1, img2);
        List<Integer> refs = List.of(100, 200);

        CalibrationDataDTO dto = new CalibrationDataDTO(
                images,
                refs,
                7,
                "unit-test"
        );

        BestCalibrationResultDTO expected = new BestCalibrationResultDTO(
            0.1f,
                0.2f,
                640,
                0.3f,
                0.4f,
                2,
                1,
                0.5f,
                1
        );
        ResponseEntity<BestCalibrationResultDTO> respEntity = ResponseEntity.ok(expected);
        when(responseSpec.toEntity(BestCalibrationResultDTO.class))
            .thenReturn(Mono.just(respEntity));

        BestCalibrationResultDTO actual = cameraCalibrationService.calibrateCamera(dto);

        assertEquals(expected, actual);
        verify(cameraCalibrationRepository).saveCameraCalibration(
                expected,
                7,
                "This camera over-reported by 1 bike. " +
                        "Results from this camera may be inconsistent."
        );
    }

    @Test
    void calibrateCameraEmptyResponseThrows() {
        when(responseSpec.toEntity(BestCalibrationResultDTO.class))
            .thenReturn(Mono.empty());

        List<MultipartFile> images = Collections.<MultipartFile>emptyList();
        List<Integer> refs = Collections.<Integer>emptyList();
        CalibrationDataDTO dto = new CalibrationDataDTO(images, refs, 1, "");

        RuntimeException ex = assertThrows(
            RuntimeException.class,
            () -> cameraCalibrationService.calibrateCamera(dto)
        );
        assertEquals("Empty response from calibration service", ex.getMessage());
        verifyNoInteractions(cameraCalibrationRepository);
    }

    @Test
    void calibrateCameraHttpErrorThrows() {
        WebClientResponseException wcre = WebClientResponseException.create(
            500, "Server Error", null, null, null
        );
        when(requestHeadersSpec.retrieve()).thenThrow(wcre);

        List<MultipartFile> images = Collections.<MultipartFile>emptyList();
        List<Integer> refs = Collections.<Integer>emptyList();
        CalibrationDataDTO dto = new CalibrationDataDTO(images, refs, 2, "");

        RuntimeException ex = assertThrows(
            RuntimeException.class,
            () -> cameraCalibrationService.calibrateCamera(dto)
        );
        assertTrue(ex.getMessage().contains("Calibration service error"));
        assertSame(wcre, ex.getCause());
        verifyNoInteractions(cameraCalibrationRepository);
    }
}
