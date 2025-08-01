package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.StationUsageDTO;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.repository.BicycleCountRepository;
import dream.team.tfwcycleinsights.repository.OverflowRepository;
import dream.team.tfwcycleinsights.repository.StationRepository;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.sql.Timestamp;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BicycleCountServiceTests {

    @Mock
    StationRepository stationRepo;
    @Mock
    BicycleCountRepository countRepo;
    @Mock
    OverflowRepository overflowRepo;

    @InjectMocks
    BicycleCountService service;

    private static Station station(int id, int capacity) {
        Station s = new Station();
        s.setId(id);
        s.setCapacity(capacity);
        return s;
    }

    @Nested
    class GetLiveUsage {

        @Test
        void firstTimeOverCapacitySavesOverflow() {
            LocalDateTime ts = LocalDateTime.now();
            when(stationRepo.getStationById(1)).thenReturn(station(1, 5));
            when(countRepo.getSnapshotForStation(1))
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(8, ts));

            // when
            StationUsageDTO dto = service.getLiveUsage(1);

            //then
            assertThat(dto.overCapacity()).isTrue();
            assertThat(dto.usageRate()).isEqualTo(8 / 5.0);

            verify(overflowRepo).save(1, 8, Timestamp.valueOf(ts));
        }

        @Test
        void repeatedOverCapacityNoDuplicateSave() {
            LocalDateTime ts = LocalDateTime.now();

            when(stationRepo.getStationById(2)).thenReturn(station(2, 5));
            when(countRepo.getSnapshotForStation(2))
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(7,
                            ts))   // 1st call
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(9,
                            ts.plusSeconds(5))); // 2nd call

            // first call – should save
            service.getLiveUsage(2);
            // second call – still over, but state unchanged, therefore no save
            service.getLiveUsage(2);

            // verifies saving only once
            verify(overflowRepo, times(1))
                    .save(eq(2), anyInt(), any(Timestamp.class));
        }

        @Test
        void dropsBelowThenAboveTriggersNewSave() {
            LocalDateTime t1 = LocalDateTime.now();
            LocalDateTime t2 = t1.plusSeconds(10);
            when(stationRepo.getStationById(3)).thenReturn(station(3, 5));
            when(countRepo.getSnapshotForStation(3))
                    // is over so saves
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(6, t1))
                    // is below so no save
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(4, t2))
                    // is over again so saves again
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(7,
                            t2.plusSeconds(5)));

            InOrder io = inOrder(overflowRepo);

            service.getLiveUsage(3); // save expected
            service.getLiveUsage(3); // no save
            service.getLiveUsage(3); // save expected

            io.verify(overflowRepo, times(2))
                    .save(eq(3), anyInt(), any(Timestamp.class));
        }

        @Test
        void lastUpdatedNullDoesNotSaveButOverFlagTrue() {
            when(stationRepo.getStationById(4)).thenReturn(station(4, 1));
            when(countRepo.getSnapshotForStation(4))
                    .thenReturn(
                            new BicycleCountRepository.LiveSnapshot(3, null));

            StationUsageDTO dto = service.getLiveUsage(4);

            assertThat(dto.overCapacity()).isTrue();
            assertThat(dto.lastUpdated()).isNull();
            verifyNoInteractions(overflowRepo);
        }
    }
}
