package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.StationDetailsDTO;
import dream.team.tfwcycleinsights.object.Station;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;

@Repository
@RequiredArgsConstructor
public class StationRepository {

    private final JdbcTemplate jdbc;

    public List<Station> getAllStations() {
        String sql =
                "SELECT id, name, local_authority_id, capacity FROM station";
        return jdbc.query(sql, (rs, rowNum) -> {
            Station s = new Station();
            int stationId = rs.getInt("id");
            s.setId(stationId);
            s.setName(rs.getString("name"));
            s.setLocalAuthorityId(rs.getInt("local_authority_id"));
            s.setCapacity(rs.getInt("capacity"));

            List<Integer> cameras = jdbc.query(
                    "SELECT camera_id FROM station_cameras WHERE station_id = ?",
                    (rs2, rowNum2) -> rs2.getInt("camera_id"),
                    stationId);
            s.setCameraIds(new ArrayList<>(cameras));
            return s;
        });
    }

    public Station getStationById(int id) {
        String sql =
                "SELECT id, name, local_authority_id, capacity FROM station WHERE id = ?";
        Station station = jdbc.queryForObject(sql, (rs, rowNum) -> {
            Station s = new Station();
            s.setId(rs.getInt("id"));
            s.setName(rs.getString("name"));
            s.setLocalAuthorityId(rs.getInt("local_authority_id"));
            s.setCapacity(rs.getInt("capacity"));
            return s;
        }, id);

        List<Integer> cams = jdbc.query(
                "SELECT camera_id FROM station_cameras WHERE station_id = ?",
                (rs2, rn2) -> rs2.getInt("camera_id"),
                id
        );
        assert station != null;
        station.setCameraIds(new ArrayList<>(cams));

        return station;
    }

    /**
     * @param id, (only) get all station data based on stationid
     */
    public void getAllStationsById(int id) {
        String sql = "select * from station where id = ?";
        jdbc.queryForObject(sql, (rs, rowNum) -> new Station(
                rs.getInt("id"),
                rs.getString("name"),
                rs.getInt("local_authority_id"),
                rs.getInt("capacity")
        ), id);
    }

    public void addStation(Station station) {
        String sql =
                "INSERT INTO station (name, local_authority_id, capacity) " +
                        "VALUES (?, ?, ?)";
        jdbc.update(sql, station.getName(), station.getLocalAuthorityId(),
                station.getCapacity());
    }

    public void updateStation(Station station) {
        String sql = "UPDATE station SET name = ?, local_authority_id = ?, "
                + "capacity = ? " + "WHERE id = ?";
        jdbc.update(sql, station.getName(), station.getLocalAuthorityId(),
                station.getCapacity(), station.getId());
    }

    public void removeStation(int id) {
        jdbc.update("DELETE FROM station_cameras WHERE station_id = ?", id);
        jdbc.update("DELETE FROM station WHERE id = ?", id);
    }

    public List<StationDetailsDTO> findAllStationDetails() {
        String sql = """
                SELECT
                  s.id AS Station_id,
                  s.name AS station_name,
                  loc.name AS local_authority_name,
                  COUNT (DISTINCT camera_id) AS camera_count,
                  COUNT (DISTINCT sensor_id) AS sensor_count,
                  CASE WHEN COUNT(DISTINCT sc.camera_id) > 0
                  THEN TRUE ELSE FALSE END AS has_cameras,
                  CASE WHEN COUNT(DISTINCT ss.sensor_id) > 0
                THEN TRUE ELSE FALSE END AS has_sensors
                  FROM station s
                JOIN local_authority loc ON s.local_authority_id = loc.id
                LEFT JOIN station_cameras sc ON s.id = sc.station_id
                LEFT JOIN station_sensors ss ON s.id = ss.station_id
                GROUP BY s.id, s.name
                ORDER BY s.name ASC
                """;
        return jdbc.query(sql, (rs, rowNum) -> new StationDetailsDTO(
                rs.getLong("station_id"),
                rs.getString("station_name"),
                rs.getString("local_authority_name"),
                rs.getInt("camera_count"),
                rs.getInt("sensor_count"),
                rs.getBoolean("has_cameras"),
                rs.getBoolean("has_sensors")
        ));
    }

    public Integer getStationIdByCameraId(int cameraId) {
        String sql = "SELECT station_id FROM station_cameras WHERE camera_id = ?";
        return jdbc.query(sql,
                ps -> ps.setInt(1, cameraId),
                rs -> rs.next() ? rs.getInt("station_id") : null
        );
    }
}
