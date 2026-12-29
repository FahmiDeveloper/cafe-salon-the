package com.cafe.salonthe.repository;

import com.cafe.salonthe.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @Query("SELECT i.productName AS name, SUM(i.quantity) AS qty, SUM(i.lineTotal) AS revenue " +
           "FROM OrderItem i WHERE i.order.createdAt >= :from AND i.order.status <> 'ANNULEE' " +
           "GROUP BY i.productName ORDER BY SUM(i.quantity) DESC")
    List<Object[]> topProductsSince(@Param("from") Instant from);
}
