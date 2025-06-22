package dream.team.tfwcycleinsights.DTO;

import java.util.List;
import java.util.Map;

public class HistoricalDataDTO {


    private List<Integer> years;
    //Create List to store Years
    private Map<Integer, List<Integer>> allData;
    //Create Mapping for years to months data

    //Constructor
    public HistoricalDataDTO(List<Integer> years,
                             Map<Integer, List<Integer>> allData) {
        this.years = years;
        this.allData = allData;
    }

    //Getters
    public List<Integer> getYears() {
        return years;
    }

    public Map<Integer, List<Integer>> getData() {
        return allData;
    }


    //Setters
    public void setYears(List<Integer> years) {
        this.years = years;
    }


    public void setallData(Map<Integer, List<Integer>> allData) {
        this.allData = allData;
    }
}
