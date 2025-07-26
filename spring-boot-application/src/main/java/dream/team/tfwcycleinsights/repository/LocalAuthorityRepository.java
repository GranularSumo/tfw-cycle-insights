package dream.team.tfwcycleinsights.repository;

import dream.team.tfwcycleinsights.object.LocalAuthority;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository @RequiredArgsConstructor
public class LocalAuthorityRepository {

    private final JdbcTemplate jdbc;
    public List<LocalAuthority> getAllLocalAuthorities() {
        String sql = "SELECT id, name FROM local_authority";
        return jdbc.query(sql, (rs, rowNum) -> new LocalAuthority(
                rs.getInt("id"),
                rs.getString("name")
        ));
    }
}
