package dream.team.tfwcycleinsights.objects;

import lombok.Getter;

@Getter
public class Station {
    private final int id;
    private final String name;
    private final String location;
    private final int capacity;

    public Station(int id, String name, String location, int capacity) {
        this.id = id;
        this.name = name;
        this.location = location;
        this.capacity = capacity;
    }
}
