package com.smartcab.service;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.smartcab.model.Driver;
import com.smartcab.model.Ride;
import com.smartcab.repository.DriverRepository;
import com.smartcab.repository.RideRepository;

@Service
public class RideService {

    private static final double RATE_PER_KM = 12.0; // ₹12/km base rate
    private static final double PEAK_MULTIPLIER = 1.5;

    @Autowired
    private RideRepository rideRepository;

    @Autowired
    private DriverRepository driverRepository;

    /** Book a new ride — status = PENDING */
    public Ride bookRide(Long customerId, String customerName,
                         String pickup, String drop, double distance) {
        Ride ride = new Ride();
        ride.setCustomerId(customerId);
        ride.setCustomerName(customerName);
        ride.setPickup(pickup);
        ride.setDropLocation(drop);
        ride.setDistance(distance);
        ride.setFare(calculateFare(distance));
        ride.setStatus("PENDING");
        return rideRepository.save(ride);
    }

    /** Assign a driver — status = ASSIGNED */
    public Ride assignDriver(Long rideId, Long driverId) {
        Objects.requireNonNull(rideId, "rideId must not be null");
        Objects.requireNonNull(driverId, "driverId must not be null");

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        ride.setDriverId(driverId);
        ride.setDriverName(driver.getName());
        ride.setStatus("ASSIGNED");

        driver.setStatus("BUSY");
        driverRepository.save(driver);

        return rideRepository.save(ride);
    }

    /** Driver accepts and starts trip — status = STARTED */

    /** Driver accepts and starts trip — status = STARTED */
    public Ride startTrip(Long rideId) {
        Objects.requireNonNull(rideId, "rideId must not be null");

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));
        ride.setStatus("STARTED");
        return rideRepository.save(ride);
    }

    /** Driver ends trip — status = COMPLETED */
    public Ride endTrip(Long rideId) {
        Objects.requireNonNull(rideId, "rideId must not be null");

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));
        ride.setStatus("COMPLETED");

        // Free up the driver
        if (ride.getDriverId() != null) {
            Long driverId = Objects.requireNonNull(ride.getDriverId());
            driverRepository.findById(driverId).ifPresent(d -> {
                d.setStatus("AVAILABLE");
                d.setTotalRides(d.getTotalRides() + 1);
                driverRepository.save(d);
            });
        }
        return rideRepository.save(ride);
    }

    /** Cancel a ride */
    public Ride cancelRide(Long rideId) {
        Objects.requireNonNull(rideId, "rideId must not be null");

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));
        ride.setStatus("CANCELLED");

        if (ride.getDriverId() != null) {
            Long driverId = Objects.requireNonNull(ride.getDriverId());
            driverRepository.findById(driverId).ifPresent(d -> {
                d.setStatus("AVAILABLE");
                driverRepository.save(d);
            });
        }
        return rideRepository.save(ride);
    }

    public Ride updateStatus(Long rideId, String status) {
        Objects.requireNonNull(rideId, "rideId must not be null");
        Objects.requireNonNull(status, "status must not be null");

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        switch (status) {
            case "ACCEPTED" -> ride.setStatus("ACCEPTED");
            case "DRIVER_ARRIVING" -> ride.setStatus("DRIVER_ARRIVING");
            case "ONGOING" -> ride.setStatus("ONGOING");
            case "STARTED" -> ride.setStatus("STARTED");
            case "COMPLETED" -> {
                ride.setStatus("COMPLETED");
                if (ride.getDriverId() != null) {
                    Long driverId = Objects.requireNonNull(ride.getDriverId());
                    driverRepository.findById(driverId).ifPresent(d -> {
                        d.setStatus("AVAILABLE");
                        d.setAvailability(true);
                        d.setTotalRides(d.getTotalRides() + 1);
                        driverRepository.save(d);
                    });
                }
            }
            case "CANCELLED" -> {
                ride.setStatus("CANCELLED");
                if (ride.getDriverId() != null) {
                    Long driverId = Objects.requireNonNull(ride.getDriverId());
                    driverRepository.findById(driverId).ifPresent(d -> {
                        d.setStatus("AVAILABLE");
                        d.setAvailability(true);
                        driverRepository.save(d);
                    });
                }
            }
            default -> throw new RuntimeException("Invalid ride status");
        }

        return rideRepository.save(ride);
    }

    /** Rate a completed ride and update driver average rating */
    public Ride rateRide(Long rideId, int stars) {
        Objects.requireNonNull(rideId, "rideId must not be null");

        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));
        ride.setRating(stars);
        rideRepository.save(ride);

        if (ride.getDriverId() != null) {
            Long driverId = Objects.requireNonNull(ride.getDriverId());
            driverRepository.findById(driverId).ifPresent(d -> {
                List<Ride> completed = rideRepository.findByDriverIdAndStatus(driverId, "COMPLETED");
                double avg = completed.stream()
                        .filter(r -> r.getRating() != null)
                            .mapToInt(r -> r.getRating())
                        .average().orElse(5.0);
                d.setRating(avg);
                driverRepository.save(d);
            });
        }
        return ride;
    }

    /** fare = distance × rate (₹12/km) */
    public double calculateFare(double distance) {
        return Math.round(distance * RATE_PER_KM * 100.0) / 100.0;
    }

    /** Fare with peak-hour surge */
    public double calculateFareWithSurge(double distance, int hour) {
        double surge = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20)
                ? PEAK_MULTIPLIER : 1.0;
        return Math.round(distance * RATE_PER_KM * surge * 100.0) / 100.0;
    }

    public Optional<Ride> findById(Long id) {
        return id == null ? Optional.empty() : rideRepository.findById(id);
    }
    public List<Ride> findByCustomer(Long id) { return rideRepository.findByCustomerIdOrderByBookedAtDesc(id); }
    public List<Ride> findByDriver(Long id) { return rideRepository.findByDriverIdOrderByBookedAtDesc(id); }
    public List<Ride> findPending() { return rideRepository.findPendingRides(); }
    public List<Ride> findAll() { return rideRepository.findAll(); }
}
