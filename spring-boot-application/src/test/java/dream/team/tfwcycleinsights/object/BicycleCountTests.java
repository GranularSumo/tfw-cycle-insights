package dream.team.tfwcycleinsights.object;

import org.junit.jupiter.api.Test;

import java.sql.Timestamp;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;

public class BicycleCountTests {
    @Test
    void allArgsConstructorAndGetters() {
        int count = 42;
        Timestamp ts = Timestamp.valueOf("2025-08-06 14:30:00");
        int siteId = 7;
        int cameraId = 21;
        String sourceType = "TEST_SOURCE";

        BicycleCount bc =
                new BicycleCount(count, ts, siteId, cameraId, sourceType);

        assertThat(bc.getCount()).isEqualTo(count);
        assertThat(bc.getTimestamp()).isEqualTo(ts);
        assertThat(bc.getSiteId()).isEqualTo(siteId);
        assertThat(bc.getCameraId()).isEqualTo(cameraId);
        assertThat(bc.getSourceType()).isEqualTo(sourceType);
    }
}

