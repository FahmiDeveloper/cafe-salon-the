package com.cafe.salonthe.repository;

import com.cafe.salonthe.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Sort;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByVisibleTrueOrderBySortOrderAsc();
    List<Product> findByCategoryIdAndVisibleTrueOrderBySortOrderAsc(Long categoryId);
    List<Product> findByFeaturedTrueAndVisibleTrueAndAvailableTrueOrderBySortOrderAsc();
    List<Product> findAll(Sort sort);
    Optional<Product> findBySlug(String slug);
}
