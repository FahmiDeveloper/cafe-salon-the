package com.cafe.salonthe.controller;

import com.cafe.salonthe.dto.OrderRequest;
import com.cafe.salonthe.entity.CafeTable;
import com.cafe.salonthe.entity.Order;
import com.cafe.salonthe.repository.CafeTableRepository;
import com.cafe.salonthe.service.CatalogService;
import com.cafe.salonthe.service.LoyaltyService;
import com.cafe.salonthe.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
public class PublicController {
    private final CatalogService catalog;
    private final OrderService orders;
    private final LoyaltyService loyalty;
    private final CafeTableRepository tables;

    public PublicController(CatalogService catalog, OrderService orders,
                            LoyaltyService loyalty, CafeTableRepository tables) {
        this.catalog = catalog;
        this.orders = orders;
        this.loyalty = loyalty;
        this.tables = tables;
    }

    @GetMapping("/home")
    public Map<String, Object> home() { return catalog.publicHome(); }

    @GetMapping("/settings")
    public Object settings() { return catalog.settings(); }

    @GetMapping("/gallery")
    public Object gallery() { return catalog.gallery(); }

    @GetMapping("/categories")
    public Object categories() { return catalog.publicCategories(); }

    @GetMapping("/products")
    public List<Map<String, Object>> products(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Boolean featured) {
        return catalog.publicMenu(category, q, featured);
    }

    @GetMapping("/supplements")
    public Object supplements() { return catalog.publicSupplements(); }

    @GetMapping("/tables")
    public List<CafeTable> tables() { return catalog.publicTables(); }

    @GetMapping("/tables/{number}")
    public CafeTable table(@PathVariable Integer number) {
        return tables.findByNumber(number)
                .orElseThrow(() -> new IllegalArgumentException("Table introuvable : " + number));
    }

    @GetMapping("/delivery-zones")
    public Object deliveryZones() { return catalog.publicZones(); }

    @PostMapping("/loyalty/lookup")
    public Map<String, Object> loyaltyLookup(@RequestBody Map<String, String> body) {
        return loyalty.lookup(body.get("identifier"));
    }

    @PostMapping("/favorites/toggle")
    public Map<String, Object> toggleFavorite(@RequestBody Map<String, Object> body) {
        return loyalty.toggleFavorite(String.valueOf(body.get("identifier")),
                Long.valueOf(String.valueOf(body.get("productId"))));
    }

    @PostMapping("/orders")
    public Order createOrder(@Valid @RequestBody OrderRequest req) { return orders.create(req); }

    @GetMapping("/orders/{number}")
    public Order order(@PathVariable String number) { return orders.byNumber(number); }
}
