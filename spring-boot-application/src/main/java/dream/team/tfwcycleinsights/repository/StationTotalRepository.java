package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.dto.TimeGranularity;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Repository
@RequiredArgsConstructor
public class StationTotalRepository {

    private final JdbcTemplate jdbc;

    public record StationTotalSnapshot(int stationId, int totalCount, LocalDateTime timestamp) { }

    public void insertStationTotal(int stationId, int totalCount, String timestamp) {
        String sql = "INSERT INTO station_total_update (station_id, total_count, timestamp) VALUES (?, ?, ?)";
        jdbc.update(sql, stationId, totalCount, timestamp);
    }

    public void insertOrUpdateStationTotal(int stationId, int totalCount, String timestamp) {
        String sql = """
            INSERT INTO station_total_update (station_id, total_count, timestamp)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE total_count = VALUES(total_count)
            """;
        jdbc.update(sql, stationId, totalCount, timestamp);
    }

    public StationTotalSnapshot getLatestTotalForStation(int stationId) {
        String sql = """
            SELECT station_id, total_count, timestamp
            FROM station_total_update
            WHERE station_id = ?
            ORDER BY timestamp DESC
            LIMIT 1
            """;

        return jdbc.query(sql, rs -> {
            if (rs.next()) {
                return new StationTotalSnapshot(
                    rs.getInt("station_id"),
                    rs.getInt("total_count"),
                    rs.getTimestamp("timestamp").toLocalDateTime()
                );
            }
            return null;
        }, stationId);
    }

    public Map<String, Integer> getDailyAverages(int stationId, LocalDate start, LocalDate end) {
        String sql = """
            SELECT CAST(timestamp AS DATE) as date, ROUND(AVG(total_count)) as avg_count
            FROM station_total_update
            WHERE station_id = ?
              AND CAST(timestamp AS DATE) >= ?
              AND CAST(timestamp AS DATE) <= ?
            GROUP BY CAST(timestamp AS DATE)
            ORDER BY CAST(timestamp AS DATE)
            """;

        Date startDate = Date.valueOf(start);
        Date endDate = Date.valueOf(end);

        return jdbc.query(sql, rs -> {
            Map<String, Integer> result = new LinkedHashMap<>();
            while (rs.next()) {
                result.put(rs.getString("date"), rs.getInt("avg_count"));
            }
            return result;
        }, stationId, startDate, endDate);
    }

    public Map<String, Integer> getDailyMaximums(int stationId, LocalDate start, LocalDate end) {
        String sql = """
            SELECT CAST(timestamp AS DATE) as date, MAX(total_count) as max_count
            FROM station_total_update
            WHERE station_id = ?
              AND CAST(timestamp AS DATE) >= ?
              AND CAST(timestamp AS DATE) <= ?
            GROUP BY CAST(timestamp AS DATE)
            ORDER BY CAST(timestamp AS DATE)
            """;

        Date startDate = Date.valueOf(start);
        Date endDate = Date.valueOf(end);

        return jdbc.query(sql, rs -> {
            Map<String, Integer> result = new LinkedHashMap<>();
            while (rs.next()) {
                result.put(rs.getString("date"), rs.getInt("max_count"));
            }
            return result;
        }, stationId, startDate, endDate);
    }

    public Map<String, Integer> getOverflowCounts(int stationId, int capacity, LocalDate start, LocalDate end) {
        String sql = """
            SELECT overflow_day, COUNT(*) as hits
            FROM (
                SELECT DISTINCT
                    CAST(timestamp AS DATE) AS overflow_day,
                    HOUR(timestamp),
                    FLOOR(MINUTE(timestamp) / 15)
                FROM station_total_update
                WHERE station_id = ?
                  AND CAST(timestamp AS DATE) BETWEEN ? AND ?
                  AND total_count > ?
            ) overflow_events
            GROUP BY overflow_day
            ORDER BY overflow_day
            """;

        Date startDate = Date.valueOf(start);
        Date endDate = Date.valueOf(end);

        return jdbc.query(sql, rs -> {
            Map<String, Integer> result = new LinkedHashMap<>();
            while (rs.next()) {
                result.put(rs.getString("overflow_day"), rs.getInt("hits"));
            }
            return result;
        }, stationId, startDate, endDate, capacity);
    }

    public Map<String, Integer> getAveragesWithGranularity(int stationId, LocalDate start, LocalDate end,
                                                           TimeGranularity granularity) {
        String dateFormat;
        if (granularity == TimeGranularity.HOURLY) {
            dateFormat = "CONCAT(CAST(stu.timestamp AS DATE), ' ', HOUR(stu.timestamp), ':00')";
        } else {
            dateFormat = "CAST(stu.timestamp AS DATE)";
        }
        String sql = """
            SELECT %s as time_period, ROUND(AVG(stu.total_count)) as avg_count
            FROM station_total_update stu
            WHERE stu.station_id = ?
              AND DATE(stu.timestamp) >= ?
              AND DATE(stu.timestamp) <= ?
            GROUP BY %s
            ORDER BY %s
            """.formatted(dateFormat, dateFormat, dateFormat);

        Date startDate = Date.valueOf(start);
        Date endDate = Date.valueOf(end);

        return jdbc.query(sql, rs -> {
            Map<String, Integer> result = new LinkedHashMap<>();
            while (rs.next()) {
                result.put(rs.getString("time_period"), rs.getInt("avg_count"));
            }
            return result;
        }, stationId, startDate, endDate);
    }

    public Map<String, Integer> getMaximumsWithGranularity(int stationId, LocalDate start, LocalDate end,
                                                            TimeGranularity granularity) {
        String dateFormat;
        if (granularity == TimeGranularity.HOURLY) {
            dateFormat = "CONCAT(CAST(stu.timestamp AS DATE), ' ', HOUR(stu.timestamp), ':00')";
        } else {
            dateFormat = "CAST(stu.timestamp AS DATE)";
        }
        String sql = """
            SELECT %s as time_period, MAX(stu.total_count) as max_count
            FROM station_total_update stu
            WHERE stu.station_id = ?
              AND DATE(stu.timestamp) >= ?
              AND DATE(stu.timestamp) <= ?
            GROUP BY %s
            ORDER BY %s
            """.formatted(dateFormat, dateFormat, dateFormat);

        Date startDate = Date.valueOf(start);
        Date endDate = Date.valueOf(end);

        return jdbc.query(sql, rs -> {
            Map<String, Integer> result = new LinkedHashMap<>();
            while (rs.next()) {
                result.put(rs.getString("time_period"), rs.getInt("max_count"));
            }
            return result;
        }, stationId, startDate, endDate);
    }

    public Map<String, Integer> getOverflowCountsWithGranularity(int stationId, int capacity,
                                                                 LocalDate start, LocalDate end,
                                                                 TimeGranularity granularity) {
        String dateFormat;
        if (granularity == TimeGranularity.HOURLY) {
            dateFormat = "CONCAT(CAST(stu.timestamp AS DATE), ' ', HOUR(stu.timestamp), ':00')";
        } else {
            dateFormat = "CAST(stu.timestamp AS DATE)";
        }
        String sql = """
            SELECT time_period, COUNT(*) as hits
            FROM (
                SELECT DISTINCT
                    %s AS time_period,
                    HOUR(stu.timestamp),
                    FLOOR(MINUTE(stu.timestamp) / 15)
                FROM station_total_update stu
                WHERE stu.station_id = ?
                  AND DATE(stu.timestamp) BETWEEN ? AND ?
                  AND stu.total_count > ?
            ) overflow_events
            GROUP BY time_period
            ORDER BY time_period
            """.formatted(dateFormat);

        Date startDate = Date.valueOf(start);
        Date endDate = Date.valueOf(end);

        return jdbc.query(sql, rs -> {
            Map<String, Integer> result = new LinkedHashMap<>();
            while (rs.next()) {
                result.put(rs.getString("time_period"), rs.getInt("hits"));
            }
            return result;
        }, stationId, startDate, endDate, capacity);
    }
}
