package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.services.BicycleCountService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;


public class BicycleCountServiceTests {

  private BicycleCountService bicycleCountService;

  @BeforeEach
  public void setUp() {
    bicycleCountService = new BicycleCountService();
  }

  @Test
  void countIsStoredCorrectly() throws Exception {
    bicycleCountService.save(381);
    List<Integer> list = bicycleCountService.findAll();
    Assertions.assertTrue(list.contains(381));
  }
}
