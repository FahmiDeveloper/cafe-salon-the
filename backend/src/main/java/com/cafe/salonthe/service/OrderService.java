package com.cafe.salonthe.service;

import com.cafe.salonthe.dto.OrderRequest;
import com.cafe.salonthe.entity.*;
import com.cafe.salonthe.repository.*;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.Year;
import java.util.*;

@Service
public class OrderService {
    private final OrderRepository orders;
    private final ProductRepository products;
    private final ProductOptionRepository options;
    private final SupplementRepository supplements;
    private final CafeTableRepository tables;
    private final DeliveryZoneRepository zones;
    private final UserRepository users;
    private final LoyaltyEventRepository loyaltyEvents;
    private final CatalogService catalog;
    private final ObjectMapper mapper;

    public OrderService(OrderRepository orders, ProductRepository products,
                        ProductOptionRepository options, SupplementRepository supplements,
                        CafeTableRepository tables, DeliveryZoneRepository zones,
                        UserRepository users, LoyaltyEventRepository loyaltyEvents,
                        CatalogService catalog, ObjectMapper mapper) {
        this.orders = orders;
        this.products = products;
        this.options = options;
        this.supplements = supplements;
        this.tables = tables;
        this.zones = zones;
        this.users = users;
        this.loyaltyEvents = loyaltyEvents;
        this.catalog = catalog;
        this.mapper = mapper;
    }

    @Transactional
    public Order create(OrderRequest req) {
        CafeSettings settings = catalog.settings();
        Order order = new Order();
        order.setMode(req.mode());
        order.setOrderNumber("CMD-" + Year.now().getValue() + "-" +
                UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase());
        order.setPaymentMethod(req.paymentMethod() == null ? PaymentMethod.CAISSE : req.paymentMethod());
        order.setNotes(req.notes());
        order.setCustomerName(req.customerName());
        order.setCustomerPhone(req.customerPhone());
        order.setCustomerEmail(req.customerEmail());

        switch (req.mode()) {
            case SUR_PLACE -> {
                if (req.tableNumber() == null) throw new IllegalArgumentException("Le numéro de table est obligatoire (QR Code)");
                CafeTable table = tables.findByNumber(req.tableNumber())
                        .orElseThrow(() -> new IllegalArgumentException("Table introuvable : " + req.tableNumber()));
                if (!table.isActive()) throw new IllegalArgumentException("Cette table est désactivée");
                order.setTable(table);
                if (order.getCustomerName() == null) order.setCustomerName(table.getLabel() != null ? table.getLabel() : "Table " + table.getNumber());
            }
            case A_EMPORTER -> {
                if (req.pickupTime() == null || req.pickupTime().isBlank())
                    throw new IllegalArgumentException("Veuillez choisir une heure de retrait");
                if (blank(req.customerName()) || blank(req.customerPhone()))
                    throw new IllegalArgumentException("Nom et téléphone sont obligatoires pour le Click & Collect");
                order.setPickupTime(req.pickupTime());
            }
            case LIVRAISON -> {
                if (!settings.isDeliveryEnabled()) throw new IllegalArgumentException("La livraison est actuellement désactivée");
                if (req.deliveryZoneId() == null) throw new IllegalArgumentException("Veuillez choisir une zone de livraison");
                DeliveryZone zone = zones.findById(req.deliveryZoneId())
                        .orElseThrow(() -> new IllegalArgumentException("Zone de livraison introuvable"));
                if (!zone.isActive()) throw new IllegalArgumentException("Cette zone de livraison est désactivée");
                if (blank(req.customerName()) || blank(req.customerPhone()) || blank(req.deliveryAddress()))
                    throw new IllegalArgumentException("Nom, téléphone et adresse sont obligatoires pour la livraison");
                order.setDeliveryZone(zone);
                order.setDeliveryAddress(req.deliveryAddress());
                order.setDeliveryFee(zone.getFee());
            }
        }

        if (order.getPaymentMethod() == PaymentMethod.EN_LIGNE && !settings.isOnlinePaymentEnabled()) {
            throw new IllegalArgumentException("Le paiement en ligne n'est pas encore activé");
        }
        order.setPaymentStatus(order.getPaymentMethod() == PaymentMethod.EN_LIGNE ? "PAYE" : "EN_ATTENTE");

        User loyaltyCustomer = null;
        if (!blank(req.loyaltyIdentifier())) {
            loyaltyCustomer = users.findByEmailIgnoreCaseOrPhoneIgnoreCase(
                    req.loyaltyIdentifier().trim(), req.loyaltyIdentifier().trim()).orElse(null);
            if (loyaltyCustomer != null) order.setCustomer(loyaltyCustomer);
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal cheapestRewardable = null;
        int rewardableUnits = 0;
        List<OrderItem> items = new ArrayList<>();

        for (OrderRequest.OrderItemRequest reqItem : req.items()) {
            Product product = products.findById(reqItem.productId())
                    .orElseThrow(() -> new IllegalArgumentException("Produit introuvable : " + reqItem.productId()));
            if (!product.isAvailable() || !product.isVisible()) {
                throw new IllegalStateException("Le produit « " + product.getName() + " » est momentanément épuisé");
            }
            int qty = reqItem.safeQuantity();
            BigDecimal unitPrice = product.getPrice();

            List<ProductOption> productOptions = options.findByProductIdOrderBySortOrderAsc(product.getId());
            List<Map<String, Object>> chosenOptions = new ArrayList<>();
            for (Map.Entry<String, String> entry : reqItem.safeOptions().entrySet()) {
                if (blank(entry.getValue())) continue;
                String key = entry.getKey();
                String value = entry.getValue().trim();
                ProductOption match = productOptions.stream()
                        .filter(o -> o.getOptionValue().equalsIgnoreCase(value) &&
                                (o.getGroupCode().equalsIgnoreCase(key) || o.getGroupLabel().equalsIgnoreCase(key)))
                        .findFirst().orElse(null);
                if (match != null) {
                    unitPrice = unitPrice.add(match.getPriceDelta());
                    chosenOptions.add(Map.of("group", match.getGroupLabel(), "value", match.getOptionValue(),
                            "delta", match.getPriceDelta()));
                }
            }

            List<Map<String, Object>> chosenSupplements = new ArrayList<>();
            for (Long sid : reqItem.safeSupplements()) {
                Supplement sup = supplements.findById(sid)
                        .orElseThrow(() -> new IllegalArgumentException("Supplément introuvable : " + sid));
                if (!sup.isAvailable()) throw new IllegalStateException("Supplément épuisé : " + sup.getName());
                unitPrice = unitPrice.add(sup.getPrice());
                chosenSupplements.add(Map.of("name", sup.getName(), "price", sup.getPrice()));
            }

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setUnitPrice(unitPrice);
            item.setQuantity(qty);
            item.setLineTotal(unitPrice.multiply(BigDecimal.valueOf(qty)));
            item.setOptionsJson(toJson(chosenOptions));
            item.setSupplementsJson(toJson(chosenSupplements));
            item.setNotes(reqItem.notes());
            order.getItems().add(item);
            subtotal = subtotal.add(item.getLineTotal());

            String catSlug = product.getCategory().getSlug();
            if (catSlug.equals("cafes-chauds-glaces") || catSlug.equals("thes-infusions")) {
                rewardableUnits += qty;
                if (cheapestRewardable == null || unitPrice.compareTo(cheapestRewardable) < 0) {
                    cheapestRewardable = unitPrice;
                }
            }
        }

        // Fidélité : 9 cafés/thés achetés = le 10e offert
        int pointsEarned = settings.isLoyaltyEnabled() ? rewardableUnits : 0;
        BigDecimal discount = BigDecimal.ZERO;
        int pointsRedeemed = 0;
        if (settings.isLoyaltyEnabled() && loyaltyCustomer != null && req.useLoyaltyReward()
                && loyaltyCustomer.getLoyaltyPoints() >= settings.getLoyaltyThreshold()
                && cheapestRewardable != null) {
            discount = cheapestRewardable;
            pointsRedeemed = settings.getLoyaltyThreshold();
            loyaltyCustomer.setLoyaltyPoints(loyaltyCustomer.getLoyaltyPoints() - pointsRedeemed);
            users.save(loyaltyCustomer);
            LoyaltyEvent ev = new LoyaltyEvent();
            ev.setCustomer(loyaltyCustomer);
            ev.setPointsDelta(-pointsRedeemed);
            ev.setDescription("10e boisson offert · " + order.getOrderNumber());
            loyaltyEvents.save(ev);
        }

        order.setSubtotal(subtotal);
        order.setLoyaltyPointsEarned(pointsEarned);
        order.setLoyaltyPointsRedeemed(pointsRedeemed);
        order.setTotal(subtotal.subtract(discount).add(order.getDeliveryFee()));
        orders.save(order);

        if (loyaltyCustomer != null && pointsEarned > 0) {
            loyaltyCustomer.setLoyaltyPoints(loyaltyCustomer.getLoyaltyPoints() + pointsEarned);
            users.save(loyaltyCustomer);
            LoyaltyEvent ev = new LoyaltyEvent();
            ev.setCustomer(loyaltyCustomer);
            ev.setOrder(order);
            ev.setPointsDelta(pointsEarned);
            ev.setDescription("Points fidélité · " + order.getOrderNumber());
            loyaltyEvents.save(ev);
        }
        return order;
    }

    @Transactional(readOnly = true)
    public List<Order> list(OrderStatus status) {
        return status == null ? orders.findAllByOrderByCreatedAtDesc() : orders.findByStatusOrderByCreatedAtAsc(status);
    }

    @Transactional(readOnly = true)
    public Order byNumber(String number) {
        return orders.findByOrderNumber(number)
                .orElseThrow(() -> new IllegalArgumentException("Commande introuvable : " + number));
    }

    @Transactional
    public Order updateStatus(Long id, OrderStatus status) {
        Order order = orders.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Commande introuvable : " + id));
        OrderStatus current = order.getStatus();
        boolean valid = switch (current) {
            case NOUVELLE -> status == OrderStatus.EN_PREPARATION || status == OrderStatus.PRETE || status == OrderStatus.ANNULEE;
            case EN_PREPARATION -> status == OrderStatus.PRETE || status == OrderStatus.ANNULEE;
            case PRETE -> status == OrderStatus.LIVREE_PAYEE || status == OrderStatus.ANNULEE;
            case LIVREE_PAYEE, ANNULEE -> false;
        };
        if (!valid) {
            throw new IllegalStateException("Transition impossible de " + current + " vers " + status);
        }
        order.setStatus(status);
        if (status == OrderStatus.LIVREE_PAYEE) order.setPaymentStatus("PAYE");
        return orders.save(order);
    }

    private String toJson(Object value) {
        try { return mapper.writeValueAsString(value); }
        catch (JsonProcessingException e) { return "[]"; }
    }

    private boolean blank(String s) { return s == null || s.isBlank(); }
}
