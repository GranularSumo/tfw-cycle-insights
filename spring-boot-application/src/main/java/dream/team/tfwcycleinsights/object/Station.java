package dream.team.tfwcycleinsights.object;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;

@Getter @Setter @AllArgsConstructor @NoArgsConstructor
public class Station {
    private int id;
    private String name;
    private int localAuthorityId;
    private int capacity;
    private ArrayList<Integer> cameraIds;

    public Station(int id, String name, int localAuthorityId, int capacity) {
        this.id = id;
        this.name = name;
        this.localAuthorityId = localAuthorityId;
        this.capacity = capacity;
    }
}
