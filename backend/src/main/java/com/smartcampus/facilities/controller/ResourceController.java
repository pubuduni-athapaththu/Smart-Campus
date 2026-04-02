package com.smartcampus.facilities.controller;

import com.smartcampus.facilities.dto.ResourceDTO;
import com.smartcampus.facilities.model.Resource;
import com.smartcampus.facilities.service.ResourceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller – Module A: Facilities & Assets Catalogue
 * Implemented by: Member 1
 *
 * Base URL: /api/resources
 *
 * Endpoints:
 *   GET    /api/resources              – Search/filter (authenticated)
 *   GET    /api/resources/stats        – Admin stats
 *   GET    /api/resources/summaries    – Light list for booking dropdowns
 *   GET    /api/resources/{id}         – Get single resource
 *   POST   /api/resources              – Create (ADMIN)
 *   PUT    /api/resources/{id}         – Full update (ADMIN)
 *   PATCH  /api/resources/{id}/status  – Status change (ADMIN)
 *   DELETE /api/resources/{id}         – Soft delete (ADMIN)
 */
@RestController
@RequestMapping("/resources")
@RequiredArgsConstructor
public class ResourceController {

    private final ResourceService resourceService;

    // ── GET /resources ────────────────────────────────────────────────────────
    /**
     * Search and filter resources with pagination.
     * Query params: type, location, building, minCapacity, status, keyword, feature
     *               page (0), size (10), sortBy (name), sortDir (asc)
     */
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ResourceDTO.PagedResponse> searchResources(
            @RequestParam(required = false) Resource.ResourceType type,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String building,
            @RequestParam(required = false) Integer minCapacity,
            @RequestParam(required = false) Resource.ResourceStatus status,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String feature,
            @RequestParam(defaultValue = "0")    int page,
            @RequestParam(defaultValue = "12")   int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc")  String sortDir
    ) {
        ResourceDTO.SearchParams params =
            new ResourceDTO.SearchParams(type, location, building, minCapacity, status, keyword, feature);
        return ResponseEntity.ok(
            resourceService.searchResources(params, page, size, sortBy, sortDir));
    }

    // ── GET /resources/stats ──────────────────────────────────────────────────
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResourceDTO.StatsResponse> getStats() {
        return ResponseEntity.ok(resourceService.getStats());
    }

    // ── GET /resources/summaries ──────────────────────────────────────────────
    /** Lightweight list used by Member 2 for booking resource selection. */
    @GetMapping("/summaries")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<ResourceDTO.Summary>> getSummaries() {
        return ResponseEntity.ok(resourceService.getActiveSummaries());
    }

    // ── GET /resources/{id} ───────────────────────────────────────────────────
    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ResourceDTO.Response> getById(@PathVariable Long id) {
        return ResponseEntity.ok(resourceService.getById(id));
    }

    // ── POST /resources ───────────────────────────────────────────────────────
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResourceDTO.Response> create(
            @Valid @RequestBody ResourceDTO.Request request,
            @AuthenticationPrincipal Jwt jwt) {

        Long adminId     = Long.parseLong(jwt.getSubject());
        String adminName = jwt.getClaimAsString("name");
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(resourceService.createResource(request, adminId, adminName));
    }

    // ── PUT /resources/{id} ───────────────────────────────────────────────────
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResourceDTO.Response> update(
            @PathVariable Long id,
            @Valid @RequestBody ResourceDTO.Request request,
            @AuthenticationPrincipal Jwt jwt) {

        String adminName = jwt.getClaimAsString("name");
        return ResponseEntity.ok(resourceService.updateResource(id, request, adminName));
    }

    // ── PATCH /resources/{id}/status ─────────────────────────────────────────
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResourceDTO.Response> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ResourceDTO.StatusUpdateRequest request,
            @AuthenticationPrincipal Jwt jwt) {

        String adminName = jwt.getClaimAsString("name");
        return ResponseEntity.ok(resourceService.updateStatus(id, request, adminName));
    }

    // ── DELETE /resources/{id} ────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {

        String adminName = jwt.getClaimAsString("name");
        resourceService.deleteResource(id, adminName);
        return ResponseEntity.ok(Map.of("message", "Resource decommissioned successfully"));
    }
}
