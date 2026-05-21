package com.smartcab.controller;

import com.smartcab.model.Ride;
import com.smartcab.repository.RideRepository;
import com.smartcab.service.AiService;
import com.smartcab.service.RideService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.lang.NonNull;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rides")
@CrossOrigin(origins = "*")
public class RideController {

    @Autowired
    private RideService rideService;

    @Autowired
    private AiService aiService;

    @Autowired
    private RideRepository rideRepository;

    // GET all rides
    @GetMapping
    public List<Ride> getAllRides() {
        return rideService.findAll();
    }

    // GET pending rides
    @GetMapping("/pending")
    public List<Ride> getPendingRides() {
        return rideService.findPending();
    }

    // GET rides by customer
    @GetMapping("/customer/{id}")
    public List<Ride> getRidesByCustomer(@PathVariable Long id) {
        return rideService.findByCustomer(id);
    }

    // GET rides by driver
    @GetMapping("/driver/{id}")
    public List<Ride> getRidesByDriver(@PathVariable Long id) {
        return rideService.findByDriver(id);
    }

    // POST book a ride
    @PostMapping("/book")
    public ResponseEntity<?> bookRide(@RequestBody Map<String, Object> body) {
        try {
            Long customerId = Long.valueOf(body.get("customerId").toString());
            String customerName = (String) body.getOrDefault("customerName", "Customer");
            String pickup = (String) body.get("pickup");
            String drop = (String) body.getOrDefault("drop", body.get("dropLocation"));
            double distance = Double.parseDouble(body.get("distance").toString());

            Ride ride = rideService.bookRide(customerId, customerName, pickup, drop, distance);
            return ResponseEntity.ok(ride);
        } catch (NumberFormatException | NullPointerException | ClassCastException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // PUT assign driver to ride
    @PutMapping("/{id}/assign")
    public ResponseEntity<?> assignDriver(@PathVariable Long id,
                                           @RequestBody Map<String, Long> body) {
        try {
            return ResponseEntity.ok(rideService.assignDriver(id, body.get("driverId")));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // PUT AI auto-assign driver
    @PutMapping("/{id}/ai-assign")
    public ResponseEntity<?> aiAssign(@PathVariable Long id) {
        return aiService.assignSmartDriver(id).<ResponseEntity<?>>map(driver ->
                ResponseEntity.ok(rideService.assignDriver(id, driver.getId()))
        ).orElse(ResponseEntity.badRequest().body(Map.of("message", "No available drivers")));
    }

    // PUT start trip
    @PutMapping("/{id}/start")
    public ResponseEntity<?> startTrip(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(rideService.startTrip(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // PUT end trip
    @PutMapping("/{id}/end")
    public ResponseEntity<?> endTrip(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(rideService.endTrip(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // PUT cancel ride
    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelRide(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(rideService.cancelRide(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/status/{id}")
    public ResponseEntity<?> updateRideStatus(@PathVariable Long id,
                                              @RequestParam String status) {
        try {
            return ResponseEntity.ok(rideService.updateStatus(id, status));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/rate/{id}")
    public ResponseEntity<?> rateRideByQuery(@PathVariable Long id,
                                             @RequestParam int rating) {
        try {
            return ResponseEntity.ok(rideService.rateRide(id, rating));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/ai/fare-estimate")
    public Map<String, Object> fareEstimate(@RequestParam double distance) {
        return Map.of("estimatedFare", rideService.calculateFareWithSurge(
                distance,
                java.time.ZonedDateTime.now(java.time.ZoneId.of("Asia/Kolkata")).getHour()
        ));
    }

    @GetMapping("/ai/route-hint")
    public Map<String, Object> routeHint(@RequestParam(required = false) Double dropLat,
                                         @RequestParam(required = false) Double dropLng) {
        return Map.of("hint", "Fastest route selected using current demo traffic conditions.");
    }

    // POST rate a completed ride
    @PostMapping("/{id}/rate")
    public ResponseEntity<?> rateRide(@PathVariable Long id,
                                       @RequestBody Map<String, Integer> body) {
        try {
            return ResponseEntity.ok(rideService.rateRide(id, body.get("stars")));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // DELETE ride
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRide(@PathVariable @NonNull Long id) {
        if (!rideRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        rideRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Ride deleted"));
    }
}
