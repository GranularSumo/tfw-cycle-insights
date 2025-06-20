package dream.team.tfwcycleinsights.services;

import dream.team.tfwcycleinsights.objects.ChartData;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
public class AnalyticsService {

    /*Generating mock data creates a list to add instances of chartData to
    which captures the last week of occupancy data. This is for the purpose of prototyping
    and can be another unit of time in future*/

    public List<ChartData> generateMockData(String stationName) {
        List<ChartData> data = new ArrayList<>();
        LocalDate start = LocalDate.now().minusDays(6);

        //Adds a week's length of days, random int to 100 and given station name to the list
        for (int i = 0; i < 7; i++) {
            String date = start.plusDays(i).toString();
            int occupancy = new Random().nextInt(100);
            data.add(new ChartData(date, stationName, occupancy));
        }

        return data;
    }
}

