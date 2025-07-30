package dream.team.tfwcycleinsights.config;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import dream.team.tfwcycleinsights.dto.StationOccupancyDTO;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import reactor.core.publisher.Sinks;

@Configuration
public class SSEConfig {

    //Individual sensor events
    @Bean
    public Sinks.Many<SensorEventDTO> sensorEventSink() {
        return Sinks.many().multicast().onBackpressureBuffer();
    }

}
