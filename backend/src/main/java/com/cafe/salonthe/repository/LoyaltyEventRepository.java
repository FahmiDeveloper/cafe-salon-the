package com.cafe.salonthe.repository;

import com.cafe.salonthe.entity.LoyaltyEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LoyaltyEventRepository extends JpaRepository<LoyaltyEvent, Long> {
    List<LoyaltyEvent> findTop10ByCustomerIdOrderByCreatedAtDesc(Long customerId);
}
