package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.service.StationsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;


@RestController @RequiredArgsConstructor @RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class StationController {
    private final StationsService stationsService;

    //These are some manually hard-coded station names
//    @PostConstruct
//    public void init() {
//        stations.add(new Station(1, "Cardiff Central", 1, 324));
//        stations.add(new Station(2, "Aberystwyth", 2, 40));
//        stations.add(new Station(3, "Wrexham", 3, 10));
//        stations.add(new Station(4, "Merthyr tydfil", 1, 15));
//    }
//
//    // 1) No `search` param → forwards the static searchFilter.html
//    @GetMapping(value = "/stations", params = "!search")
//    public ModelAndView serveUi() {
//        return new ModelAndView("searchFilter");
//    }
//
//    // 2) With the `search` param it returns a list of matching stations
//    @GetMapping(value = "/stations", params = "search")
//    @ResponseBody
//    public List<Station> search(@RequestParam("search") String search) {
//        if (search == null || search.isBlank()) {
//            return List.of();
//        }
//        String term = search.trim().toLowerCase();
//        return stations.stream()
//                .filter(s -> s.getName().toLowerCase().contains(term))
//                .collect(Collectors.toList());
//    }

    @GetMapping("/stations")
    public List<Station> getStations() {
        return stationsService.getAllStations();
    }

}
