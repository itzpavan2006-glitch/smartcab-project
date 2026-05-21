package com.smartcab.service;

import com.smartcab.model.Driver;
import com.smartcab.model.Ride;
import com.smartcab.repository.DriverRepository;
import com.smartcab.repository.RideRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.*;

@Service
public class AiService {

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private RideRepository rideRepository;

    // ─────────────────────────────────────────────────────────
    // 1. AI Smart Driver Assignment
    // Scores available drivers by rating + inverse of totalRides (less busy = better)
    // ─────────────────────────────────────────────────────────
    public Optional<Driver> assignSmartDriver(Long rideId) {
        List<Driver> available = driverRepository.findAvailableDriversOrderByRating();
        if (available.isEmpty()) return Optional.empty();

        // Score = rating * 2 - (totalRides / 100) → higher is better, prefer high rating & less busy
        return available.stream().max(Comparator.comparingDouble(d ->
                (d.getRating() * 2.0) - (d.getTotalRides() / 100.0)
        ));
    }

    // ─────────────────────────────────────────────────────────
    // 2. AI Fare Prediction
    // Considers distance, peak hour, historical demand
    // ─────────────────────────────────────────────────────────
    public Map<String, Object> predictFare(double distance) {
        int hour = ZonedDateTime.now(ZoneId.of("Asia/Kolkata")).getHour();
        boolean isPeak = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20);
        double rate = 12.0;
        double surge = isPeak ? 1.5 : 1.0;
        double base = distance * rate;
        double predicted = Math.round(base * surge * 100.0) / 100.0;

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("distance_km", distance);
        result.put("base_fare", Math.round(base * 100.0) / 100.0);
        result.put("surge_multiplier", surge);
        result.put("predicted_fare", predicted);
        result.put("is_peak_hour", isPeak);
        result.put("current_hour", hour);
        return result;
    }

    // ─────────────────────────────────────────────────────────
    // 3. AI Route Optimization
    // Estimates travel time based on avg speed + traffic
    // ─────────────────────────────────────────────────────────
    public Map<String, Object> optimizeRoute(String pickup, String drop, double distance) {
        int hour = ZonedDateTime.now(ZoneId.of("Asia/Kolkata")).getHour();
        boolean traffic = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20);
        double avgSpeedKmh = traffic ? 25.0 : 45.0;
        double estimatedMinutes = (distance / avgSpeedKmh) * 60.0;
        String condition = traffic ? "HEAVY" : "NORMAL";

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("pickup", pickup);
        result.put("drop", drop);
        result.put("distance_km", distance);
        result.put("estimated_minutes", Math.round(estimatedMinutes));
        result.put("traffic_condition", condition);
        result.put("recommended_route", "Shortest route via main highway");
        return result;
    }

    // ─────────────────────────────────────────────────────────
    // 4. AI Fraud & Anomaly Detection
    // Flags rides with extreme fare or distance
    // ─────────────────────────────────────────────────────────
    public Map<String, Object> detectFraud() {
        List<Ride> anomalies = rideRepository.findAnomalousRides();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("anomalous_rides_count", anomalies.size());
        result.put("anomalous_rides", anomalies.stream().map(r -> Map.of(
                "id", r.getId(),
                "distance", r.getDistance(),
                "fare", r.getFare(),
                "status", r.getStatus()
        )).toList());
        result.put("fraud_risk", anomalies.size() > 5 ? "HIGH" : anomalies.size() > 2 ? "MEDIUM" : "LOW");
        return result;
    }

    // ─────────────────────────────────────────────────────────
    // 5. AI Analytics Dashboard
    // ─────────────────────────────────────────────────────────
    public Map<String, Object> getAnalytics() {
        long totalRides = rideRepository.count();
        long completed = rideRepository.countByStatus("COMPLETED");
        long cancelled = rideRepository.countByStatus("CANCELLED");
        long pending = rideRepository.countByStatus("PENDING");
        long started = rideRepository.countByStatus("STARTED");
        Double revenue = rideRepository.getTotalRevenue();

        List<Driver> topDrivers = driverRepository.findAvailableDriversOrderByRating();
        List<Map<String, Object>> driverStats = topDrivers.stream().limit(5).map(d ->
                Map.<String, Object>of(
                        "name", d.getName(),
                        "rating", d.getRating(),
                        "totalRides", d.getTotalRides(),
                        "status", d.getStatus()
                )
        ).toList();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("total_rides", totalRides);
        result.put("completed_rides", completed);
        result.put("cancelled_rides", cancelled);
        result.put("pending_rides", pending);
        result.put("active_rides", started);
        result.put("total_revenue_inr", revenue != null ? revenue : 0.0);
        result.put("completion_rate_pct", totalRides > 0 ? Math.round((completed * 100.0) / totalRides) : 0);
        result.put("top_drivers", driverStats);
        return result;
    }

    // ─────────────────────────────────────────────────────────
    // 6. Behavior Analysis — cancellation rate per customer
    // ─────────────────────────────────────────────────────────
    public Map<String, Object> analyzeCustomer(Long customerId) {
        List<Ride> rides = rideRepository.findByCustomerIdOrderByBookedAtDesc(customerId);
        long total = rides.size();
        long cancelled = rides.stream().filter(r -> "CANCELLED".equals(r.getStatus())).count();
        double avgRating = rides.stream().filter(r -> r.getRating() != null)
                .mapToInt(Ride::getRating).average().orElse(0.0);
        double cancelRate = total > 0 ? (cancelled * 100.0) / total : 0.0;

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("customer_id", customerId);
        result.put("total_rides", total);
        result.put("cancellations", cancelled);
        result.put("cancellation_rate_pct", Math.round(cancelRate));
        result.put("avg_rating_given", Math.round(avgRating * 10.0) / 10.0);
        result.put("risk_level", cancelRate > 40 ? "HIGH" : cancelRate > 20 ? "MEDIUM" : "LOW");
        return result;
    }
}
