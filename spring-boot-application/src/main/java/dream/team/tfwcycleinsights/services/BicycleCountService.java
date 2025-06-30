package dream.team.tfwcycleinsights.services;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class BicycleCountService {

  private final List<Integer> counts = new ArrayList<>();

  public void save(int count) {
    counts.add(count);
  }

  public List<Integer> findAll() {
    return Collections.unmodifiableList(counts);
  }

}
