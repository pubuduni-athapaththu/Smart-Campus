package com.smartcampus.facilities.service;

import com.smartcampus.facilities.dto.ResourceDTO;
import com.smartcampus.facilities.exception.DuplicateResourceException;
import com.smartcampus.facilities.exception.ResourceNotFoundException;
import com.smartcampus.facilities.model.Resource;
import com.smartcampus.facilities.model.ResourceAvailabilityWindow;
import com.smartcampus.facilities.repository.ResourceRepository;
import com.smartcampus.facilities.repository.ResourceSpecification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Business logic for Module A – Facilities & Assets Catalogue.
 * Implemented by: Member 1
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class ResourceService {

    private final ResourceRepository resourceRepository;

    // ── CREATE ────────────────────────────────────────────────────────────────

    @Transactional
    public ResourceDTO.Response createResource(ResourceDTO.Request request,
                                               Long adminId, String adminName) {
        log.info("Creating resource '{}' by {}", request.getName(), adminName);

        if (resourceRepository.existsByNameIgnoreCaseAndDeletedFalse(request.getName())) {
            throw new DuplicateResourceException(
                "A resource named '" + request.getName() + "' already exists.");
        }

        Resource resource = toEntity(request);
        resource.setCreatedById(adminId);
        resource.setCreatedByName(adminName);
        resource.setStatus(request.getStatus() != null
            ? request.getStatus() : Resource.ResourceStatus.ACTIVE);

        Resource saved = resourceRepository.save(resource);
        log.debug("Resource created id={}", saved.getId());
        return toResponse(saved);
    }

    // ── READ – Search with dynamic filter + pagination ────────────────────────

    public ResourceDTO.PagedResponse searchResources(ResourceDTO.SearchParams params,
                                                      int page, int size,
                                                      String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc")
            ? Sort.by(sortBy).descending()
            : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        ResourceSpecification spec = new ResourceSpecification(params);
        Page<Resource> result = resourceRepository.findAll(spec, pageable);

        List<ResourceDTO.Response> content = result.getContent()
            .stream().map(this::toResponse).collect(Collectors.toList());

        return ResourceDTO.PagedResponse.builder()
            .content(content)
            .page(result.getNumber())
            .size(result.getSize())
            .totalElements(result.getTotalElements())
            .totalPages(result.getTotalPages())
            .last(result.isLast())
            .first(result.isFirst())
            .build();
    }

    // ── READ – Single resource ────────────────────────────────────────────────

    public ResourceDTO.Response getById(Long id) {
        return toResponse(findActiveOrThrow(id));
    }

    // ── READ – Active resources summary (for booking dropdowns) ──────────────

    public List<ResourceDTO.Summary> getActiveSummaries() {
        return resourceRepository.findAllActiveForSummary()
            .stream().map(this::toSummary).collect(Collectors.toList());
    }

    // ── UPDATE – Full replace ─────────────────────────────────────────────────

    @Transactional
    public ResourceDTO.Response updateResource(Long id, ResourceDTO.Request request,
                                               String adminName) {
        log.info("Updating resource id={} by {}", id, adminName);
        Resource resource = findActiveOrThrow(id);

        if (!resource.getName().equalsIgnoreCase(request.getName()) &&
            resourceRepository.existsByNameIgnoreCaseExcludingId(request.getName(), id)) {
            throw new DuplicateResourceException(
                "A resource named '" + request.getName() + "' already exists.");
        }

        resource.setName(request.getName());
        resource.setType(request.getType());
        resource.setLocation(request.getLocation());
        resource.setBuilding(request.getBuilding());
        resource.setFloorInfo(request.getFloorInfo());
        resource.setCapacity(request.getCapacity());
        resource.setDescription(request.getDescription());
        resource.setImageUrl(request.getImageUrl());
        resource.setFeatures(request.getFeatures() != null ? request.getFeatures() : List.of());
        if (request.getStatus() != null) resource.setStatus(request.getStatus());

        // Replace availability windows
        resource.getAvailabilityWindows().clear();
        if (request.getAvailabilityWindows() != null) {
            request.getAvailabilityWindows().forEach(w -> {
                ResourceAvailabilityWindow win = ResourceAvailabilityWindow.builder()
                    .resource(resource)
                    .dayOfWeek(w.getDayOfWeek())
                    .startTime(w.getStartTime())
                    .endTime(w.getEndTime())
                    .build();
                resource.getAvailabilityWindows().add(win);
            });
        }

        return toResponse(resourceRepository.save(resource));
    }

    // ── PATCH – Status only ───────────────────────────────────────────────────

    @Transactional
    public ResourceDTO.Response updateStatus(Long id,
                                             ResourceDTO.StatusUpdateRequest request,
                                             String adminName) {
        log.info("Status update resource id={} → {} by {}", id, request.getStatus(), adminName);
        Resource resource = findActiveOrThrow(id);
        resource.setStatus(request.getStatus());
        return toResponse(resourceRepository.save(resource));
    }

    // ── DELETE – Soft ─────────────────────────────────────────────────────────

    @Transactional
    public void deleteResource(Long id, String adminName) {
        log.info("Soft-deleting resource id={} by {}", id, adminName);
        Resource resource = findActiveOrThrow(id);
        resource.setDeleted(true);
        resource.setStatus(Resource.ResourceStatus.DECOMMISSIONED);
        resourceRepository.save(resource);
    }

    // ── Admin Stats ───────────────────────────────────────────────────────────

    public ResourceDTO.StatsResponse getStats() {
        return ResourceDTO.StatsResponse.builder()
            .totalResources(resourceRepository.countByDeletedFalse())
            .totalActive(resourceRepository.countByStatusAndDeletedFalse(Resource.ResourceStatus.ACTIVE))
            .totalOutOfService(resourceRepository.countByStatusAndDeletedFalse(Resource.ResourceStatus.OUT_OF_SERVICE))
            .totalUnderMaintenance(resourceRepository.countByStatusAndDeletedFalse(Resource.ResourceStatus.UNDER_MAINTENANCE))
            .totalDecommissioned(resourceRepository.countByStatusAndDeletedFalse(Resource.ResourceStatus.DECOMMISSIONED))
            .lectureHalls(resourceRepository.countByTypeAndDeletedFalse(Resource.ResourceType.LECTURE_HALL))
            .labs(resourceRepository.countByTypeAndDeletedFalse(Resource.ResourceType.LAB))
            .meetingRooms(resourceRepository.countByTypeAndDeletedFalse(Resource.ResourceType.MEETING_ROOM))
            .equipment(resourceRepository.countByTypeAndDeletedFalse(Resource.ResourceType.EQUIPMENT))
            .build();
    }

    // ── Mapping Helpers ───────────────────────────────────────────────────────

    private Resource findActiveOrThrow(Long id) {
        return resourceRepository.findByIdAndDeletedFalse(id)
            .orElseThrow(() -> new ResourceNotFoundException("Resource not found with id: " + id));
    }

    private Resource toEntity(ResourceDTO.Request r) {
        Resource resource = Resource.builder()
            .name(r.getName()).type(r.getType())
            .location(r.getLocation()).building(r.getBuilding())
            .floorInfo(r.getFloorInfo()).capacity(r.getCapacity())
            .description(r.getDescription()).imageUrl(r.getImageUrl())
            .features(r.getFeatures() != null ? r.getFeatures() : List.of())
            .build();

        if (r.getAvailabilityWindows() != null) {
            r.getAvailabilityWindows().forEach(w -> {
                ResourceAvailabilityWindow win = ResourceAvailabilityWindow.builder()
                    .resource(resource)
                    .dayOfWeek(w.getDayOfWeek())
                    .startTime(w.getStartTime())
                    .endTime(w.getEndTime())
                    .build();
                resource.getAvailabilityWindows().add(win);
            });
        }
        return resource;
    }

    public ResourceDTO.Response toResponse(Resource r) {
        List<ResourceDTO.AvailabilityWindowResponse> windows = r.getAvailabilityWindows() == null
            ? List.of()
            : r.getAvailabilityWindows().stream().map(w ->
                ResourceDTO.AvailabilityWindowResponse.builder()
                    .id(w.getId()).dayOfWeek(w.getDayOfWeek())
                    .startTime(w.getStartTime()).endTime(w.getEndTime())
                    .build()
              ).collect(Collectors.toList());

        return ResourceDTO.Response.builder()
            .id(r.getId()).name(r.getName()).type(r.getType())
            .location(r.getLocation()).building(r.getBuilding())
            .floorInfo(r.getFloorInfo()).capacity(r.getCapacity())
            .description(r.getDescription()).status(r.getStatus())
            .imageUrl(r.getImageUrl()).features(r.getFeatures())
            .availabilityWindows(windows)
            .createdByName(r.getCreatedByName())
            .createdAt(r.getCreatedAt()).updatedAt(r.getUpdatedAt())
            .build();
    }

    private ResourceDTO.Summary toSummary(Resource r) {
        return ResourceDTO.Summary.builder()
            .id(r.getId()).name(r.getName()).type(r.getType())
            .building(r.getBuilding()).location(r.getLocation())
            .capacity(r.getCapacity()).status(r.getStatus())
            .build();
    }
}
