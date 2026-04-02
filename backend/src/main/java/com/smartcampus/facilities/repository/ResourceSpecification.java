package com.smartcampus.facilities.repository;

import com.smartcampus.facilities.dto.ResourceDTO;
import com.smartcampus.facilities.model.Resource;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

/**
 * JPA Specification for dynamic resource filtering.
 * Implemented by: Member 1
 */
public class ResourceSpecification implements Specification<Resource> {

    private final ResourceDTO.SearchParams params;

    public ResourceSpecification(ResourceDTO.SearchParams params) {
        this.params = params;
    }

    @Override
    public Predicate toPredicate(Root<Resource> root, CriteriaQuery<?> query, CriteriaBuilder cb) {
        List<Predicate> predicates = new ArrayList<>();

        // Always exclude soft-deleted records
        predicates.add(cb.isFalse(root.get("deleted")));

        if (params.getType() != null) {
            predicates.add(cb.equal(root.get("type"), params.getType()));
        }

        if (params.getStatus() != null) {
            predicates.add(cb.equal(root.get("status"), params.getStatus()));
        }

        if (StringUtils.hasText(params.getLocation())) {
            predicates.add(cb.like(
                cb.lower(root.get("location")),
                "%" + params.getLocation().toLowerCase() + "%"
            ));
        }

        if (StringUtils.hasText(params.getBuilding())) {
            predicates.add(cb.like(
                cb.lower(root.get("building")),
                "%" + params.getBuilding().toLowerCase() + "%"
            ));
        }

        if (params.getMinCapacity() != null) {
            predicates.add(cb.greaterThanOrEqualTo(root.get("capacity"), params.getMinCapacity()));
        }

        if (StringUtils.hasText(params.getKeyword())) {
            String kw = "%" + params.getKeyword().toLowerCase() + "%";
            predicates.add(cb.or(
                cb.like(cb.lower(root.get("name")), kw),
                cb.like(cb.lower(root.get("description")), kw)
            ));
        }

        if (StringUtils.hasText(params.getFeature())) {
            // JOIN resource_features table
            Join<Resource, String> featuresJoin = root.join("features", JoinType.INNER);
            predicates.add(cb.equal(
                cb.lower(featuresJoin),
                params.getFeature().toLowerCase()
            ));
        }

        return cb.and(predicates.toArray(new Predicate[0]));
    }
}
