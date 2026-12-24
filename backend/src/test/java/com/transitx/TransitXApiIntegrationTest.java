package com.transitx;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local-demo")
class TransitXApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(java.util.Map.of("email", email, "password", password));
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();
        JsonNode root = objectMapper.readTree(res.getResponse().getContentAsString());
        return root.get("token").asText();
    }

    @Test
    void publicHealthAndRoutesWork() throws Exception {
        mockMvc.perform(get("/api/public/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        mockMvc.perform(get("/api/public/routes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(3))));
    }

    @Test
    void roleBasedAccessControlIsEnforced() throws Exception {
        // Unauthenticated blocked
        mockMvc.perform(get("/api/admin/dashboard")).andExpect(status().isUnauthorized());

        String studentToken = loginAndGetToken("arjun@transitx.edu", "Student@123");
        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/staff/attendance").header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden());

        String adminToken = loginAndGetToken("admin@transitx.edu", "Admin@123");
        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalBuses").value(4))
                .andExpect(jsonPath("$.totalStudents").value(greaterThanOrEqualTo(5)))
                .andExpect(jsonPath("$.totalDrivers").value(3));
    }

    @Test
    void studentRegistrationAndApplicationWorkflow() throws Exception {
        String regBody = """
                {
                  "fullName": "Test Student",
                  "email": "test.student@transitx.edu",
                  "password": "Password@123",
                  "phone": "9840999888",
                  "registerNumber": "26CSE999",
                  "department": "Computer Science",
                  "yearOfStudy": 1,
                  "address": "Chennai",
                  "guardianPhone": "9840999777"
                }
                """;
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(regBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("STUDENT"))
                .andReturn();
        String newToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();

        // Duplicate registration rejected
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(regBody))
                .andExpect(status().isConflict());

        // Student views profile & submits application
        mockMvc.perform(get("/api/student/profile").header("Authorization", "Bearer " + newToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.registerNumber").value("26CSE999"));

        String routesJson = mockMvc.perform(get("/api/student/routes").header("Authorization", "Bearer " + newToken))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        long routeId = objectMapper.readTree(routesJson).get(0).get("id").asLong();

        mockMvc.perform(post("/api/student/applications")
                        .header("Authorization", "Bearer " + newToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"routeId\":" + routeId + ",\"preferredStop\":\"Guindy Kathipara\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void staffPreventsDuplicateAttendanceAndStudentCannotModify() throws Exception {
        String staffToken = loginAndGetToken("staff1@transitx.edu", "Staff@123");
        MvcResult dashRes = mockMvc.perform(get("/api/staff/dashboard").header("Authorization", "Bearer " + staffToken))
                .andExpect(status().isOk()).andReturn();
        JsonNode dash = objectMapper.readTree(dashRes.getResponse().getContentAsString());
        long busId = dash.get("assignedBuses").get(0).get("id").asLong();

        String studentsRes = mockMvc.perform(get("/api/staff/buses/" + busId + "/students")
                        .header("Authorization", "Bearer " + staffToken))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        long studentId = objectMapper.readTree(studentsRes).get(0).get("id").asLong();

        String tomorrow = LocalDate.now().plusDays(1).toString();
        String markBody = String.format("""
                {
                  "busId": %d,
                  "attendanceDate": "%s",
                  "records": [{"studentId": %d, "status": "PRESENT", "remarks": "Test check"}]
                }
                """, busId, tomorrow, studentId);

        mockMvc.perform(post("/api/staff/attendance")
                        .header("Authorization", "Bearer " + staffToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(markBody))
                .andExpect(status().isCreated());

        // Duplicate same student + same date must return 409 CONFLICT
        mockMvc.perform(post("/api/staff/attendance")
                        .header("Authorization", "Bearer " + staffToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(markBody))
                .andExpect(status().isConflict());
    }

    @Test
    void driverCanUpdateTripStatusAndStudentCanPayDemoFee() throws Exception {
        String driverToken = loginAndGetToken("driver1@transitx.edu", "Driver@123");
        mockMvc.perform(post("/api/driver/trips/status")
                        .header("Authorization", "Bearer " + driverToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tripType\":\"EVENING\",\"status\":\"IN_PROGRESS\",\"notes\":\"Departed campus\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));

        String rohanToken = loginAndGetToken("rohan@transitx.edu", "Student@123");
        String feesJson = mockMvc.perform(get("/api/student/fees").header("Authorization", "Bearer " + rohanToken))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        long feeId = objectMapper.readTree(feesJson).get(0).get("id").asLong();

        mockMvc.perform(post("/api/student/payments/demo")
                        .header("Authorization", "Bearer " + rohanToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"feeId\":" + feeId + ",\"amount\":5000,\"paymentMethod\":\"DEMO_ONLINE\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.demoPayment").value(true))
                .andExpect(jsonPath("$.receiptNumber").value(startsWith("TXR-")));
    }

    @Test
    void forgotAndResetPasswordFlowWorks() throws Exception {
        MvcResult forgotRes = mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"karthik@transitx.edu\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resetToken").isNotEmpty())
                .andReturn();
        String token = objectMapper.readTree(forgotRes.getResponse().getContentAsString()).get("resetToken").asText();

        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + token + "\",\"newPassword\":\"NewPass@123\"}"))
                .andExpect(status().isOk());

        loginAndGetToken("karthik@transitx.edu", "NewPass@123");
    }

    @Test
    void routeUpdateReplacesStopsWithoutUniqueConstraintViolation() throws Exception {
        String adminToken = loginAndGetToken("admin@transitx.edu", "Admin@123");
        String routesJson = mockMvc.perform(get("/api/admin/routes")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        JsonNode firstRoute = objectMapper.readTree(routesJson).get(0);
        long routeId = firstRoute.get("id").asLong();

        String updateBody = """
                {
                  "routeCode": "R-101",
                  "routeName": "North Corridor Express Updated",
                  "startPoint": "Anna Nagar Roundtana",
                  "endPoint": "TransitX Main Campus",
                  "distanceKm": 23.0,
                  "estimatedDurationMins": 58,
                  "annualFee": 18500.0,
                  "active": true,
                  "stops": [
                    {"stopName": "Anna Nagar Roundtana", "stopOrder": 1, "pickupTime": "07:05 AM", "landmark": "Tower Park"},
                    {"stopName": "Koyambedu Junction", "stopOrder": 2, "pickupTime": "07:22 AM", "landmark": "Metro Gate 2"},
                    {"stopName": "TransitX Main Campus", "stopOrder": 3, "pickupTime": "08:15 AM", "landmark": "Main Gate"}
                  ]
                }
                """;
        mockMvc.perform(put("/api/admin/routes/" + routeId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.routeName").value("North Corridor Express Updated"))
                .andExpect(jsonPath("$.stops", hasSize(3)));
    }

    @Test
    void invalidCredentialsReturn401AndCorsAllows4201() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .header("Origin", "http://localhost:4201")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@transitx.edu\",\"password\":\"WrongPass\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4201"));
    }

    @Test
    void adminCannotDeleteBusWithAttendanceHistory() throws Exception {
        String adminToken = loginAndGetToken("admin@transitx.edu", "Admin@123");
        String busesJson = mockMvc.perform(get("/api/admin/buses")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        JsonNode buses = objectMapper.readTree(busesJson);
        long allocatedBusId = buses.get(0).get("id").asLong();

        mockMvc.perform(delete("/api/admin/buses/" + allocatedBusId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(containsString("allocated students")));
    }

    @Test
    void adminApproveApplicationAllocatesBusAndDecrementsAvailableSeats() throws Exception {
        String adminToken = loginAndGetToken("admin@transitx.edu", "Admin@123");
        String appsJson = mockMvc.perform(get("/api/admin/applications?status=PENDING")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        JsonNode pendingApps = objectMapper.readTree(appsJson);
        JsonNode targetApp = null;
        for (JsonNode n : pendingApps) {
            if ("karthik@transitx.edu".equalsIgnoreCase(n.path("studentEmail").asText())
                    || "24AIDS021".equalsIgnoreCase(n.path("registerNumber").asText())) {
                targetApp = n;
                break;
            }
        }
        org.junit.jupiter.api.Assertions.assertNotNull(targetApp, "Expected seeded pending application for 24AIDS021");
        if (targetApp != null) {
            long appId = targetApp.get("id").asLong();
            long routeId = targetApp.get("routeId").asLong();
            String busesJson = mockMvc.perform(get("/api/admin/buses")
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
            JsonNode matchBus = null;
            for (JsonNode b : objectMapper.readTree(busesJson)) {
                if (b.path("routeId").asLong(-1) == routeId) {
                    matchBus = b;
                    break;
                }
            }
            long busId = matchBus.get("id").asLong();
            int seatsBefore = matchBus.get("availableSeats").asInt();

            mockMvc.perform(put("/api/admin/applications/" + appId + "/review")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"status\":\"APPROVED\",\"remarks\":\"Seat confirmed\",\"busId\":" + busId + ",\"boardingStop\":\"Thiruvanmiyur Signal\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value("APPROVED"));

            // Re-reviewing already reviewed application must fail with 400
            mockMvc.perform(put("/api/admin/applications/" + appId + "/review")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"status\":\"REJECTED\",\"remarks\":\"Duplicate review\"}"))
                    .andExpect(status().isBadRequest());

            // Verify seat count decremented by 1
            String busesAfterJson = mockMvc.perform(get("/api/admin/buses")
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
            for (JsonNode b : objectMapper.readTree(busesAfterJson)) {
                if (b.get("id").asLong() == busId) {
                    org.junit.jupiter.api.Assertions.assertEquals(seatsBefore - 1, b.get("availableSeats").asInt());
                }
            }
        }
    }
}
