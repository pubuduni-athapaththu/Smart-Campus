package com.smartcampus.facilities.repository;

import com.smartcampus.facilities.model.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * JPA Repository for Resource entity.
 * Implements dynamic search via JPQL and Spring Specifications.
 *
 * Implemented by: Member 1
 */
@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long>, JpaSpecificationExecutor<Resource> {

    // Single resource, non-deleted
    Optional<Resource> findByIdAndDeletedFalse(Long id);

    // Duplicate name check (case-insensitive)
    boolean existsByNameIgnoreCaseAndDeletedFalse(String name);

    // Check name exists excluding current id (for updates)
    @Query("SELECT COUNT(r) > 0 FROM Resource r WHERE LOWER(r.name) = LOWER(:name) AND r.deleted = false AND r.id <> :excludeId")
    boolean existsByNameIgnoreCaseExcludingId(@Param("name") String name, @Param("excludeId") Long excludeId);

    // Paginated listing – non-deleted only
    Page<Resource> findByDeletedFalse(Pageable pageable);

    // Count by status
    long countByStatusAndDeletedFalse(Resource.ResourceStatus status);

    // Count by type
    long countByTypeAndDeletedFalse(Resource.ResourceType type);

    // Count all non-deleted
    long countByDeletedFalse();

    // Summary query for booking dropdowns (active resources only)
    @Query("SELECT r FROM Resource r WHERE r.status = 'ACTIVE' AND r.deleted = false ORDER BY r.name")
    java.util.List<Resource> findAllActiveForSummary();
}
