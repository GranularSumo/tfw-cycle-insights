package dream.team.tfwcycleinsights.repository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.jdbc.core.JdbcTemplate;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@JdbcTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class OverflowRepositoryTests {

    @Autowired
    JdbcTemplate jdbc;
    OverflowRepository overflowRepository;

    @BeforeEach
    void setUp() {
        overflowRepository = new OverflowRepository(jdbc);
    }

    @Test
        //test to ignore duplicate PKs occurring in the same second")
    void removeSimultaneousDuplicates() {
        Timestamp ts = Timestamp.valueOf("2025-07-20 12:00:01");
        overflowRepository.save(1, 8, ts);
        overflowRepository.save(1, 10, ts);

        Integer rows = jdbc.queryForObject(
                "SELECT COUNT(*) FROM station_overflow WHERE station_id = 1",
                Integer.class);
        assertThat(rows).isOne();

        Integer storedCount = jdbc.queryForObject(
                "SELECT bike_count FROM station_overflow WHERE station_id = 1",
                Integer.class);
        assertThat(storedCount).isEqualTo(8);
    }

    @Test
        // when frequency is empty so nothing falls in the range
    void frequencyEmptyWhenNoRows() {
        Map<String, Integer> hits = overflowRepository.frequency(
                1,
                LocalDate.parse("2025-06-01"),
                LocalDate.parse("2025-06-02")
        );
        assertThat(hits).isEmpty();
    }
}
