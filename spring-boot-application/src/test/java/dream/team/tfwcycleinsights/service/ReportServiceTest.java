package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.ReportDTO;
import dream.team.tfwcycleinsights.dto.ReportSummary;
import dream.team.tfwcycleinsights.repository.ReportRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class ReportServiceTest {

    @Mock
    private ReportRepository reportRepository;

    @InjectMocks
    private ReportService reportService;

    private ReportSummary summary;

    private LocalDateTime startTime, endTime;

    @BeforeEach
    void setUp() {
        startTime = LocalDateTime.of(2025, 7, 1, 0, 0);
        endTime = LocalDateTime.of(2025, 7, 2, 0, 0);

        //Populate ReportSummary
        summary = new ReportSummary();
        summary.setStationIds(List.of(10L, 20L));
        summary.setStart(startTime);
        summary.setEnd(endTime);
    }

    @Test
    void testThatIfOnlyCameraWasPassedByReactCameraTrueSensorFalse() {
        summary.setIncludeCameras(true);
        summary.setIncludeSensors(false);

        //Return empty list so 'generateReport' can be invoked without throwing errors
        when(reportRepository.queryReport(any(), any(), any(), anyBoolean(),
                anyBoolean()))
                .thenReturn(List.of());

        reportService.generateReport(summary);

        //Verity that repository calls the correct parameters
        verify(reportRepository).queryReport(
                eq(summary.getStationIds()), // station IDs list
                eq(startTime),                   // start date
                eq(endTime),                     // end date
                eq(true),                    // cameras
                eq(false)                    // sensors
        );
    }

    @Test
    void testThatIfOnlySensorWasPassedByReactCameraFalseSensorTrue() {
        summary.setIncludeCameras(false);
        summary.setIncludeSensors(true);

        when(reportRepository.queryReport(any(), any(), any(), anyBoolean(),
                anyBoolean()))
                .thenReturn(List.of());

        reportService.generateReport(summary);

        verify(reportRepository).queryReport(
                eq(summary.getStationIds()),
                eq(startTime),
                eq(endTime),
                eq(false),
                eq(true)
        );
    }

    void testCameraAndSensorWasPassedByReactCameraTrueSensorTrue() {
        summary.setIncludeCameras(true);
        summary.setIncludeSensors(true);

        //create a dummy reportDTO to be returned
        ReportDTO dummyDto = new ReportDTO(
                1L, "DummyStation", null, null, null, null, LocalDateTime.now()
        );

        when(reportRepository.queryReport(any(), any(), any(), anyBoolean(),
                anyBoolean()))
                .thenReturn(List.of(dummyDto));

        var result = reportService.generateReport(summary);

        assertThat(result).containsExactly(dummyDto);
        verify(reportRepository).queryReport(
                eq(summary.getStationIds()),
                eq(startTime),
                eq(endTime),
                eq(true),
                eq(true)
        );
    }

    @Test
    void testThatBothCameraAndSensorReturnNullWhenNotParsed() {
        summary.setIncludeCameras(null);
        summary.setIncludeSensors(null);

        when(reportRepository.queryReport(any(), any(), any(), anyBoolean(),
                anyBoolean()))
                .thenReturn(List.of());

        reportService.generateReport(summary);

        verify(reportRepository).queryReport(
                eq(summary.getStationIds()),
                eq(startTime),
                eq(endTime),
                eq(false),
                eq(false)
        );
    }
}
