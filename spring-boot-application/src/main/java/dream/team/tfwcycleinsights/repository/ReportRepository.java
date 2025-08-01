package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.ReportDTO;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Repository
public class ReportRepository {
    private final NamedParameterJdbcTemplate jdbcTemplate;

    public ReportRepository(NamedParameterJdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<ReportDTO> queryReport(
            List<Long> stationIds,
            LocalDateTime start,
            LocalDateTime end,
            boolean wantCam,
            boolean wantSen
    ) {
        var core = new StringBuilder();

        //populate for cameras
        if (wantCam) {
            core.append("""
                    SELECT
                      sc.station_id    AS stationId,
                      s.name           AS stationName,
                      bcu.camera_id    AS cameraId,
                      bcu.bike_count   AS bikeCount,
                      NULL             AS sensorId,
                      NULL             AS isOn,
                      bcu.timestamp    AS ts
                    FROM bicycle_count_update bcu
                    JOIN station_cameras sc    ON bcu.camera_id = sc.camera_id
                    JOIN station s             ON sc.station_id = s.id
                    WHERE bcu.timestamp BETWEEN :start AND :end
                    """);
        }

        if (wantSen) {
            if (wantCam) {
                core.append(
                        "\nUNION ALL\n");   //combine camera and sensor if both selected
            }
            //populate for stations
            core.append("""
                    SELECT
                      ss.station_id    AS stationId,
                      s.name           AS stationName,
                      NULL             AS cameraId,
                      NULL             AS bikeCount,
                      ev.id            AS sensorId,
                      ev.is_on         AS isOn,
                      ev.timestamp     AS ts
                    FROM sensor_update_event ev
                    JOIN station_sensors ss
                      ON ev.id = ss.sensor_id
                    JOIN station s
                      ON ss.station_id = s.id
                    WHERE ev.timestamp BETWEEN :start AND :end
                    """);
        }

        if (core.isEmpty()) {
            // no metrics selected → return empty
            return Collections.emptyList();
        }

        var sql = new StringBuilder()
                .append("SELECT * FROM (\n")
                .append(core)
                .append("\n) x\n");

        // only add an IN‑filter if stationIds is non‑empty
        if (stationIds != null && !stationIds.isEmpty()) {
            sql.append("WHERE x.stationId IN (:ids)\n");
        }

        sql.append("ORDER BY x.stationId, x.ts");

        var params = new MapSqlParameterSource()
                .addValue("ids",
                        stationIds == null || stationIds.isEmpty() ? null :
                                stationIds)
                .addValue("start", Timestamp.valueOf(start))
                .addValue("end", Timestamp.valueOf(end));

        List<ReportDTO> rows = jdbcTemplate.query(sql.toString(), params,
                (rs, i) -> new ReportDTO(
                        rs.getLong("stationId"),
                        rs.getObject("stationName", String.class),
                        rs.getObject("cameraId", Long.class),
                        rs.getObject("bikeCount", Integer.class),
                        rs.getObject("sensorId", Long.class),
                        rs.getObject("isOn", Boolean.class),
                        rs.getTimestamp("ts").toLocalDateTime()
                )
        );
        System.out.printf(
                "queryReport(start=%s,end=%s,cam=%s,sen=%s) → %d rows%n",
                start, end, wantCam, wantSen, rows.size()
        );
        return rows;
    }
}
