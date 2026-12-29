package com.cafe.salonthe.repository;

import com.cafe.salonthe.entity.DeliveryZone;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DeliveryZoneRepository extends JpaRepository<DeliveryZone, Long> {
    List<DeliveryZone> findByActiveTrueOrderByFeeAsc();
    List<DeliveryZone> findAllByOrderByFeeAsc();
}
