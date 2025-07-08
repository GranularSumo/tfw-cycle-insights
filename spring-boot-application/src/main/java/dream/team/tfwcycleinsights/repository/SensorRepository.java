package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.entity.Sensor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SensorRepository extends JpaRepository<Sensor, Long> {

    List<Sensor> findByStation_Id(Long stationId);
}
