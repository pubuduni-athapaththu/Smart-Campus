package com.smartcampus.facilities.service;

import com.smartcampus.facilities.dto.ResourceDTO;
import com.smartcampus.facilities.exception.DuplicateResourceException;
import com.smartcampus.facilities.exception.ResourceNotFoundException;
import com.smartcampus.facilities.model.Resource;
import com.smartcampus.facilities.repository.ResourceRepository;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;

import java.util.*;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for ResourceService (Member 1).
 * Covers all CRUD operations and business rules.
 */
@ExtendWith(MockitoExtension.class)
class ResourceServiceTest {

    @Mock  private ResourceRepository resourceRepository;
    @InjectMocks private ResourceService resourceService;

    private ResourceDTO.Request validRequest;
    private Resource sampleResource;

    @BeforeEach
    void setUp() {
        validRequest = ResourceDTO.Request.builder()
            .name("Computer Lab B101")
            .type(Resource.ResourceType.LAB)
            .location("Block B").building("Engineering Building")
            .floorInfo("1st Floor").capacity(40)
            .description("40-workstation computer lab")
            .features(List.of("COMPUTERS", "AC", "PROJECTOR"))
            .build();

        sampleResource = Resource.builder()
            .id(1L).name("Computer Lab B101")
            .type(Resource.ResourceType.LAB)
            .location("Block B").building("Engineering Building")
            .capacity(40).status(Resource.ResourceStatus.ACTIVE)
            .features(List.of("COMPUTERS", "AC")).deleted(false)
            .build();
    }

    // ── CREATE tests ──────────────────────────────────────────────────────────

    @Test
    @DisplayName("createResource – succeeds when name is unique")
    void createResource_success() {
        when(resourceRepository.existsByNameIgnoreCaseAndDeletedFalse("Computer Lab B101"))
            .thenReturn(false);
        when(resourceRepository.save(any(Resource.class))).thenReturn(sampleResource);

        ResourceDTO.Response response = resourceService.createResource(validRequest, 1L, "Admin");

        assertThat(response).isNotNull();
        assertThat(response.getName()).isEqualTo("Computer Lab B101");
        assertThat(response.getType()).isEqualTo(Resource.ResourceType.LAB);
        verify(resourceRepository).save(any(Resource.class));
    }

    @Test
    @DisplayName("createResource – throws DuplicateResourceException when name exists")
    void createResource_duplicate() {
        when(resourceRepository.existsByNameIgnoreCaseAndDeletedFalse("Computer Lab B101"))
            .thenReturn(true);

        assertThatThrownBy(() -> resourceService.createResource(validRequest, 1L, "Admin"))
            .isInstanceOf(DuplicateResourceException.class)
            .hasMessageContaining("Computer Lab B101");

        verify(resourceRepository, never()).save(any());
    }

    @Test
    @DisplayName("createResource – defaults status to ACTIVE when not provided")
    void createResource_defaultsStatusToActive() {
        when(resourceRepository.existsByNameIgnoreCaseAndDeletedFalse(any())).thenReturn(false);
        when(resourceRepository.save(any(Resource.class))).thenAnswer(inv -> {
            Resource r = inv.getArgument(0);
            assertThat(r.getStatus()).isEqualTo(Resource.ResourceStatus.ACTIVE);
            return sampleResource;
        });
        resourceService.createResource(validRequest, 1L, "Admin");
    }

    // ── READ tests ────────────────────────────────────────────────────────────

    @Test
    @DisplayName("getById – returns resource when found")
    void getById_found() {
        when(resourceRepository.findByIdAndDeletedFalse(1L))
            .thenReturn(Optional.of(sampleResource));

        ResourceDTO.Response response = resourceService.getById(1L);

        assertThat(response.getId()).isEqualTo(1L);
        assertThat(response.getStatus()).isEqualTo(Resource.ResourceStatus.ACTIVE);
    }

    @Test
    @DisplayName("getById – throws ResourceNotFoundException when missing")
    void getById_notFound() {
        when(resourceRepository.findByIdAndDeletedFalse(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> resourceService.getById(99L))
            .isInstanceOf(ResourceNotFoundException.class)
            .hasMessageContaining("99");
    }

    // ── UPDATE tests ──────────────────────────────────────────────────────────

    @Test
    @DisplayName("updateResource – succeeds with same name")
    void updateResource_sameName() {
        when(resourceRepository.findByIdAndDeletedFalse(1L))
            .thenReturn(Optional.of(sampleResource));
        when(resourceRepository.save(any(Resource.class))).thenReturn(sampleResource);

        ResourceDTO.Response result = resourceService.updateResource(1L, validRequest, "Admin");
        assertThat(result).isNotNull();
    }

    @Test
    @DisplayName("updateResource – throws DuplicateResourceException on conflicting name")
    void updateResource_duplicateName() {
        sampleResource.setName("Old Name");
        when(resourceRepository.findByIdAndDeletedFalse(1L))
            .thenReturn(Optional.of(sampleResource));
        when(resourceRepository.existsByNameIgnoreCaseExcludingId("Computer Lab B101", 1L))
            .thenReturn(true);

        assertThatThrownBy(() -> resourceService.updateResource(1L, validRequest, "Admin"))
            .isInstanceOf(DuplicateResourceException.class);
    }

    // ── STATUS PATCH tests ────────────────────────────────────────────────────

    @Test
    @DisplayName("updateStatus – correctly changes resource status")
    void updateStatus_success() {
        when(resourceRepository.findByIdAndDeletedFalse(1L))
            .thenReturn(Optional.of(sampleResource));
        when(resourceRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        ResourceDTO.StatusUpdateRequest req = new ResourceDTO.StatusUpdateRequest(
            Resource.ResourceStatus.OUT_OF_SERVICE, "Broken projector");

        resourceService.updateStatus(1L, req, "Admin");

        assertThat(sampleResource.getStatus()).isEqualTo(Resource.ResourceStatus.OUT_OF_SERVICE);
    }

    // ── DELETE tests ──────────────────────────────────────────────────────────

    @Test
    @DisplayName("deleteResource – soft deletes and sets DECOMMISSIONED")
    void deleteResource_softDelete() {
        when(resourceRepository.findByIdAndDeletedFalse(1L))
            .thenReturn(Optional.of(sampleResource));
        when(resourceRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        resourceService.deleteResource(1L, "Admin");

        assertThat(sampleResource.isDeleted()).isTrue();
        assertThat(sampleResource.getStatus()).isEqualTo(Resource.ResourceStatus.DECOMMISSIONED);
    }

    @Test
    @DisplayName("deleteResource – throws when resource not found")
    void deleteResource_notFound() {
        when(resourceRepository.findByIdAndDeletedFalse(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> resourceService.deleteResource(99L, "Admin"))
            .isInstanceOf(ResourceNotFoundException.class);

        verify(resourceRepository, never()).save(any());
    }

    // ── STATS tests ───────────────────────────────────────────────────────────

    @Test
    @DisplayName("getStats – returns correct counts")
    void getStats_returnsCorrectCounts() {
        when(resourceRepository.countByDeletedFalse()).thenReturn(10L);
        when(resourceRepository.countByStatusAndDeletedFalse(Resource.ResourceStatus.ACTIVE)).thenReturn(8L);
        when(resourceRepository.countByStatusAndDeletedFalse(Resource.ResourceStatus.OUT_OF_SERVICE)).thenReturn(1L);
        when(resourceRepository.countByStatusAndDeletedFalse(Resource.ResourceStatus.UNDER_MAINTENANCE)).thenReturn(1L);
        when(resourceRepository.countByTypeAndDeletedFalse(any())).thenReturn(2L);

        ResourceDTO.StatsResponse stats = resourceService.getStats();

        assertThat(stats.getTotalResources()).isEqualTo(10L);
        assertThat(stats.getTotalActive()).isEqualTo(8L);
    }
}
