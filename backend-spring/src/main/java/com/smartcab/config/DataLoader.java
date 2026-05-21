package com.smartcab.config;

import com.smartcab.model.Ride;
import com.smartcab.model.User;
import com.smartcab.model.Driver;
import com.smartcab.repository.DriverRepository;
import com.smartcab.repository.RideRepository;
import com.smartcab.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.lang.reflect.Method;

@Configuration
public class DataLoader {
    private static void invokeIfPresent(Object target, String methodName, Object value) {
        if (target == null || value == null) {
            return;
        }
        try {
            Method method = target.getClass().getMethod(methodName, value.getClass());
            method.invoke(target, value);
        } catch (Exception ignored) {
            // no-op
        }
    }

    private static void linkRideToUser(Ride ride, User customer) {
        if (ride == null || customer == null) {
            return;
        }
        try {
            Class<?> rideClass = ride.getClass();
            Class<?> userClass = customer.getClass();

            Method method = null;
            try {
                method = rideClass.getMethod("setCustomer", userClass);
            } catch (NoSuchMethodException ignored) {
            }
            if (method == null) {
                try {
                    method = rideClass.getMethod("setUser", userClass);
                } catch (NoSuchMethodException ignored) {
                }
            }
            if (method == null) {
                try {
                    method = rideClass.getMethod("setPassenger", userClass);
                } catch (NoSuchMethodException ignored) {
                }
            }
            if (method != null) {
                method.invoke(ride, customer);
                return;
            }

            Object id = null;
            try {
                Method getId = userClass.getMethod("getId");
                id = getId.invoke(customer);
            } catch (Exception ignored) {
            }

            if (id != null) {
                invokeIfPresent(ride, "setCustomerId", id);
                invokeIfPresent(ride, "setUserId", id);
            }
        } catch (Exception ignored) {
            // ignore any reflection errors to keep data loader non-fatal
        }
    }

    @Bean
    CommandLineRunner load(UserRepository users, RideRepository rides, DriverRepository drivers) {
        return args -> {
            BCryptPasswordEncoder enc = new BCryptPasswordEncoder();

            if (users.findByEmail("admin@cab.io").isEmpty()) {
                User admin = new User();
                admin.setName("Admin");
                admin.setEmail("admin@cab.io");
                admin.setPassword(enc.encode("admin123"));
                admin.setRole("ADMIN");
                admin.setToken(java.util.UUID.randomUUID().toString());
                users.save(admin);
            }

            if (users.findByEmail("driver@cab.io").isEmpty()) {
                User driver = new User();
                driver.setName("Driver");
                driver.setEmail("driver@cab.io");
                driver.setPassword(enc.encode("driver123"));
                driver.setRole("DRIVER");
                driver.setToken(java.util.UUID.randomUUID().toString());
                driver = users.save(driver);

                Driver driverProfile = new Driver();
                driverProfile.setName(driver.getName());
                driverProfile.setPhone("9876543210");
                driverProfile.setVehicle("Toyota Etios");
                driverProfile.setPlate("KA 01 AB 1234");
                driverProfile.setStatus("AVAILABLE");
                driverProfile.setAvailability(true);
                driverProfile.setUserId(driver.getId());
                drivers.save(driverProfile);
            } else {
                users.findByEmail("driver@cab.io").ifPresent(driver ->
                        drivers.findByUserId(driver.getId()).orElseGet(() -> {
                            Driver driverProfile = new Driver();
                            driverProfile.setName(driver.getName());
                            driverProfile.setPhone("9876543210");
                            driverProfile.setVehicle("Toyota Etios");
                            driverProfile.setPlate("KA 01 AB 1234");
                            driverProfile.setStatus("AVAILABLE");
                            driverProfile.setAvailability(true);
                            driverProfile.setUserId(driver.getId());
                            return drivers.save(driverProfile);
                        }));
            }

            if (users.findByEmail("user@cab.io").isEmpty()) {
                User customer = new User();
                customer.setName("Customer");
                customer.setEmail("user@cab.io");
                customer.setPassword(enc.encode("user123"));
                customer.setRole("CUSTOMER");
                customer.setToken(java.util.UUID.randomUUID().toString());
                customer = users.save(customer);

                // create a sample ride
                Ride r = new Ride();
                linkRideToUser(r, customer);
                invokeIfPresent(r, "setPickup", "MG Road");
                invokeIfPresent(r, "setDropLocation", "Airport");
                invokeIfPresent(r, "setFare", 350.0d);
                invokeIfPresent(r, "setDistance", 12.5d);
                invokeIfPresent(r, "setStatus", "COMPLETED");
                invokeIfPresent(r, "setRating", 5);
                rides.save(r);
            }
        };
    }
}
