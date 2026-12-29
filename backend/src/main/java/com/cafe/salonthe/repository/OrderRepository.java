package com.cafe.salonthe.repository;

import com.cafe.salonthe.entity.Order;
import com.cafe.salonthe.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderNumber(String orderNumber);
    List<Order> findAllByOrderByCreatedAtDesc();
    List<Order> findByStatusOrderByCreatedAtAsc(OrderStatus status);

    @Query("SELECT COALESCE(SUM(o.total),0) FROM Order o WHERE o.createdAt >= :from AND o.status <> 'ANNULEE'")
    BigDecimal revenueSince(@Param("from") Instant from);

    @Query("SELECT o.mode, COUNT(o) FROM Order o WHERE o.createdAt >= :from AND o.status <> 'ANNULEE' GROUP BY o.mode")
    List<Object[]> countByModeSince(@Param("from") Instant from);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt >= :from AND o.status <> 'ANNULEE'")
    long countOrdersSince(@Param("from") Instant from);
}
