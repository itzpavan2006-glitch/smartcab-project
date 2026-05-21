package com.smartcab.controller;

import com.smartcab.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiController {

    @Autowired
    private AiService aiService;

    // POST AI Smart Driver Assignment
    @PostMapping("/assign-driver")
    public Map<String, Object> assignDriver(@RequestBody Map<String, Long> body) {
        Long rideId = body.get("rideId");
        return aiService.assignSmartDriver(rideId)
                .map(d -> Map.<String, Object>of(
                        "driver_id", d.getId(),
                        "driver_name", d.getName(),
                        "rating", d.getRating(),
                        "vehicle", d.getVehicle(),
                        "plate", d.getPlate()
                ))
                .orElse(Map.of("message", "No available drivers found"));
    }

    // POST AI Fare Prediction
    @PostMapping("/predict-fare")
    public Map<String, Object> predictFare(@RequestBody Map<String, Double> body) {
        double distance = body.getOrDefault("distance", 5.0);
        return aiService.predictFare(distance);
    }

    // GET Route Optimization
    @GetMapping("/route")
    public Map<String, Object> optimizeRoute(@RequestParam String pickup,
                                              @RequestParam String drop,
                                              @RequestParam double distance) {
        return aiService.optimizeRoute(pickup, drop, distance);
    }

    // GET Full AI Analytics
    @GetMapping("/analytics")
    public Map<String, Object> getAnalytics() {
        return aiService.getAnalytics();
    }

    // GET Fraud Detection
    @GetMapping("/fraud")
    public Map<String, Object> detectFraud() {
        return aiService.detectFraud();
    }

    // GET Customer Behavior Analysis
    @GetMapping("/behavior/customer/{id}")
    public Map<String, Object> analyzeCustomer(@PathVariable Long id) {
        return aiService.analyzeCustomer(id);
    }
}
