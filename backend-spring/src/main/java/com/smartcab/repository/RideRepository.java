package com.smartcab.repository;

import com.smartcab.model.Ride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface RideRepository extends JpaRepository<Ride, Long> {
    List<Ride> findByCustomerIdOrderByBookedAtDesc(Long customerId);
    List<Ride> findByDriverIdOrderByBookedAtDesc(Long driverId);
    List<Ride> findByStatus(String status);
    List<Ride> findByDriverIdAndStatus(Long driverId, String status);

    long countByStatus(String status);
    long countByBookedAtBetween(Instant start, Instant end);

    @Query("SELECT SUM(r.fare) FROM Ride r WHERE r.status = 'COMPLETED'")
    Double getTotalRevenue();

    @Query("SELECT r FROM Ride r WHERE r.status = 'PENDING' ORDER BY r.bookedAt ASC")
    List<Ride> findPendingRides();

    @Query("SELECT r FROM Ride r WHERE r.fare > 1500 OR r.distance > 150")
    List<Ride> findAnomalousRides();
}
