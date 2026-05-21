package com.smartcab.controller;

import com.smartcab.repository.CustomerRepository;
import com.smartcab.repository.DriverRepository;
import com.smartcab.repository.RideRepository;
import com.smartcab.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired private CustomerRepository customerRepository;
    @Autowired private DriverRepository driverRepository;
    @Autowired private RideRepository rideRepository;
    @Autowired private AiService aiService;

    // GET dashboard summary stats
    @GetMapping("/dashboard")
    public Map<String, Object> getDashboard() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("total_customers", customerRepository.count());
        stats.put("total_drivers", driverRepository.count());
        stats.put("available_drivers", driverRepository.findByStatus("AVAILABLE").size());
        stats.put("total_rides", rideRepository.count());
        stats.put("completed_rides", rideRepository.countByStatus("COMPLETED"));
        stats.put("pending_rides", rideRepository.countByStatus("PENDING"));
        stats.put("cancelled_rides", rideRepository.countByStatus("CANCELLED"));
        Double revenue = rideRepository.getTotalRevenue();
        stats.put("total_revenue_inr", revenue != null ? revenue : 0.0);
        return stats;
    }

    // GET AI-powered analytics
    @GetMapping("/analytics")
    public Map<String, Object> getAnalytics() {
        return aiService.getAnalytics();
    }

    // GET fraud detection
    @GetMapping("/fraud")
    public Map<String, Object> getFraud() {
        return aiService.detectFraud();
    }
}
