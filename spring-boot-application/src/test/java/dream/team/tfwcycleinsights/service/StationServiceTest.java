package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.dto.StationDetailsDTO;
import dream.team.tfwcycleinsights.dto.StationOccupancyDTO;
import dream.team.tfwcycleinsights.object.Sensor;
import dream.team.tfwcycleinsights.object.Station;
import dream.team.tfwcycleinsights.repository.SensorRepository;
import dream.team.tfwcycleinsights.repository.StationOccupancyRepository;
import dream.team.tfwcycleinsights.repository.StationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class StationServiceTest {

    @Mock
    private SensorRepository sensorRepository;

    @Mock
    private StationOccupancyRepository stationOccupancyRepository;

    @Mock
    private StationRepository stationRepository;

    private StationService stationService;

    @BeforeEach
    void setUp() {
        stationService = new StationService(stationRepository, sensorRepository,
                stationOccupancyRepository);
    }

    @Test
    void getSensorsShouldGoThroughSensorRepository() {
        List<Sensor> sensorList = List.of(new Sensor(1L, 2L, "Sensor1"));
        when(sensorRepository.findByStationId(1L)).thenReturn(sensorList);

        List<Sensor> returnedSensorList = stationService.getSensors(1L);

        assertThat(returnedSensorList).isEqualTo(sensorList);
        verify(sensorRepository).findByStationId(1L);
    }

    @Test
    void computeOccupancyGoThroughStationRepositoryAndOccupancyRepository() {
        StationOccupancyDTO stationOccupancyDTO =
                new StationOccupancyDTO(10, 5, 5,
                        LocalDateTime.now(), List.of());
        when(stationOccupancyRepository.fetchOccupancy(1L)).thenReturn(
                stationOccupancyDTO);
        StationOccupancyDTO results = stationService.computeOccupancy(1L);

        assertThat(results).isEqualTo(stationOccupancyDTO);
        verify(stationRepository).getAllStationsById(1);
        verify(stationOccupancyRepository).fetchOccupancy(1L);

    }

    @Test
    void getAllStationDetailsUsingStationServicemethod() {
        // 1) Prepare a sample DTO that your SQL mapping would return:
        StationDetailsDTO dto = new StationDetailsDTO(
                1L,
                "Station A",
                "Cardiff",
                3,
                2,
                true,
                true
        );

        //return dto list
        when(stationRepository.findAllStationDetails())
                .thenReturn(List.of(dto));

        List<StationDetailsDTO> result = stationService.getAllStationDetails();

        //Ensure it returned dto content
        assertThat(result).containsExactly(dto);

        //Verify findAllStationDetails Method was invoked
        verify(stationRepository).findAllStationDetails();
    }

    @Test
    void addStationToRepository() {
        Station station = new Station();
        station.setName("Test Station");
        station.setLocalAuthorityId(1);
        station.setCapacity(10);

        stationService.addStation(station);
        verify(stationRepository).addStation(station);
    }

    @Test
    void updateStationToRepository() {
        Station station = new Station();
        station.setId(1);
        station.setName("Updated Station");
        station.setLocalAuthorityId(2);
        station.setCapacity(150);

        stationService.updateStation(station);
        verify(stationRepository).updateStation(station);
    }

    @Test
    void removeStationToRepository() {
        int stationId = 5;
        stationService.removeStation(stationId);
        verify(stationRepository).removeStation(stationId);
    }
}
