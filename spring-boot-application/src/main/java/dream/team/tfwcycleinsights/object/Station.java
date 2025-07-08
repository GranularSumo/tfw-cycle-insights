package dream.team.tfwcycleinsights.object;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter @Setter @AllArgsConstructor @NoArgsConstructor
public class Station {
    private int id;
    private String name;
    private int localAuthorityId;
    private int capacity;
}
