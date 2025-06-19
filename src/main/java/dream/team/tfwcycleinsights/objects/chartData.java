package dream.team.tfwcycleinsights.objects;

import lombok.Data;

@Data
public class chartData {
    private String date;
    private String stationName;
    private int occupancy;

    public chartData(String date, String stationName, int occupancy) {
        this.date = date;
        this.stationName = stationName;
        this.occupancy = occupancy;
    }
}
