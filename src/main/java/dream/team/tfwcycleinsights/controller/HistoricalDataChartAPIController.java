package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.DTO.HistoricalDataDTO;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
public class HistoricalDataChartAPIController {

    @GetMapping("/HistoricalDataView")
    public HistoricalDataDTO getHelloMessage() {
        List<Integer> years = List.of(2020, 2021, 2022, 2023, 2024);

        Map<Integer, List<Integer>> allData = new HashMap<>();
        allData.put(2020, List.of(10, 23, 54, 12, 45, 3, 84, 5, 6, 29, 3, 65));
        allData.put(2021, List.of(15, 73, 13, 53, 4, 2, 63, 5, 2, 34, 6, 23));
        allData.put(2022,
                List.of(25, 28, 82, 27, 52, 13, 4, 48, 37, 68, 1, 23));
        allData.put(2023, List.of(3, 14, 17, 85, 31, 34, 15, 3, 39, 38, 1, 13));
        allData.put(2024,
                List.of(42, 48, 72, 27, 47, 47, 83, 38, 27, 28, 38, 28));

        return new HistoricalDataDTO(years, allData);
    }
}
