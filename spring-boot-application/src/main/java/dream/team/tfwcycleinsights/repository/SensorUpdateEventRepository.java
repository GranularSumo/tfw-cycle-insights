package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.entity.SensorUpdateEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SensorUpdateEventRepository
        extends JpaRepository<SensorUpdateEvent, Long> {

    @Query(value = """
              SELECT
                s.capacity AS getparkingCapacityTotal,
                SUM(CASE WHEN e.is_on = 0 THEN 1 ELSE 0 END) AS getparkingFreeSpace,
                MAX(e.timestamp) AS getparkingLastOccupancyDate
              FROM station s
              JOIN sensor sn ON s.id = sn.station_id
              JOIN sensor_update_event e ON sn.id = e.sensor_id
              WHERE s.id = :stationId
              GROUP BY s.capacity
            """, nativeQuery = true)
    Optional<SensorParkingOccupancy> getOccupancy(
            @Param("stationId") Long stationId);

    Optional<SensorUpdateEvent> findTopBySensor_IdOrderByTimestampDesc(
            Long sensorId);
}
