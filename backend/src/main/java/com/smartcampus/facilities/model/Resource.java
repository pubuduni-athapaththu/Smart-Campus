package com.smartcampus.facilities.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Resource – Bookable campus asset.
 * Maps to the `resources` table in MySQL.
 *
 * Implemented by: Member 1
 */
@Entity
@Table(name = "resources",
       uniqueConstraints = @UniqueConstraint(name = "uq_resource_name", columnNames = "name"),
       indexes = {
           @Index(name = "idx_resources_type",     columnList = "type"),
           @Index(name = "idx_resources_status",   columnList = "status"),
           @Index(name = "idx_resources_building", columnList = "building"),
           @Index(name = "idx_resources_deleted",  columnList = "is_deleted")
       })
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Resource name is required")
    @Size(min = 2, max = 150, message = "Name must be between 2 and 150 characters")
    @Column(nullable = false, length = 150)
    private String name;

    @NotNull(message = "Resource type is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ResourceType type;

    @NotBlank(message = "Location is required")
    @Column(nullable = false, length = 200)
    private String location;

    @NotBlank(message = "Building is required")
    @Column(nullable = false, length = 150)
    private String building;

    @Column(name = "floor_info", length = 100)
    private String floorInfo;

    @Min(value = 1, message = "Capacity must be at least 1")
    @Column
    private Integer capacity;

    @Size(max = 2000, message = "Description cannot exceed 2000 characters")
    @Column(columnDefinition = "TEXT")
    private String description;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 25)
    @Builder.Default
    private ResourceStatus status = ResourceStatus.ACTIVE;

    @Column(name = "image_url", length = 512)
    private String imageUrl;

    /** Admin user who created this resource */
    @Column(name = "created_by")
    private Long createdById;

    @Column(name = "created_by_name", length = 255)
    private String createdByName;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    /** Soft delete – never hard-delete resources */
    @Column(name = "is_deleted", nullable = false)
    @Builder.Default
    private boolean deleted = false;

    // ── Relationships ─────────────────────────────────────────────────────────

    @OneToMany(mappedBy = "resource", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<ResourceAvailabilityWindow> availabilityWindows = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "resource_features",
                     joinColumns = @JoinColumn(name = "resource_id"))
    @Column(name = "feature", length = 80)
    @Builder.Default
    private List<String> features = new ArrayList<>();

    // ── Enum Definitions ─────────────────────────────────────────────────────

    public enum ResourceType {
        LECTURE_HALL, LAB, MEETING_ROOM, EQUIPMENT,
        SPORTS_FACILITY, LIBRARY_ROOM, AUDITORIUM
    }

    public enum ResourceStatus {
        ACTIVE, OUT_OF_SERVICE, UNDER_MAINTENANCE, DECOMMISSIONED
    }
}
