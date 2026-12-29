package com.cafe.salonthe.service;

import com.cafe.salonthe.entity.OrderMode;
import com.cafe.salonthe.repository.OrderItemRepository;
import com.cafe.salonthe.repository.OrderRepository;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Service
public class DashboardService {
    private final OrderRepository orders;
    private final OrderItemRepository items;

    public DashboardService(OrderRepository orders, OrderItemRepository items) {
        this.orders = orders;
        this.items = items;
    }

    public Map<String, Object> stats() {
        LocalDate today = LocalDate.now();
        Instant startDay = today.atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant startWeek = today.with(DayOfWeek.MONDAY).atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant startMonth = today.withDayOfMonth(1).atStartOfDay(ZoneId.systemDefault()).toInstant();
        Instant start30 = today.minusDays(30).atStartOfDay(ZoneId.systemDefault()).toInstant();

        BigDecimal caDay = orders.revenueSince(startDay);
        long countDay = orders.countOrdersSince(startDay);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("revenueToday", caDay);
        m.put("revenueWeek", orders.revenueSince(startWeek));
        m.put("revenueMonth", orders.revenueSince(startMonth));
        m.put("ordersToday", countDay);
        m.put("ordersWeek", orders.countOrdersSince(startWeek));
        m.put("ordersMonth", orders.countOrdersSince(startMonth));
        m.put("averageBasket", countDay > 0 ? caDay.divide(BigDecimal.valueOf(countDay), 2, java.math.RoundingMode.HALF_UP) : BigDecimal.ZERO);
        m.put("newOrders", orders.findByStatusOrderByCreatedAtAsc(com.cafe.salonthe.entity.OrderStatus.NOUVELLE).size());

        Map<String, Long> byMode = new LinkedHashMap<>();
        byMode.put("SUR_PLACE", 0L);
        byMode.put("A_EMPORTER", 0L);
        byMode.put("LIVRAISON", 0L);
        for (Object[] row : orders.countByModeSince(startDay)) {
            byMode.put(((OrderMode) row[0]).name(), ((Number) row[1]).longValue());
        }
        m.put("ordersByMode", byMode);

        List<Map<String, Object>> top = new ArrayList<>();
        for (Object[] row : items.topProductsSince(start30)) {
            top.add(Map.of("name", row[0], "quantity", ((Number) row[1]).longValue(),
                    "revenue", (BigDecimal) row[2]));
        }
        m.put("topProducts", top);
        return m;
    }
}
