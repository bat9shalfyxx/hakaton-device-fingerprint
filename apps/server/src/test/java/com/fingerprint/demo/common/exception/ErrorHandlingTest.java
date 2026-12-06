package com.fingerprint.demo.common.exception;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Все ошибки HTTP-уровня возвращаются в контрактном формате {@code {status, errors}}. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class ErrorHandlingTest {

    private static final String VISITS_URL = "/api/visits/";

    @Autowired
    private MockMvc mockMvc;

    @Test
    void unsupportedMethodReturns405WithAllowHeader() throws Exception {
        mockMvc.perform(delete(VISITS_URL))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.errors.detail").value("Method not allowed"))
                .andExpect(result ->
                        assertThat(result.getResponse().getHeader("Allow")).contains("GET", "POST"));
    }

    @Test
    void unsupportedMethodOnEventsReturns405() throws Exception {
        mockMvc.perform(put("/api/events/"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.errors.detail").value("Method not allowed"));
    }

    @Test
    void unsupportedContentTypeReturns415() throws Exception {
        mockMvc.perform(post(VISITS_URL).contentType(MediaType.TEXT_PLAIN).content("hello"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.errors.detail").value("Unsupported media type"));
    }

    @Test
    void malformedJsonReturns400() throws Exception {
        mockMvc.perform(post(VISITS_URL).contentType(MediaType.APPLICATION_JSON).content("{"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.errors.detail").value("Malformed JSON request"));
    }

    @Test
    void jsonArrayInsteadOfObjectReturns400() throws Exception {
        mockMvc.perform(post(VISITS_URL).contentType(MediaType.APPLICATION_JSON).content("[]"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("error"));
    }

    @Test
    void emptyBodyReturns400() throws Exception {
        mockMvc.perform(post(VISITS_URL).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.detail").value("Request body is required"));
    }

    @Test
    void unknownRouteReturns404() throws Exception {
        mockMvc.perform(get("/api/unknown"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.errors.detail").value("Not found"));
    }
}
