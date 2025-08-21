package dream.team.tfwcycleinsights.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import dream.team.tfwcycleinsights.object.BicycleCount;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.repository.BicycleCountRepository;
import dream.team.tfwcycleinsights.repository.StationRepository;
import dream.team.tfwcycleinsights.repository.StationTotalRepository;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

import java.sql.Timestamp;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BicycleCountServiceTests {

    @Mock
    StationRepository stationRepo;
    @Mock
    BicycleCountRepository countRepo;
    @Mock
    StationTotalRepository stationTotalRepo;
    @Mock
    ObjectMapper objectMapper;

    @InjectMocks
    BicycleCountService service;

    private static Station station(int id, int capacity) {
        Station s = new Station();
        s.setId(id);
        s.setCapacity(capacity);
        return s;
    }

    @Nested
    class SimpleCounters {

        @Test
        void saveAndFindAllAreConsistentAndImmutable() {
            service.save(10);
            service.save(20);
            List<Integer> all = service.findAll();
            assertThat(all).containsExactly(10, 20);
            // returned list is unmodifiable
            assertThatThrownBy(() -> all.add(30))
                    .isInstanceOf(UnsupportedOperationException.class);
        }

        @Test
        void totalUsageAcrossAllStationsDelegatesCorrectly() {
            BicycleCountRepository.LiveSnapshot snap =
                    new BicycleCountRepository.LiveSnapshot(42,
                            LocalDateTime.of(2025, 7, 1, 12, 0));
            when(countRepo.getSnapshotForAllStations()).thenReturn(snap);

            var result = service.getTotalUsageAcrossAllStations();

            assertThat(result).isSameAs(snap);
        }
    }

    @Nested
    class GetLiveUsage {

        @Test
        void noOverflowWhenCountBelowCapacity() {
            when(stationRepo.getStationById(1)).thenReturn(station(1, 100));
            when(countRepo.getSnapshotForStation(1))
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(50,
                            LocalDateTime.now()));

            var dto = service.getLiveUsage(1);

            assertThat(dto.overCapacity()).isFalse();
        }

        @Test
        void overflowDetectedCorrectly() {
            LocalDateTime now = LocalDateTime.now();
            when(stationRepo.getStationById(2)).thenReturn(station(2, 5));
            when(countRepo.getSnapshotForStation(2))
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(6, now))
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(7,
                            now.plusSeconds(5)))
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(4,
                            now.plusSeconds(10)))
                    .thenReturn(new BicycleCountRepository.LiveSnapshot(8,
                            now.plusSeconds(15)));

            // first call: over capacity
            var dto1 = service.getLiveUsage(2);
            assertThat(dto1.overCapacity()).isTrue();

            // second call: still over capacity
            var dto2 = service.getLiveUsage(2);
            assertThat(dto2.overCapacity()).isTrue();

            // third call: below capacity
            var dto3 = service.getLiveUsage(2);
            assertThat(dto3.overCapacity()).isFalse();

            // fourth call: over capacity again
            var dto4 = service.getLiveUsage(2);
            assertThat(dto4.overCapacity()).isTrue();
        }

        @Test
        void overflowDetectedEvenWhenLastUpdatedIsNull() {
            when(stationRepo.getStationById(3)).thenReturn(station(3, 1));
            when(countRepo.getSnapshotForStation(3))
                    .thenReturn(
                            new BicycleCountRepository.LiveSnapshot(5, null));

            var dto = service.getLiveUsage(3);

            assertThat(dto.overCapacity()).isTrue();
            assertThat(dto.lastUpdated()).isNull();
        }

        @Test
        void usageRateIsZeroWhenCapacityZero() {
            LocalDateTime now = LocalDateTime.now();
            when(stationRepo.getStationById(4)).thenReturn(station(4, 0));
            when(countRepo.getSnapshotForStation(4))
                    .thenReturn(
                            new BicycleCountRepository.LiveSnapshot(10, now));

            var dto = service.getLiveUsage(4);

            assertThat(dto.capacity()).isZero();
            assertThat(dto.usageRate()).isZero();
            assertThat(dto.overCapacity()).isTrue();
        }
    }

    @Nested
    class OverflowFrequency {

        @Test
        void delegatesToStationTotalRepository() {
            var expected = Map.of("2025-07-01", 3);
            when(stationRepo.getStationById(7)).thenReturn(station(7, 50));
            when(stationTotalRepo.getOverflowCounts(eq(7), eq(50), 
                    any(LocalDate.class), any(LocalDate.class)))
                    .thenReturn(expected);

            var result = service.overflowFrequency(
                    7, LocalDate.of(2025, 7, 1), LocalDate.of(2025, 7, 2)
            );
            assertThat(result).isSameAs(expected);
        }
    }

    @Nested
    class ProcessBicycleCount {

        private final ObjectMapper mapper = new ObjectMapper();

        @Test
        void firstPayloadEmitsFullCount() throws Exception {
            Timestamp ts = Timestamp.valueOf("2025-07-01 10:00:00");
            BicycleCount payload = new BicycleCount(5, ts, 1, 100, "SRC");

            when(countRepo.findLatestCountByCameraId(100)).thenReturn(null);
            when(stationRepo.getStationIdByCameraId(100)).thenReturn(1);
            when(stationRepo.getStationById(1)).thenReturn(station(1, 100));
            when(countRepo.getSnapshotForStation(1)).thenReturn(
                    new BicycleCountRepository.LiveSnapshot(5, ts.toLocalDateTime())
            );
            when(objectMapper.writeValueAsString(any())).thenReturn(
                    "{\"stationId\":1," +
                            "\"count\":5," +
                            "\"delta\":5,\"" +
                            "timestamp\":\"2025-07-01 10:00:00.0\"," +
                            "\"overflowRecorded\":false}"
            );

            Flux<String> flux = service.getStationStream(1);
            Map<String, Object> out = service.processBicycleCount(payload);

            assertThat(out)
                    .containsEntry("stationId", 1)
                    .containsEntry("count", 5)
                    .containsEntry("delta", 5)
                    .containsEntry("timestamp", ts)
                    .containsEntry("overflowRecorded", false);

            verify(countRepo).insertCount(100, 5, ts.toString());
            verify(stationTotalRepo).insertOrUpdateStationTotal(1, 5, ts.toString());

            // block for emitted JSON
            String json = flux.next().block(Duration.ofSeconds(1));
            @SuppressWarnings("unchecked")
            Map<String, Object> emitted = mapper.readValue(json, Map.class);
            assertThat(emitted)
                    .containsEntry("stationId", 1)
                    .containsEntry("count", 5)
                    .containsEntry("delta", 5);
        }

        @Test
        void subsequentPayloadEmitsDifference() throws Exception {
            Timestamp ts = Timestamp.valueOf("2025-07-01 11:00:00");
            BicycleCount payload = new BicycleCount(8, ts, 2, 200, "SRC");

            when(countRepo.findLatestCountByCameraId(200)).thenReturn(3);
            when(stationRepo.getStationIdByCameraId(200)).thenReturn(2);
            when(stationRepo.getStationById(2)).thenReturn(station(2, 100));
            when(countRepo.getSnapshotForStation(2)).thenReturn(
                    new BicycleCountRepository.LiveSnapshot(8, ts.toLocalDateTime())
            );
            when(objectMapper.writeValueAsString(any())).thenReturn(
                    "{\"stationId\":2," +
                            "\"count\":8," +
                            "\"delta\":5," +
                            "\"timestamp\":\"2025-07-01 11:00:00.0\"," +
                            "\"overflowRecorded\":false}"
            );

            Flux<String> flux = service.getStationStream(2);
            Map<String, Object> out = service.processBicycleCount(payload);

            assertThat(out.get("count")).isEqualTo(8);
            assertThat(out.get("delta")).isEqualTo(5);
            verify(countRepo).insertCount(200, 8, ts.toString());
            verify(stationTotalRepo).insertOrUpdateStationTotal(2, 8, ts.toString());

            String json = flux.next().block(Duration.ofSeconds(1));
            @SuppressWarnings("unchecked")
            Map<String, Object> emitted = mapper.readValue(json, Map.class);
            assertThat(emitted)
                    .containsEntry("stationId", 2)
                    .containsEntry("count", 8)
                    .containsEntry("delta", 5);
        }
    }

    @Nested
    class StationStream {

        @Test
        void multipleSubscribersShareTheSameSink() {
            Sinks.Many<String> sink1 = service.stationSinks.computeIfAbsent(
                    42, k -> Sinks.many().multicast().onBackpressureBuffer()
            );
            Flux<String> f1 = service.getStationStream(42);
            Flux<String> f2 = service.getStationStream(42);

            assertThat(f1).isSameAs(f2);
            // verify it pushes through the sink
            sink1.tryEmitNext("hello");
            assertThat(f1.next().block(Duration.ofSeconds(1))).isEqualTo(
                    "hello");
        }
    }
}
