package com.smartcab.controller;

import com.smartcab.model.Customer;
import com.smartcab.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "*")
public class CustomerController {

    @Autowired
    private CustomerRepository customerRepository;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    // GET all customers
    @GetMapping
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    // GET single customer
    @GetMapping("/{id}")
    public ResponseEntity<?> getCustomer(@PathVariable long id) {
        return customerRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST register customer
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");
        if (isBlank(email) || isBlank(password))
            return ResponseEntity.badRequest().body(Map.of("message", "Email and password required"));

        email = email.trim().toLowerCase();
        password = password.trim();

        if (customerRepository.existsByEmail(email))
            return ResponseEntity.badRequest().body(Map.of("message", "Email already registered"));

        Customer c = new Customer();
        c.setName(body.getOrDefault("name", "").trim());
        c.setEmail(email);
        c.setPhone(body.getOrDefault("phone", "").trim());
        c.setPassword(encoder.encode(password));
        c.setToken(UUID.randomUUID().toString());
        Customer saved = customerRepository.save(c);

        return ResponseEntity.ok(Map.of(
                "message", "Registered successfully",
                "customerId", saved.getId(),
                "name", saved.getName(),
                "token", saved.getToken()
        ));
    }

    // POST login customer
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");
        if (isBlank(email) || isBlank(password))
            return ResponseEntity.badRequest().body(Map.of("message", "Email and password required"));

        email = email.trim().toLowerCase();
        final String passwordTrimmed = password.trim();

        return customerRepository.findByEmail(email)
                .filter(c -> c.getPassword() != null && encoder.matches(passwordTrimmed, c.getPassword()))
                .map(c -> {
                    c.setToken(UUID.randomUUID().toString());
                    customerRepository.save(c);
                    return ResponseEntity.ok(Map.<String, Object>of(
                            "customerId", c.getId(),
                            "name", c.getName(),
                            "token", c.getToken()
                    ));
                })
                .orElse(ResponseEntity.status(401).body(Map.of("message", "Invalid credentials")));
    }

    // PUT update customer
    @PutMapping("/{id}")
    public ResponseEntity<?> updateCustomer(@PathVariable long id,
                                             @RequestBody Map<String, String> body) {
        return customerRepository.findById(id)
                .map(c -> {
                    if (body.containsKey("name") && body.get("name") != null) c.setName(body.get("name").trim());
                    if (body.containsKey("phone") && body.get("phone") != null) c.setPhone(body.get("phone").trim());
                    Customer saved = customerRepository.save(c);
                    Map<String, Object> response = new HashMap<>();
                    response.put("customerId", saved.getId());
                    response.put("name", saved.getName());
                    response.put("email", saved.getEmail());
                    response.put("phone", saved.getPhone());
                    response.put("token", saved.getToken());
                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE customer
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCustomer(@PathVariable long id) {
        if (!customerRepository.existsById(id)) return ResponseEntity.notFound().build();
        customerRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Customer deleted"));
    }
}
