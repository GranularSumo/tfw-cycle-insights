package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.Station;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.ArrayList;

import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
public class StationRepositoryTests {

    @Mock
    private JdbcTemplate jdbcTemplate;

    @InjectMocks
    private StationRepository stationRepository;

    @Test
    void testAddStation() {
        Station test = new Station(1, "test", 1,
                10, new ArrayList<>());

        stationRepository.addStation(test);
        verify(jdbcTemplate).update(
                "INSERT INTO station (name, local_authority_id, capacity) VALUES (?, ?, ?)",
                "test", 1, 10
        );
    }

    @Test
    void testUpdateStation() {
        Station updatedStation = new Station(1, "test", 1, 10,
                new ArrayList<>());

        stationRepository.updateStation(updatedStation);

        verify(jdbcTemplate).update(
                "UPDATE station SET name = ?, local_authority_id = ?, capacity = ? WHERE id = ?",
                "test", 1, 10, 1
        );
    }

    @Test
    void testDeleteStation() {
        int stationId = 5;

        stationRepository.removeStation(stationId);
        verify(jdbcTemplate).update("DELETE FROM station_cameras WHERE station_id = ?", stationId);
        verify(jdbcTemplate).update("DELETE FROM station WHERE id = ?", stationId);
    }
}
