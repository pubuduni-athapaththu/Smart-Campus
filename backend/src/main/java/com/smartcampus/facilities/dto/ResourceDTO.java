package com.smartcampus.facilities.dto;

import com.smartcampus.facilities.model.Resource;
import com.smartcampus.facilities.model.ResourceAvailabilityWindow;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

/**
 * Data Transfer Objects for Resource API.
 * Implemented by: Member 1
 */
public class ResourceDTO {

    // ── Create / Update Request ───────────────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Request {

        @NotBlank(message = "Resource name is required")
        @Size(min = 2, max = 150)
        private String name;

        @NotNull(message = "Resource type is required")
        private Resource.ResourceType type;

        @NotBlank(message = "Location is required")
        private String location;

        @NotBlank(message = "Building is required")
        private String building;

        private String floorInfo;

        @Min(value = 1, message = "Capacity must be at least 1")
        private Integer capacity;

        @Size(max = 2000)
        private String description;

        private Resource.ResourceStatus status;

        private String imageUrl;

        @Valid
        private List<AvailabilityWindowRequest> availabilityWindows;

        private List<String> features;
    }

    // ── Availability Window Sub-Request ──────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AvailabilityWindowRequest {
        @NotNull
        private ResourceAvailabilityWindow.DayOfWeek dayOfWeek;
        @NotNull
        private LocalTime startTime;
        @NotNull
        private LocalTime endTime;
    }

    // ── Full Response ─────────────────────────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Response {
        private Long id;
        private String name;
        private Resource.ResourceType type;
        private String location;
        private String building;
        private String floorInfo;
        private Integer capacity;
        private String description;
        private Resource.ResourceStatus status;
        private String imageUrl;
        private List<AvailabilityWindowResponse> availabilityWindows;
        private List<String> features;
        private String createdByName;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    // ── Availability Window Sub-Response ─────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class AvailabilityWindowResponse {
        private Long id;
        private ResourceAvailabilityWindow.DayOfWeek dayOfWeek;
        private LocalTime startTime;
        private LocalTime endTime;
    }

    // ── Summary (lightweight for booking dropdowns) ───────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Summary {
        private Long id;
        private String name;
        private Resource.ResourceType type;
        private String building;
        private String location;
        private Integer capacity;
        private Resource.ResourceStatus status;
    }

    // ── Search / Filter Parameters ────────────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor
    public static class SearchParams {
        private Resource.ResourceType type;
        private String location;
        private String building;
        private Integer minCapacity;
        private Resource.ResourceStatus status;
        private String keyword;
        private String feature;
    }

    // ── Paginated Response Wrapper ────────────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class PagedResponse {
        private List<Response> content;
        private int page;
        private int size;
        private long totalElements;
        private int totalPages;
        private boolean last;
        private boolean first;
    }

    // ── Admin Stats ───────────────────────────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class StatsResponse {
        private long totalResources;
        private long totalActive;
        private long totalOutOfService;
        private long totalUnderMaintenance;
        private long totalDecommissioned;
        // By type
        private long lectureHalls;
        private long labs;
        private long meetingRooms;
        private long equipment;
        private long otherTypes;
    }

    // ── Status Patch Request ──────────────────────────────────────────────────
    @Data @NoArgsConstructor @AllArgsConstructor
    public static class StatusUpdateRequest {
        @NotNull(message = "Status is required")
        private Resource.ResourceStatus status;
        private String reason;
    }
}
