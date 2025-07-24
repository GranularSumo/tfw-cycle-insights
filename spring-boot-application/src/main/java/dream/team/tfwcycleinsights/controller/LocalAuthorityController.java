package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.object.LocalAuthority;
import dream.team.tfwcycleinsights.service.LocalAuthorityService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
//@CrossOrigin(origins = "http://localhost:5173")
public class LocalAuthorityController {
    private final LocalAuthorityService service;

    public LocalAuthorityController(LocalAuthorityService service) {
        this.service = service;
    }

    @GetMapping("/localAuthorities")
    public ResponseEntity<List<LocalAuthority>> getAll() {
        return ResponseEntity.ok(service.getAllLocalAuthorities());
    }
}
