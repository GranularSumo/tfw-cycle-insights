package dream.team.tfwcycleinsights.controller;

import dream.team.tfwcycleinsights.object.LocalAuthority;
import dream.team.tfwcycleinsights.service.LocalAuthorityService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(LocalAuthorityController.class)
class LocalAuthorityControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private LocalAuthorityService localAuthorityService;

    @Test
    void getAllLocalAuthoritiesReturnsList() throws Exception {
        List<LocalAuthority> localAuthorities = Arrays.asList(
                new LocalAuthority(1, "Authority 1"),
                new LocalAuthority(2, "Authority 2")
        );
        when(localAuthorityService.getAllLocalAuthorities()).thenReturn(localAuthorities);

        mockMvc.perform(get("/api/localAuthorities")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("Authority 1"))
                .andExpect(jsonPath("$[1].id").value(2))
                .andExpect(jsonPath("$[1].name").value("Authority 2"));

        verify(localAuthorityService).getAllLocalAuthorities();
    }

    @Test
    void getAllLocalAuthoritiesEmptyWhenNone() throws Exception {
        when(localAuthorityService.getAllLocalAuthorities()).thenReturn(
                Collections.emptyList());

        mockMvc.perform(get("/api/localAuthorities")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(0)));

        verify(localAuthorityService).getAllLocalAuthorities();
    }
}
