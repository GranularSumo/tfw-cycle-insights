package dream.team.tfwcycleinsights.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.LinkedHashMap;
import java.util.Map;

@Repository
@RequiredArgsConstructor
public class HistoricalDataRepository {

  private final JdbcTemplate jdbc;

  public Map<String, Integer> getMonthlyAveragesByStation(int stationId) {
    String[] months =
            {"Jan", "Feb", "Mar", "Apr", "May", "Jun",
              "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
    LinkedHashMap<String, Integer> monthlyAverages = new LinkedHashMap<>();
    for (int i = 0; i < 12; i++) {
      monthlyAverages.put(months[i], (int) (Math.random() * 101));
    }
    return monthlyAverages;
  }

}
