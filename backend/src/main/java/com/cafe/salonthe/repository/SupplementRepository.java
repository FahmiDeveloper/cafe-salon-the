package com.cafe.salonthe.repository;

import com.cafe.salonthe.entity.Supplement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SupplementRepository extends JpaRepository<Supplement, Long> {
    List<Supplement> findByAvailableTrueOrderBySortOrderAsc();
    List<Supplement> findAllByOrderBySortOrderAsc();
}
