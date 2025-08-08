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
import static org.assertj.core.api.AssertionsForClassTypes.assertThatThrownBy;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class StationServiceTests {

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

    @Test
    void getAllStationsFromRepository() {
        Station station1 = new Station();
        station1.setId(1);
        station1.setName("Cardiff");
        station1.setCapacity(50);
        station1.setLocalAuthorityId(1);

        Station station2 = new Station();
        station2.setId(2);
        station2.setName("Newport");
        station2.setCapacity(25);
        station2.setLocalAuthorityId(2);

        List<Station> expectedStations = List.of(station1, station2);
        when(stationRepository.getAllStations()).thenReturn(expectedStations);
        List<Station> actualStations = stationService.getAllStations();

        assertThat(actualStations).isEqualTo(expectedStations);
        verify(stationRepository).getAllStations();
    }

    @Test
    void getAllStationsWhenGivenEmptyList() {
        when(stationRepository.getAllStations()).thenReturn(List.of());
        List<Station> actualStations = stationService.getAllStations();

        assertThat(actualStations).isEmpty();
        verify(stationRepository).getAllStations();
    }

    @Test
    void getSensorsWhenRepositoryThrowsException() {
        when(sensorRepository.findByStationId(1L))
                .thenThrow(new RuntimeException("Database connection failed"));

        assertThatThrownBy(() -> stationService.getSensors(1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Database connection failed");

        verify(sensorRepository).findByStationId(1L);
    }

    @Test
    void computeOccupancyWhenRepositoryThrowsException() {
        when(stationOccupancyRepository.fetchOccupancy(1L))
                .thenThrow(new RuntimeException("Computation failed"));

        assertThatThrownBy(() -> stationService.computeOccupancy(1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Computation failed");

        verify(stationRepository).getAllStationsById(1);
        verify(stationOccupancyRepository).fetchOccupancy(1L);
    }

    @Test
    void addStationWhenRepositoryThrowsException() {
        Station station = new Station();
        station.setName("Test Station");
        doThrow(new RuntimeException("Insert failed"))
                .when(stationRepository).addStation(station);

        assertThatThrownBy(() -> stationService.addStation(station))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Insert failed");

        verify(stationRepository).addStation(station);
    }

    @Test
    void updateStationWhenRepositoryThrowsException() {
        Station station = new Station();
        station.setId(1);
        station.setName("Updated Station");
        doThrow(new RuntimeException("Update failed"))
                .when(stationRepository).updateStation(station);

        // Act & Assert
        assertThatThrownBy(() -> stationService.updateStation(station))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Update failed");

        verify(stationRepository).updateStation(station);
    }

    @Test
    void removeStationWhenRepositoryThrowsException() {
        int stationId = 1;
        doThrow(new RuntimeException("Delete failed"))
                .when(stationRepository).removeStation(stationId);

        assertThatThrownBy(() -> stationService.removeStation(stationId))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Delete failed");

        verify(stationRepository).removeStation(stationId);
    }

    @Test
    void getAllStationDetailsWhenRepositoryThrowsException() {
        when(stationRepository.findAllStationDetails())
                .thenThrow(new RuntimeException("Query failed"));

        assertThatThrownBy(() -> stationService.getAllStationDetails())
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Query failed");

        verify(stationRepository).findAllStationDetails();
    }

    @Test
    void getAllStationDetailsWhenGivenEmptyList() {
        when(stationRepository.findAllStationDetails()).thenReturn(List.of());
        List<StationDetailsDTO> result = stationService.getAllStationDetails();

        assertThat(result).isEmpty();
        verify(stationRepository).findAllStationDetails();
    }

    @Test
    void getSensorsWithNegativeStationId() {
        List<Sensor> emptySensorList = List.of();
        when(sensorRepository.findByStationId(-1L)).thenReturn(emptySensorList);

        List<Sensor> result = stationService.getSensors(-1L);

        assertThat(result).isEmpty();
        verify(sensorRepository).findByStationId(-1L);
    }

    @Test
    void computeOccupancyWithNegativeStationId() {
        StationOccupancyDTO occupancyDTO = new StationOccupancyDTO(
                0, 0, 0, LocalDateTime.now(), List.of()
        );
        when(stationOccupancyRepository.fetchOccupancy(-1L)).thenReturn(occupancyDTO);
        StationOccupancyDTO result = stationService.computeOccupancy(-1L);

        assertThat(result).isEqualTo(occupancyDTO);
        verify(stationRepository).getAllStationsById(-1);
        verify(stationOccupancyRepository).fetchOccupancy(-1L);
    }
}
