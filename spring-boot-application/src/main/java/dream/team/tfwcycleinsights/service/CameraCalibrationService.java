package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.BestCalibrationResultDTO;
import dream.team.tfwcycleinsights.dto.CalibrationDataDTO;
import dream.team.tfwcycleinsights.repository.CameraCalibrationRepository;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpEntity;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.Objects;

@Service
@Slf4j
@RequiredArgsConstructor
public class CameraCalibrationService {

    private final WebClient webClient;

    @Value("${fastapi.calibration.url}")
    private String fastApiCalibrationUrl;

    private final CameraCalibrationRepository cameraCalibrationRepository;

    public BestCalibrationResultDTO calibrateCamera(@NotNull CalibrationDataDTO calibrationData) {
        try {
            MultipartBodyBuilder builder = new MultipartBodyBuilder();

            for (int i = 0; i < calibrationData.getImages().size(); i++) {
                Resource fileRes = calibrationData.getImages().get(i).getResource();
                String filename = calibrationData.getImages().get(i).getOriginalFilename();
                MediaType contentType = calibrationData.getImages().get(i).getContentType() != null
                        ? MediaType.parseMediaType(calibrationData.getImages().get(i).getContentType())
                        : MediaType.APPLICATION_OCTET_STREAM;

                builder
                        .part("images", fileRes)
                        .filename(Objects.requireNonNull(filename))
                        .contentType(contentType);
            }

            for (Integer ref : calibrationData.getReferenceValues()) {
                builder.part("reference_values", ref.toString());
            }

            MultiValueMap<String, HttpEntity<?>> multipartData = builder.build();

            ResponseEntity<BestCalibrationResultDTO> resp = webClient.post()
                    .uri(fastApiCalibrationUrl)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .bodyValue(multipartData)
                    .retrieve()
                    .toEntity(BestCalibrationResultDTO.class)
                    .block();

            if (resp != null && resp.getBody() != null) {
                BestCalibrationResultDTO result = resp.getBody();
                log.info(
                        "Calibrated → " +
                                "threshold={} " +
                                "iou={}, " +
                                "imgsz={}, " +
                                "(meanErr={}, stdErr={}), " +
                                "totalImages={}, " +
                                "exactMatches={}, " +
                                "countAccuracy={}, " +
                                "difference={}",
                        result.getThreshold(),
                        result.getIou(),
                        result.getImgsz(),
                        result.getMeanError(),
                        result.getStdError(),
                        result.getTotalImages(),
                        result.getExactMatches(),
                        result.getCountAccuracy(),
                        result.getDifference()
                );
                saveCalibrationData(result, calibrationData.getCameraId());
                return result;
            } else {
                throw new RuntimeException("Empty response from calibration service");
            }

        } catch (WebClientResponseException e) {
            log.error("Calibration service HTTP error: {} - {}",
                    e.getStatusCode(), e.getResponseBodyAsString());
            throw new RuntimeException("Calibration service error", e);
        }
    }

    public void saveCalibrationData(@NotNull BestCalibrationResultDTO calibrationData, int cameraId) {
        String calibrationMessage = generateCalibrationMessage(calibrationData);
        cameraCalibrationRepository.saveCameraCalibration(calibrationData, cameraId, calibrationMessage);
    }

    private String generateCalibrationMessage(@NotNull BestCalibrationResultDTO result) {
        int exactMatches = result.getExactMatches();
        int totalImages = result.getTotalImages();
        int difference = result.getDifference();
        int diffAbs = Math.abs(difference);
        if (exactMatches != totalImages) {
            if (difference < 0) {
                return String.format("This camera under-reported by %d bike%s. " +
                                "Results from this camera may be inconsistent.",
                    diffAbs, diffAbs != 1 ? "s" : "");
            } else if (difference > 0) {
                return String.format("This camera over-reported by %d bike%s. " +
                                "Results from this camera may be inconsistent.",
                    diffAbs, diffAbs != 1 ? "s" : "");
            } else {
                return "Counts are fluctuating between images. " +
                        "Results from this camera may be inconsistent.";
            }
        }
        
        return null;
    }
}
