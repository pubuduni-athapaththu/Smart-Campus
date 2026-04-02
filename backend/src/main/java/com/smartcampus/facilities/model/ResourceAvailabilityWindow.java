package com.smartcampus.facilities.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalTime;

/**
 * Availability window for a resource (day + time range).
 * Maps to resource_availability_windows table.
 *
 * Implemented by: Member 1
 */
@Entity
@Table(name = "resource_availability_windows")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResourceAvailabilityWindow {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resource_id", nullable = false)
    @ToString.Exclude
    private Resource resource;

    @Enumerated(EnumType.STRING)
    @Column(name = "day_of_week", nullable = false, length = 10)
    private DayOfWeek dayOfWeek;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    public enum DayOfWeek {
        MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY
    }
}
