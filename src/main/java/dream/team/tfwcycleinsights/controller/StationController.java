package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.entity.Station;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.servlet.ModelAndView;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;


@Controller
public class StationController {
    private final List<Station> stations = new ArrayList<>();

    //These are some manually hard-coded station names
    @PostConstruct
    public void init() {
        stations.add(new Station(1, "Cardiff Central", "Cardiff", 324));
        stations.add(new Station(2, "Aberystwyth", "Aberystwyth", 40));
        stations.add(new Station(3, "Wrexham", "Wrexham", 10));
        stations.add(new Station(4, "Merthyr tydfil", "Merthyr Tydfil", 15));
    }

    // 1) No `search` param → forwards the static searchFilter.html
    @GetMapping(value = "/stations", params = "!search")
    public ModelAndView serveUi() {
        return new ModelAndView("searchFilter");
    }

    // 2) With the `search` param → returns a list of matching stations, if there is any
    @GetMapping(value = "/stations", params = "search")
    @ResponseBody
    public List<Station> search(@RequestParam("search") String search) {
        if (search == null || search.isBlank()) {
            return List.of();
        }
        String term = search.trim().toLowerCase();
        return stations.stream()
                .filter(s -> s.getName().toLowerCase().contains(term))
                .collect(Collectors.toList());
    }
}