package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.StationUsageDTO;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.repository.BicycleCountRepository;
import dream.team.tfwcycleinsights.repository.StationRepository;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class BicycleCountServiceTests {
    @Mock
    StationRepository stationRepo;
    @Mock
    BicycleCountRepository countRepo;

    @InjectMocks
    BicycleCountService service;

    private static Station station(int id, int cap) {
        Station s = new Station();
        s.setId(id);
        s.setCapacity(cap);
        return s;
    }

    @Nested
    class GetLiveUsage {

        @Test
        void overCapacity() {
            when(stationRepo.getStationById(1)).thenReturn(station(1, 5));
            when(countRepo.getSnapshotForStation(1))
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(8,
                            LocalDateTime.now()));

            StationUsageDTO dto = service.getLiveUsage(1);

            assertThat(dto.overCapacity()).isTrue();
            assertThat(dto.usageRate()).isEqualTo(8 / 5.0);
        }

        @Test
        void nullLastUpdated() {
            when(stationRepo.getStationById(3)).thenReturn(station(3, 10));
            when(countRepo.getSnapshotForStation(3))
                    .thenReturn(
                            new BicycleCountRepository.LiveSnapshot(4, null));

            StationUsageDTO dto = service.getLiveUsage(3);

            assertThat(dto.lastUpdated()).isNull();
        }
    }
}
