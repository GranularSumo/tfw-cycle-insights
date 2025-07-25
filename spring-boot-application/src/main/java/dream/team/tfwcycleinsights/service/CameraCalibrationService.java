package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.CalibrationDataDTO;
import dream.team.tfwcycleinsights.dto.ImageAndReferenceValueDTO;
import dream.team.tfwcycleinsights.dto.ThresholdErrorEntryDTO;
import dream.team.tfwcycleinsights.dto.ThresholdTestResultDTO;
import dream.team.tfwcycleinsights.object.BestCalibrationResultDTO;
import jakarta.validation.constraints.NotNull;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@Slf4j
public class CameraCalibrationService {

   private final WebClient webClient;

    @Value("${fastapi.calibration.url}")
    private String fastApiCalibrationUrl;

    public CameraCalibrationService() {
        this.webClient = WebClient.builder().build();
    }

    public BestCalibrationResultDTO calibrateCamera(@NotNull CalibrationDataDTO calibrationData) {
        Map<String, List<Double>> errorMap = new HashMap<>();

        for (int i = 0; i < calibrationData.getImages().size(); i++) {
            ImageAndReferenceValueDTO imageReferencePair = new ImageAndReferenceValueDTO(
                    calibrationData.getImages().get(i),
                    calibrationData.getReferenceValues().get(i)
            );
            List<ThresholdErrorEntryDTO> errorResults = sendImageForCalibration(imageReferencePair, i);
            for (ThresholdErrorEntryDTO entry : errorResults) {
                String key = entry.getConf() + ":" + entry.getIou();
                errorMap.computeIfAbsent(key, k -> new ArrayList<>()).add(entry.getError());
            }
        }

        String bestCombo = null;
        double bestMean = Double.MAX_VALUE;
        double bestStdDev = Double.MAX_VALUE;

        for (Map.Entry<String, List<Double>> entry : errorMap.entrySet()) {
            List<Double> errors = entry.getValue();
            if (errors.isEmpty()) continue;

            double mean = errors.stream().mapToDouble(Double::doubleValue).average().orElse(Double.MAX_VALUE);
            double variance = errors.stream().mapToDouble(e -> Math.pow(e - mean, 2)).average().orElse(Double.MAX_VALUE);
            double stdDev = Math.sqrt(variance);

            if (mean < bestMean || (mean == bestMean && stdDev < bestStdDev)) {
                bestMean = mean;
                bestStdDev = stdDev;
                bestCombo = entry.getKey();
            }
        }

        if (bestCombo != null) {
            String[] parts = bestCombo.split(":");
            double bestConf = Double.parseDouble(parts[0]);
            double bestIou = Double.parseDouble(parts[1]);

            log.info("Best threshold combination: conf={}, iou={} (Mean Error: {}, StdDev: {})",
                    bestConf, bestIou, bestMean, bestStdDev);

            return new BestCalibrationResultDTO(bestConf, bestIou, bestMean, bestStdDev);
        } else {
            log.warn("No valid configuration found during calibration");
            return null;
        }
    }

    public List<ThresholdErrorEntryDTO> sendImageForCalibration(
            ImageAndReferenceValueDTO dto,
            int imageIndex) {
        try {
            MultipartBodyBuilder builder = new MultipartBodyBuilder();
            builder.part("image", dto.getFile().getResource())
                    .filename(Objects.requireNonNull(dto.getFile().getOriginalFilename()))
                    .contentType(dto.getFile().getContentType() != null ?
                            MediaType.parseMediaType(dto.getFile().getContentType()) :
                            MediaType.APPLICATION_OCTET_STREAM);
            builder.part("referenceValue", String.valueOf(dto.getReferenceValue()));

            MultiValueMap<String, HttpEntity<?>> multipartData = builder.build();

            ResponseEntity<ThresholdTestResultDTO> response = webClient.post()
                    .uri(fastApiCalibrationUrl)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .bodyValue(multipartData)
                    .retrieve()
                    .toEntity(ThresholdTestResultDTO.class)
                    .block();

            if (response != null && response.getBody() != null) {
                return response.getBody().getErrorDistances();
            } else {
                throw new RuntimeException("No response received from the calibration service for image: " + imageIndex);
            }
        } catch (WebClientResponseException e) {
            log.error("HTTP error calling calibration service for image {}: {} - {}",
                    imageIndex, e.getStatusCode(), e.getResponseBodyAsString());
            throw new RuntimeException("Calibration service error for image " + imageIndex, e);
        }
    }
}
