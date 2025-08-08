package dream.team.tfwcycleinsights.object;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class StationTest {

    @Test
    void testFourArgConstructorAndGetters() {
        int expectedId = 1;
        String expectedName = "TestStation";
        int expectedAuthority = 42;
        int expectedCapacity = 99;

        Station station =
                new Station(expectedId, expectedName, expectedAuthority,
                        expectedCapacity);

        assertEquals(expectedId, station.getId(),
                "id should match constructor value");
        assertEquals(expectedName, station.getName(),
                "name should match constructor value");
        assertEquals(expectedAuthority, station.getLocalAuthorityId(),
                "localAuthorityId should match constructor value");
        assertEquals(expectedCapacity, station.getCapacity(),
                "capacity should match constructor value");
        // The cameraIds list is not initialised by this constructor
        assertNull(station.getCameraIds(),
                "cameraIds should be null when not set");
    }
}
