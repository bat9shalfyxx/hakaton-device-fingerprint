package com.fingerprint.demo.visit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fingerprint.demo.common.util.FingerprintHasher;
import com.fingerprint.demo.event.Event;
import com.fingerprint.demo.event.EventRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
class VisitControllerTest {

    private static final String USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) Test";
    private static final String VISITS_URL = "/api/visits/";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private VisitRepository visitRepository;

    @Autowired
    private EventRepository eventRepository;

    @BeforeEach
    void cleanDatabase() {
        visitRepository.deleteAll();
        eventRepository.deleteAll();
    }

    @Test
    void createsDirectVisitWithoutEvent() throws Exception {
        Map<String, Object> data = fingerprint("Win32", 1920, 1080, 2.5, 8, 16);
        data.put("unknown_field", Map.of("nested", "kept"));

        mockMvc.perform(post(VISITS_URL).contentType(MediaType.APPLICATION_JSON).content(requestBody(null, data)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ok"))
                .andExpect(jsonPath("$.visit_id").isNumber())
                .andExpect(jsonPath("$.fingerprint_hash")
                        .value(FingerprintHasher.calculateHash("Win32", 1920, 1080, 2.5, 8, 16)));

        List<Visit> visits = visitRepository.findAll();
        assertThat(visits).hasSize(1);

        Visit visit = visits.get(0);
        assertThat(visit.getEvent()).isNull();
        assertThat(visit.getFingerprintHash()).hasSize(64);

        JsonNode rawData = objectMapper.readTree(visit.getRawData());
        assertThat(rawData.get("user_agent").textValue()).isEqualTo(USER_AGENT);
        assertThat(rawData.get("screen_width").intValue()).isEqualTo(1920);
        assertThat(rawData.get("device_pixel_ratio").doubleValue()).isEqualTo(2.5);
        assertThat(rawData.get("touch_support").booleanValue()).isFalse();
        assertThat(rawData.get("unknown_field").get("nested").textValue()).isEqualTo("kept");
    }

    @Test
    void createsVisitForExistingEventAndReturnsItInAdminList() throws Exception {
        Event event = createEvent("День открытых дверей", "den-otkrytyh-dverej");
        Map<String, Object> data = fingerprint("Android", 412, 915, 2.625, 8, 4);

        mockMvc.perform(post(VISITS_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody(event.getSlug(), data)))
                .andExpect(status().isCreated());

        mockMvc.perform(get(VISITS_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].event_slug").value("den-otkrytyh-dverej"))
                .andExpect(jsonPath("$[0].event_name").value("День открытых дверей"))
                .andExpect(jsonPath("$[0].raw_data.platform").value("Android"))
                .andExpect(jsonPath("$[0].public_url").doesNotExist());
    }

    @Test
    void returnsBadRequestForUnknownEventSlug() throws Exception {
        Map<String, Object> data = fingerprint("Win32", 1920, 1080, 1.0, 8, 16);

        mockMvc.perform(post(VISITS_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody("missing-event", data)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.errors.event_slug").value("Event not found"));

        assertThat(visitRepository.count()).isZero();
    }

    @Test
    void treatsBlankEventSlugAsDirectVisit() throws Exception {
        Map<String, Object> data = fingerprint("Win32", 1920, 1080, 1.0, 8, 16);

        mockMvc.perform(post(VISITS_URL).contentType(MediaType.APPLICATION_JSON).content(requestBody("   ", data)))
                .andExpect(status().isCreated());

        assertThat(visitRepository.findAll())
                .singleElement()
                .satisfies(visit -> assertThat(visit.getEvent()).isNull());
    }

    @Test
    void allowsNullableHardwareFieldsAndNormalizesDevicePixelRatioToDouble() throws Exception {
        Map<String, Object> data = fingerprint("Linux", 1366, 768, 1, null, null);

        String expectedHash = FingerprintHasher.calculateHash("Linux", 1366, 768, 1.0, null, null);

        mockMvc.perform(post(VISITS_URL).contentType(MediaType.APPLICATION_JSON).content(requestBody(null, data)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fingerprint_hash").value(expectedHash));

        Visit visit = visitRepository.findAll().get(0);
        JsonNode rawData = objectMapper.readTree(visit.getRawData());
        assertThat(rawData.get("hardware_concurrency").isNull()).isTrue();
        assertThat(rawData.get("device_memory").isNull()).isTrue();
        assertThat(rawData.get("device_pixel_ratio").intValue()).isEqualTo(1);
    }

    @Test
    void rejectsMissingRequiredFingerprintField() throws Exception {
        Map<String, Object> data = fingerprint("Win32", 1920, 1080, 2.5, 8, 16);
        data.remove("platform");

        mockMvc.perform(post(VISITS_URL).contentType(MediaType.APPLICATION_JSON).content(requestBody(null, data)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("error"))
                .andExpect(jsonPath("$.errors.platform").value("Platform is required"));

        assertThat(visitRepository.count()).isZero();
    }

    @Test
    void reproducesAcceptanceExampleFromContract() throws Exception {
        Event openDay = createEvent("День открытых дверей", "den-otkrytyh-dverej");
        Event webinar = createEvent("Вебинар", "webinar");

        Map<String, Object> phone = fingerprint("Android", 412, 915, 2.625, 8, 4);
        Map<String, Object> desktop = fingerprint("Win32", 1920, 1080, 1.0, 16, 32);

        postVisit(openDay.getSlug(), phone);
        postVisit(webinar.getSlug(), phone);
        postVisit(webinar.getSlug(), desktop);
        postVisit(null, desktop);

        List<Visit> visits = visitRepository.findAll();
        assertThat(visits).hasSize(4);
        assertThat(visits).filteredOn(visit -> visit.getEvent() != null).hasSize(3);
        assertThat(visits).filteredOn(visit -> visit.getEvent() == null).hasSize(1);

        Map<String, Long> hashCounts =
                visits.stream().collect(Collectors.groupingBy(Visit::getFingerprintHash, Collectors.counting()));
        assertThat(hashCounts).hasSize(2);
        assertThat(hashCounts.values()).containsExactlyInAnyOrder(2L, 2L);

        mockMvc.perform(get(VISITS_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4))
                .andExpect(jsonPath("$[0].public_url").doesNotExist());
    }

    private void postVisit(String eventSlug, Map<String, Object> data) throws Exception {
        mockMvc.perform(post(VISITS_URL).contentType(MediaType.APPLICATION_JSON).content(requestBody(eventSlug, data)))
                .andExpect(status().isCreated());
    }

    private Event createEvent(String name, String slug) {
        return eventRepository.saveAndFlush(
                Event.builder().name(name).slug(slug).build());
    }

    private static Map<String, Object> fingerprint(
            String platform, int screenWidth, int screenHeight, Number devicePixelRatio, Integer hc, Integer dm) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("user_agent", USER_AGENT);
        data.put("screen_width", screenWidth);
        data.put("screen_height", screenHeight);
        data.put("device_pixel_ratio", devicePixelRatio);
        data.put("hardware_concurrency", hc);
        data.put("device_memory", dm);
        data.put("platform", platform);
        data.put("language", "ru-RU");
        data.put("timezone", "Asia/Yekaterinburg");
        data.put("touch_support", false);
        return data;
    }

    private String requestBody(String eventSlug, Map<String, Object> fingerprintData) {
        Map<String, Object> body = new LinkedHashMap<>();
        if (eventSlug != null) {
            body.put("event_slug", eventSlug);
        }
        body.put("fingerprint_data", fingerprintData);
        return objectMapper.writeValueAsString(body);
    }
}
