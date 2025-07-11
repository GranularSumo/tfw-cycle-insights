package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.object.BicycleCount;
import dream.team.tfwcycleinsights.repository.BicycleCountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BicycleCountService {
    private final BicycleCountRepository bicycleCountRepository;

    public BicycleCount getLatestCountForStation(int stationId) {
        return bicycleCountRepository.getLatestCountForStation(stationId);
    }

    private final List<Integer> counts = new ArrayList<>();

    public void save(int count) {
        counts.add(count);
    }

    public List<Integer> findAll() {
        return Collections.unmodifiableList(counts);
    }

}
