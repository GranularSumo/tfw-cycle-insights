package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.Station;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class StationRepository {

    private final JdbcTemplate jdbc;

    public List<Station> getAllStations() {
        String sql = "select * from station";

        return jdbc.query(sql, (rs, rowNum) -> new Station(
                rs.getInt("id"),
                rs.getString("name"),
                rs.getInt("local_authority_id"),
                rs.getInt("capacity")
        ));
    }

    public void getStationById(int id) {
        String sql = "select * from station where id = ?";
        jdbc.queryForObject(sql, (rs, rowNum) -> new Station(
                rs.getInt("id"),
                rs.getString("name"),
                rs.getInt("local_authority_id"),
                rs.getInt("capacity")
        ), id);
    }
}
