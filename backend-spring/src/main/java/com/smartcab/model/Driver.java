package com.smartcab.model;

import jakarta.persistence.*;

@Entity
@Table(name = "drivers")
public class Driver {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String phone;
    private String vehicle;
    private String plate;

    // AVAILABLE, BUSY, OFFLINE
    private String status = "AVAILABLE";
    private Boolean availability = true;

    private Double rating = 5.0;
    private Integer totalRides = 0;

    // Link to User account
    private Long userId;

    public Driver() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getVehicle() { return vehicle; }
    public void setVehicle(String vehicle) { this.vehicle = vehicle; }
    public String getPlate() { return plate; }
    public void setPlate(String plate) { this.plate = plate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Boolean getAvailability() { return availability != null ? availability : "AVAILABLE".equals(status); }
    public void setAvailability(Boolean availability) { this.availability = availability; }
    public Double getRating() { return rating != null ? rating : 5.0; }
    public void setRating(Double rating) { this.rating = rating; }
    public Integer getTotalRides() { return totalRides != null ? totalRides : 0; }
    public void setTotalRides(Integer totalRides) { this.totalRides = totalRides; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
}
