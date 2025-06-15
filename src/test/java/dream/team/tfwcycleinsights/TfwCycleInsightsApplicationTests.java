package dream.team.tfwcycleinsights;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

@SpringBootTest
class TfwCycleInsightsApplicationTests {

  @Test
  void contextLoads() {

  }

  @Test
  void mainRunsWithoutException() {
    assertDoesNotThrow(() ->
                    TfwCycleInsightsApplication.main(new String[] {}),
            "Application.main should not throw an exception"
    );
  }

}
