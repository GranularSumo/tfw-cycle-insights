package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.SensorStatusDTO;
import dream.team.tfwcycleinsights.dto.StationOccupancyDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class StationOccupancyRepository {
    private final JdbcTemplate jdbcTemplate;

    public StationOccupancyDTO fetchOccupancy(long stationId) {
        var agg = fetchTotalOccupancy(stationId);
        var statuses = fetchSensorStatus(stationId);
        int Occupied = agg.totalCapacity() - agg.totalFreeBays();
        return new StationOccupancyDTO(
                agg.totalCapacity(), agg.totalFreeBays(), Occupied,
                agg.lastUpdate,
                statuses
        );
    }

    private record TotalOccupancy(int totalCapacity, int totalFreeBays,
                                  LocalDateTime lastUpdate) {
    }

    /**
     * @param stationId, the ID of the station for where to fetch occupancy data
     * @return, a TotalOccupancy Object
     */
    private TotalOccupancy fetchTotalOccupancy(long stationId) {
        var sql = """
                SELECT
                s.capacity AS total_capacity,
                SUM(CASE WHEN se.is_On = 0 THEN 1 ELSE 0 END) AS total_free_parking,
                MAX(se.timestamp) AS last_update
                FROM station s
                JOIN sensor sn ON sn.station_id = s.id
                LEFT JOIN (
                    SELECT sensor_id, is_on, timestamp
                    FROM sensor_update_event
                    WHERE (sensor_id, timestamp) IN (
                        SELECT sensor_id, MAX(timestamp)
                        FROM sensor_update_event
                        GROUP BY sensor_id
                     )
                ) se ON sn.id = se.sensor_id
                WHERE s.id = ?
                """;
        return jdbcTemplate.queryForObject(sql,
                (rs, rowNum) -> new TotalOccupancy(
                        rs.getInt("total_capacity"),
                        rs.getInt("total_free_parking"),
                        Optional.ofNullable(rs.getTimestamp("last_update"))
                                .map(Timestamp::toLocalDateTime)
                                .orElse(null)
                ), stationId);
    }

    /**
     * @param stationId, the Id of station from which sensor statuses are fetched
     * @return a list of SensorStatus object containing sensorId, name, is_on(on/off) and timestamp
     */
    private List<SensorStatusDTO> fetchSensorStatus(long stationId) {
        var sql = """
                SELECT
                    sn.id AS sensor_id,
                    sn.name AS name,
                    se.is_On AS is_on,
                    se.timestamp AS sensor_timestamp
                FROM sensor sn
                LEFT JOIN sensor_update_event se ON se.sensor_id = sn.id
                WHERE sn.station_id = ?
                AND se.timestamp = (
                    SELECT MAX(se2.timestamp)
                    FROM sensor_update_event se2
                    WHERE se2.sensor_id = sn.id
                    )
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> new SensorStatusDTO(
                rs.getLong("sensor_id"),
                rs.getString("name"),
                rs.getInt("is_on") == 1,
                rs.getTimestamp("sensor_timestamp").toLocalDateTime() != null
                        ?
                        rs.getTimestamp("sensor_timestamp").toLocalDateTime() :
                        null
        ), stationId);
    }
}
