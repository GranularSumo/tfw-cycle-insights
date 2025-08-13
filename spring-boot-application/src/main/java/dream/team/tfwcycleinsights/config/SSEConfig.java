package dream.team.tfwcycleinsights.config;

import dream.team.tfwcycleinsights.dto.SensorEventDTO;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import reactor.core.publisher.Sinks;

@Configuration
public class SSEConfig {

    /**
     * Provides a shared sink for SensorEventService to inject
     * Events with sink.tryEmitNext(dto) in service layer
     *
     * @return multicast publisher.
     * .multicast() - Allows multiple subscribers to share the sme resource
     * Each subscriber will see the events emitted as they subscribe
     * .onBackpressureBuffer() - if downstream subscribers are slower than the rate events are emitted
     * the sink should buffer events rather than dropping them ir failing
     */

    @Bean
    public Sinks.Many<SensorEventDTO> sensorEventSink() {
        return Sinks.many().multicast().onBackpressureBuffer();
    }

}
