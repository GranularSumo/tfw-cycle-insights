package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.LocalAuthority;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@JdbcTest
@Import(LocalAuthorityRepository.class)
public class LocalAuthorityRepositoryTests {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private LocalAuthorityRepository localAuthorityRepository;

    @BeforeEach
    public void setUpDatabase() {
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) VALUES (?, ?)",
                1, "Cardiff");
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) VALUES (?, ?)",
                2, "Swansea");
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) VALUES (?, ?)",
                3, "Newport");
    }

    @Test
    void getAllLocalAuthoritiesReturnsList() {
        List<LocalAuthority> result = localAuthorityRepository.getAllLocalAuthorities();

        assertThat(result).hasSize(3);
        assertThat(result.get(0).getId()).isEqualTo(1);
        assertThat(result.get(0).getName()).isEqualTo("Cardiff");
        assertThat(result.get(1).getId()).isEqualTo(2);
        assertThat(result.get(1).getName()).isEqualTo("Swansea");
        assertThat(result.get(2).getId()).isEqualTo(3);
        assertThat(result.get(2).getName()).isEqualTo("Newport");
    }

    @Test
    void getAllLocalAuthoritiesEmptyWhenNone() {
        jdbcTemplate.update("DELETE FROM local_authority");
        List<LocalAuthority> result = localAuthorityRepository.getAllLocalAuthorities();

        assertThat(result).isEmpty();
        assertThat(result).hasSize(0);
    }

    @Test
    void getAllLocalAuthoritiesHandlesEmptyNames() {
        jdbcTemplate.update("DELETE FROM local_authority");
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) VALUES (?, ?)",
                1, "");

        List<LocalAuthority> result = localAuthorityRepository.getAllLocalAuthorities();
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getId()).isEqualTo(1);
        assertThat(result.get(0).getName()).isEqualTo("");
    }

    @Test
    void getAllLocalAuthoritiesOrdersById() {
        jdbcTemplate.update("DELETE FROM local_authority");
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) VALUES (?, ?)",
                10, "Authority 1");
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) VALUES (?, ?)",
                5, "Authority 2");
        jdbcTemplate.update(
                "INSERT INTO local_authority (id, name) VALUES (?, ?)",
                1, "Authority 3");

        List<LocalAuthority> result = localAuthorityRepository.getAllLocalAuthorities();

        assertThat(result).hasSize(3);
        assertThat(result.get(0).getId()).isEqualTo(1);
        assertThat(result.get(1).getId()).isEqualTo(5);
        assertThat(result.get(2).getId()).isEqualTo(10);
    }
}
