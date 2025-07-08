package dream.team.tfwcycleinsights.repository;

import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface SensorParkingOccupancy {
    Integer getparkingCapacityTotal(); //maps to station.capacity column

    Integer getparkingFreeSpace();     //number of sensors with is_On = 0

    LocalDateTime getparkingLastOccupancyDate(); //latest timestamp for sensor reading
}
