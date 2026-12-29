package com.cafe.salonthe.dto;

import com.cafe.salonthe.entity.OrderMode;
import com.cafe.salonthe.entity.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.Map;

public record OrderRequest(
        @NotNull OrderMode mode,
        PaymentMethod paymentMethod,
        Integer tableNumber,
        String customerName,
        String customerPhone,
        String customerEmail,
        String pickupTime,
        Long deliveryZoneId,
        String deliveryAddress,
        String notes,
        String loyaltyIdentifier,
        boolean useLoyaltyReward,
        @NotEmpty @Valid List<OrderItemRequest> items
) {
    public record OrderItemRequest(
            @NotNull Long productId,
            int quantity,
            Map<String, String> options,
            List<Long> supplementIds,
            String notes
    ) {
        public int safeQuantity() { return Math.max(1, quantity); }
        public Map<String, String> safeOptions() { return options == null ? Map.of() : options; }
        public List<Long> safeSupplements() { return supplementIds == null ? List.of() : supplementIds; }
    }
}
