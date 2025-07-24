package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.ReportDTO;
import dream.team.tfwcycleinsights.dto.ReportSummary;
import dream.team.tfwcycleinsights.repository.ReportRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReportService {
    private final ReportRepository reportRepository;

    public ReportService(ReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    public List<ReportDTO> generateReport(ReportSummary summary) {
        boolean cam = Boolean.TRUE.equals(summary.getIncludeCameras());
        boolean sen = Boolean.TRUE.equals(summary.getIncludeSensors());
        return reportRepository.queryReport(summary.getStationIds(),
                summary.getStart(), summary.getEnd(),
                cam, sen);
    }
}
