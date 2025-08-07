package dream.team.tfwcycleinsights.service;

import dream.team.tfwcycleinsights.object.LocalAuthority;
import dream.team.tfwcycleinsights.repository.LocalAuthorityRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.assertj.core.api.AssertionsForClassTypes.assertThatThrownBy;
import static org.assertj.core.api.AssertionsForInterfaceTypes.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LocalAuthorityServiceTests {

    @Mock
    private LocalAuthorityRepository localAuthorityRepository;

    @InjectMocks
    private LocalAuthorityService localAuthorityService;

    @Test
    void getAllLocalAuthoritiesReturnsList() {
        List<LocalAuthority> localAuthorities = Arrays.asList(
                new LocalAuthority(1, "Authority 1"),
                new LocalAuthority(2, "Authority 2")
        );
        when(localAuthorityRepository.getAllLocalAuthorities()).thenReturn(localAuthorities);
        List<LocalAuthority> result = localAuthorityService.getAllLocalAuthorities();

        assertThat(result).hasSize(2);
        assertThat(result).containsExactlyElementsOf(localAuthorities);
        assertThat(result.get(0).getId()).isEqualTo(1);
        assertThat(result.get(0).getName()).isEqualTo("Authority 1");
        assertThat(result.get(1).getId()).isEqualTo(2);
        assertThat(result.get(1).getName()).isEqualTo("Authority 2");
        verify(localAuthorityRepository).getAllLocalAuthorities();
    }

    @Test
    void getAllLocalAuthoritiesEmptyWhenNone() {
        when(localAuthorityRepository.getAllLocalAuthorities())
                .thenReturn(Collections.emptyList());

        List<LocalAuthority> result = localAuthorityService.getAllLocalAuthorities();

        assertThat(result).isEmpty();
        assertThat(result).hasSize(0);
        verify(localAuthorityRepository).getAllLocalAuthorities();
    }
}
