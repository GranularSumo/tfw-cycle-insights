package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.entity.StationSensor;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StationRepositoryJPA
        extends JpaRepository<StationSensor, Long> {
}
