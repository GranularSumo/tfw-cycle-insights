package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.StationUsageDTO;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.repository.BicycleCountRepository;
import dream.team.tfwcycleinsights.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BicycleCountService {
    private final BicycleCountRepository bicycleCountRepository;
    private final StationRepository stationRepo;
    private final List<Integer> counts = new ArrayList<>();

    public void save(int count) {
        counts.add(count);
    }

    public List<Integer> findAll() {
        return Collections.unmodifiableList(counts);
    }

    public BicycleCountRepository.LiveSnapshot getTotalUsageAcrossAllStations() {
        return bicycleCountRepository.getSnapshotForAllStations();
    }

    public StationUsageDTO getLiveUsage(int stationId) {
        Station station = stationRepo.getStationById(stationId);
        BicycleCountRepository.LiveSnapshot snap =
                bicycleCountRepository.getSnapshotForStation(stationId);
        int capacity = station.getCapacity();
        int count = snap.total();
        double rate = capacity == 0 ? 0 : (double) count / capacity;

        return new StationUsageDTO(
                stationId,
                capacity,
                count,
                rate,
                count > capacity,
                snap.lastUpdated()
        );
    }
}
