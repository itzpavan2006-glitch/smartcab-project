package com.smartcab.controller;

import com.smartcab.model.Driver;
import com.smartcab.repository.DriverRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/drivers")
@CrossOrigin(origins = "*")
public class DriverController {

    @Autowired
    private DriverRepository driverRepository;

    // GET all drivers
    @GetMapping
    public List<Driver> getAllDrivers() {
        return driverRepository.findAll();
    }

    // GET available drivers
    @GetMapping("/available")
    public List<Driver> getAvailableDrivers() {
        return driverRepository.findByStatus("AVAILABLE");
    }

    // GET single driver
    @GetMapping("/{id}")
    public ResponseEntity<?> getDriver(@PathVariable long id) {
        return driverRepository.findById(id)
                .map(ResponseEntity::ok)
                .or(() -> driverRepository.findByUserId(id).map(ResponseEntity::ok))
                .orElse(ResponseEntity.notFound().build());
    }

    // POST create driver
    @PostMapping
    public ResponseEntity<?> createDriver(@RequestBody Driver driver) {
        if (driver == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Driver is required"));
        }
        driver.setStatus("AVAILABLE");
        return ResponseEntity.ok(driverRepository.save(driver));
    }

    // PUT update driver
    @PutMapping("/{id}")
    public ResponseEntity<?> updateDriver(@PathVariable long id,
                                           @RequestBody Map<String, Object> body) {
        return driverRepository.findById(id).map(d -> {
            if (body.containsKey("name")) d.setName((String) body.get("name"));
            if (body.containsKey("phone")) d.setPhone((String) body.get("phone"));
            if (body.containsKey("vehicle")) d.setVehicle((String) body.get("vehicle"));
            if (body.containsKey("plate")) d.setPlate((String) body.get("plate"));
            return ResponseEntity.ok(driverRepository.save(d));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/availability")
    public ResponseEntity<?> updateAvailability(@PathVariable long id,
                                                @RequestParam boolean available) {
        return driverRepository.findById(id)
                .or(() -> driverRepository.findByUserId(id))
                .map(d -> {
                    d.setAvailability(available);
                    d.setStatus(available ? "AVAILABLE" : "OFFLINE");
                    return ResponseEntity.ok(driverRepository.save(d));
                }).orElse(ResponseEntity.notFound().build());
    }

    // PUT update driver availability status
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable long id,
                                           @RequestBody Map<String, String> body) {
        String status = body.get("status");
        if (!List.of("AVAILABLE", "BUSY", "OFFLINE").contains(status))
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid status"));

        return driverRepository.findById(id).map(d -> {
            d.setStatus(status);
            return ResponseEntity.ok(driverRepository.save(d));
        }).orElse(ResponseEntity.notFound().build());
    }

    // PUT update driver rating manually
    @PutMapping("/{id}/rating")
    public ResponseEntity<?> updateRating(@PathVariable long id,
                                           @RequestBody Map<String, Double> body) {
        return driverRepository.findById(id).map(d -> {
            d.setRating(body.get("rating"));
            return ResponseEntity.ok(driverRepository.save(d));
        }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE driver
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDriver(@PathVariable long id) {
        if (!driverRepository.existsById(id)) return ResponseEntity.notFound().build();
        driverRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Driver deleted"));
    }
    }
