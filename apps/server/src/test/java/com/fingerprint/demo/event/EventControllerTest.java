package com.fingerprint.demo.event;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fingerprint.demo.visit.Visit;
import com.fingerprint.demo.visit.VisitRepository;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class EventControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private VisitRepository visitRepository;

    @Test
    void deleteRemovesEventAndKeepsVisitsAsDirect() throws Exception {
        Event event = eventRepository.save(Event.builder()
                .name("Мероприятие на удаление")
                .slug("delete-me-" + UUID.randomUUID())
                .build());

        Visit visit = visitRepository.save(Visit.builder()
                .event(event)
                .fingerprintHash("a".repeat(64))
                .rawData("{}")
                .build());

        mockMvc.perform(delete("/api/events/{id}", event.getId())).andExpect(status().isNoContent());

        assertThat(eventRepository.findById(event.getId())).isEmpty();

        Visit reloaded = visitRepository.findById(visit.getId()).orElseThrow();
        assertThat(reloaded.getEvent()).isNull();

        String visitsBody = mockMvc.perform(get("/api/visits/"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode deletedVisit = null;
        for (JsonNode node : objectMapper.readTree(visitsBody)) {
            if (node.get("id").asLong() == visit.getId()) {
                deletedVisit = node;
            }
        }

        assertThat(deletedVisit).isNotNull();
        assertThat(deletedVisit.get("event_slug").isNull()).isTrue();
        assertThat(deletedVisit.get("event_name").isNull()).isTrue();
    }

    @Test
    void deleteUnknownEventReturnsNotFound() throws Exception {
        mockMvc.perform(delete("/api/events/{id}", 987654321L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.errors.detail").value("Event not found"));
    }
}
