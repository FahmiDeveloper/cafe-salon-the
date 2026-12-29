package com.cafe.salonthe.repository;

import com.cafe.salonthe.entity.CafeTable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CafeTableRepository extends JpaRepository<CafeTable, Long> {
    List<CafeTable> findByActiveTrueOrderByNumberAsc();
    List<CafeTable> findAllByOrderByNumberAsc();
    Optional<CafeTable> findByNumber(Integer number);
}
