package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.service.HistoricalDataService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class HistoricalDataController {

  private final HistoricalDataService historicalDataService;

  @GetMapping("/stations/{id}/historical-data")
  public Map<String, Integer> getMonthlyAverages(@PathVariable int id) {
    return historicalDataService.getMonthlyAveragesByStation(id);
  }
}
