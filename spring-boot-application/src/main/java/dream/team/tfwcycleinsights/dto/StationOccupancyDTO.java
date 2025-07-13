package dream.team.tfwcycleinsights.dto;

import java.time.LocalDateTime;
import java.util.List;

public record StationOccupancyDTO(Integer parkingCapacityTotal,
                                  Integer parkingFreeSpace,
                                  Integer parkingOccupied,
                                  LocalDateTime parkingLastOccupancyDate,
                                  List<SensorStatusDTO> sensorStatuses) {
}
