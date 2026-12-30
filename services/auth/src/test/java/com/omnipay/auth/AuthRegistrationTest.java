package com.omnipay.auth;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class AuthRegistrationTest extends AbstractIntegrationTest {

    @AfterEach
    void cleanupTestUsers() {
        jdbc.sql("DELETE FROM users WHERE username LIKE 'onboard.%'").update();
    }

    @Test
    void registersNewPrivateClientForcesUserRoleAndAllowsLogin() throws Exception {
        String payload = """
                {
                  "firstName": "Salma",
                  "lastName": "Bennani",
                  "email": "salma.bennani@omnipay.ma",
                  "phone": "+212 6 12 34 56 78",
                  "username": "onboard.salma",
                  "password": "ZeroTrust!2026",
                  "role": "ADMIN"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("REGISTERED"))
                .andExpect(jsonPath("$.username").value("onboard.salma"))
                .andExpect(jsonPath("$.roles.length()").value(1))
                .andExpect(jsonPath("$.roles[0]").value("ROLE_USER"));

        // Le nouveau compte peut se connecter immédiatement avec son mot de passe BCrypt
        loginAs("onboard.salma", "ZeroTrust!2026")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roles[0]").value("ROLE_USER"));

        // Rejet d'un doublon (409 Conflict)
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isConflict());
    }

    @Test
    void rejectsWeakPasswordAndInvalidEmail() throws Exception {
        String weakPwd = """
                {
                  "firstName": "Youssef",
                  "lastName": "Alami",
                  "email": "youssef@omnipay.ma",
                  "phone": "+212600000000",
                  "username": "onboard.weak",
                  "password": "password"
                }
                """;
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(weakPwd))
                .andExpect(status().isBadRequest());

        String badEmail = """
                {
                  "firstName": "Youssef",
                  "lastName": "Alami",
                  "email": "not-an-email",
                  "phone": "+212600000000",
                  "username": "onboard.email",
                  "password": "ZeroTrust!2026"
                }
                """;
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(badEmail))
                .andExpect(status().isBadRequest());
    }
}
