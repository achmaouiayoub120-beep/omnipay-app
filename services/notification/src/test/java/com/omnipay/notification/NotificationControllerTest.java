package com.omnipay.notification;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.hamcrest.Matchers;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest(properties = {
        "omnipay.telegram.enabled=false",
        "omnipay.telegram.bot-token=",
        "omnipay.telegram.chat-id="
})
@AutoConfigureMockMvc
class NotificationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private ResultActions send(String json) throws Exception {
        return mockMvc.perform(post("/api/notifications/send").contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test
    void healthReturnsUp() throws Exception {
        mockMvc.perform(get("/api/notifications/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("notification-service"))
                .andExpect(jsonPath("$.telegramConfigured").value(false));
    }

    @Test
    void validNotificationIsSent() throws Exception {
        send("{\"recipient\":\"user@omnipay.local\",\"message\":\"Virement recu\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SENT"))
                .andExpect(jsonPath("$.channel").value("SIMULATED"))
                .andExpect(jsonPath("$.notificationId").value(Matchers.startsWith("NT-")));
    }

    @Test
    void emptyPayloadIsRejected() throws Exception {
        send("{}").andExpect(status().isBadRequest());
    }

    @Test
    void missingMessageIsRejected() throws Exception {
        send("{\"recipient\":\"user@omnipay.local\"}").andExpect(status().isBadRequest());
    }

    @Test
    void blankRecipientIsRejected() throws Exception {
        send("{\"recipient\":\"  \",\"message\":\"hello\"}").andExpect(status().isBadRequest());
    }

    @Test
    void scaRequestAndVerifyFlowWorksInSimulatedMode() throws Exception {
        String responseJson = mockMvc.perform(post("/api/notifications/sca/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"purpose\":\"TRANSFER\",\"recipient\":\"alice\",\"amount\":\"100.00 $\",\"beneficiary\":\"Bob\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.challengeId").value(Matchers.startsWith("SCA-")))
                .andExpect(jsonPath("$.channel").value("SIMULATED"))
                .andExpect(jsonPath("$.simulatedCode").value(Matchers.matchesPattern("^[0-9]{6}$")))
                .andReturn()
                .getResponse()
                .getContentAsString();

        com.fasterxml.jackson.databind.JsonNode node = new com.fasterxml.jackson.databind.ObjectMapper().readTree(responseJson);
        String challengeId = node.get("challengeId").asText();
        String code = node.get("simulatedCode").asText();

        mockMvc.perform(post("/api/notifications/sca/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"challengeId\":\"" + challengeId + "\",\"code\":\"" + code + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verified").value(true));
    }
}
