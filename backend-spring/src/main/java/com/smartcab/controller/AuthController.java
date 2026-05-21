package com.smartcab.controller;

import com.smartcab.model.User;
import com.smartcab.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> body) {
        String email = (String) body.get("email");
        String password = (String) body.get("password");
        if (email == null || password == null) return ResponseEntity.badRequest().body(Map.of("message", "Missing fields"));

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.status(400).body(Map.of("message", "Email already exists"));
        }

        User u = new User();
        u.setName((String) body.getOrDefault("name", ""));
        u.setEmail(email);
        u.setPhone((String) body.getOrDefault("phone", ""));
        u.setPassword(encoder.encode(password));
        u.setRole((String) body.getOrDefault("role", "CUSTOMER"));
        u.setVehicle((String) body.getOrDefault("vehicle", null));
        u.setPlate((String) body.getOrDefault("plate", null));
        u.setToken(UUID.randomUUID().toString());

        User saved = userRepository.save(u);

        return ResponseEntity.ok(Map.of(
                "token", saved.getToken(),
                "userId", saved.getId(),
                "name", saved.getName(),
                "role", saved.getRole()
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, Object> body) {
        String email = (String) body.get("email");
        String password = (String) body.get("password");
        if (email == null || password == null) return ResponseEntity.badRequest().body(Map.of("message", "Missing fields"));

        Optional<User> ou = userRepository.findByEmail(email);
        if (ou.isEmpty()) return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        User u = ou.get();
        if (!encoder.matches(password, u.getPassword())) return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));

        u.setToken(UUID.randomUUID().toString());
        userRepository.save(u);

        return ResponseEntity.ok(Map.of(
                "token", u.getToken(),
                "userId", u.getId(),
                "name", u.getName(),
                "role", u.getRole()
        ));
    }
}
