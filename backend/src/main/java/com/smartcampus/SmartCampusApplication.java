package com.smartcampus;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Smart Campus Operations Hub – Main Application
 * IT3030 PAF Assignment 2026 – Semester 1
 *
 * Team Contribution Map:
 *   Member 1 → Module A: Facilities & Assets Catalogue
 *   Member 2 → Module B: Booking Management
 *   Member 3 → Module C: Maintenance & Incident Ticketing
 *   Member 4 → Module D & E: Notifications + OAuth2 / Roles
 */
@SpringBootApplication
@EnableJpaAuditing
public class SmartCampusApplication {
    public static void main(String[] args) {
        SpringApplication.run(SmartCampusApplication.class, args);
    }
}
