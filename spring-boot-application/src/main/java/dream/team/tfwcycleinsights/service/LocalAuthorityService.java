package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.object.LocalAuthority;
import dream.team.tfwcycleinsights.repository.LocalAuthorityRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LocalAuthorityService {
    private final LocalAuthorityRepository repository;

    public LocalAuthorityService(LocalAuthorityRepository repository) {
        this.repository = repository;
    }

    public List<LocalAuthority> getAllLocalAuthorities() {
        return repository.getAllLocalAuthorities();
    }
}
