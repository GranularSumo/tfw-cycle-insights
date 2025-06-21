package dream.team.tfwcycleinsights.services;

import dream.team.tfwcycleinsights.objects.ChartData;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
public class AnalyticsService {


    public List<ChartData> generateMockData(String stationName) {
        List<ChartData> data = new ArrayList<>();
        LocalDate start = LocalDate.now().minusDays(6);

        for (int i = 0; i < 7; i++) {
            String date = start.plusDays(i).toString();
            int occupancy = new Random().nextInt(100);
            data.add(new ChartData(date, stationName, occupancy));
        }

        return data;
    }

    public List<ChartData> generateMockDataMultiple(List<String> stationNames) {
        List<ChartData> dataMultiple = new ArrayList<>();
        for (String name : stationNames) {
            dataMultiple.addAll(generateMockData(name));
        }

        return dataMultiple;
    }
}

