package com.smartcab.repository;

import com.smartcab.model.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<Driver, Long> {
    List<Driver> findByStatus(String status);
    Optional<Driver> findByUserId(Long userId);

    @Query("SELECT d FROM Driver d WHERE d.status = 'AVAILABLE' ORDER BY d.rating DESC")
    List<Driver> findAvailableDriversOrderByRating();
}
