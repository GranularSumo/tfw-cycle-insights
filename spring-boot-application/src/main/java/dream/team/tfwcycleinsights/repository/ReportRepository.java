package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.ReportDTO;
import dream.team.tfwcycleinsights.dto.ReportSummary;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

@Repository
public class ReportRepository {
    private final NamedParameterJdbcTemplate jdbcTemplate;

    public ReportRepository(NamedParameterJdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<ReportDTO> getReport(ReportSummary summary) {
        var sql = new StringBuilder()
                .append("SELECT ")
                .append("s.id AS stationId, ")
                .append("s.name AS station_name, ")
                .append(" oc.name AS local_authority, ")
                .append("loc.latitude AS latitude, ")
                .append("COUNT(DISTINCT sc.camera_id) AS camera_count, ")
                .append("COUNT(DISTINCT ss.sensor_id) AS sensor_count, ")
                .append("AVG(bcu.bike_count) AS average_count ")
                .append("FROM station s ")
                .append("JOIN local_authority loc ON s.local_authority_id = loc.id ")
                .append("LEFT JOIN station_cameras sc ON s.id = sc.station_id ")
                .append("LEFT JOIN station_sensors ss ON s.id = ss.station_id ")
                .append("LEFT JOIN bicycle_count_update bcu ")
                .append("ON sc.camera_id = bcu.camera_id ");

        List<String> filters = new ArrayList<>();
        var params = new MapSqlParameterSource();

        if (summary.getStart() != null && summary.getEnd() != null) {
            filters.add("bcu.timestamp BETWEEN :start AND :end");
            params.addValue("start", Timestamp.valueOf(summary.getStart()));
            params.addValue("end", Timestamp.valueOf(summary.getEnd()));
        }

        return jdbcTemplate.query(sql.toString(), params,
                (rs, rn) -> new ReportDTO(
                        rs.getLong("stationId"),
                        rs.getString("station_name"),
                        rs.getString("local_authority"),
                        rs.getInt("camera_count"),
                        rs.getInt("sensor_count"),
                        rs.getDouble("average_count"),
                        summary.getStart(),
                        summary.getEnd()
                )
        );
    }
}
