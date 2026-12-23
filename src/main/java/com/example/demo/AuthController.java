package com.example.demo;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private record UserAccount(String role, String passwordHash, String totpSecret) {}

    // Demo accounts hashed via PasswordCheck.hash(...) at startup
    private static final Map<String, UserAccount> USERS = Map.of(
        "admin@example.com", new UserAccount(
            "Admin",
            PasswordCheck.hash("password123"),
            "JBSWY3DPEHPK3PXP"
        ),
        "resident@example.com", new UserAccount(
            "Resident",
            PasswordCheck.hash("user1234"),
            "KRSXG5CTMVRXEZLU"
        )
    );

    public record LoginRequest(String email, String password) {}

    @PostMapping("/login")
    public ResponseEntity login(@RequestBody LoginRequest req) {
        if (req == null || req.email() == null || req.password() == null) {
            return ResponseEntity.badRequest()
                .body(Map.of("ok", false, "error", "Email and password are required."));
        }

        String normalizedEmail = req.email().trim().toLowerCase();
        UserAccount user = USERS.get(normalizedEmail);

        if (user == null || !PasswordCheck.verify(req.password(), user.passwordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("ok", false, "error", "Invalid email or password."));
        }

        return ResponseEntity.ok(Map.of(
            "ok", true,
            "email", normalizedEmail,
            "role", user.role(),
            "totpSecret", user.totpSecret()
        ));
    }
}