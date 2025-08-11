package dream.team.tfwcycleinsights.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class DetectionWebclientConfig {

  @Bean
  public WebClient webClient(WebClient.Builder webClientBuilder) {
    return WebClient.builder().build();
  }
}
