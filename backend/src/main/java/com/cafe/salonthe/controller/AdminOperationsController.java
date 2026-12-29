package com.cafe.salonthe.controller;

import com.cafe.salonthe.dto.ApiMessage;
import com.cafe.salonthe.dto.AuthResponse;
import com.cafe.salonthe.entity.*;
import com.cafe.salonthe.repository.*;
import com.cafe.salonthe.service.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminOperationsController {
    private final DashboardService dashboard;
    private final OrderService orders;
    private final CatalogService catalog;
    private final CafeSettingsRepository settingsRepo;
    private final UserRepository users;
    private final AuthService auth;
    private final LoyaltyService loyalty;

    public AdminOperationsController(DashboardService dashboard, OrderService orders, CatalogService catalog,
                                     CafeSettingsRepository settingsRepo, UserRepository users,
                                     AuthService auth, LoyaltyService loyalty) {
        this.dashboard = dashboard;
        this.orders = orders;
        this.catalog = catalog;
        this.settingsRepo = settingsRepo;
        this.users = users;
        this.auth = auth;
        this.loyalty = loyalty;
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('GERANT')")
    public Map<String, Object> dashboard() { return dashboard.stats(); }

    @GetMapping("/orders")
    public List<Order> orders(@RequestParam(required = false) OrderStatus status) { return orders.list(status); }

    @PatchMapping("/orders/{id}/status")
    public Order status(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return orders.updateStatus(id, OrderStatus.valueOf(body.get("status")));
    }

    @GetMapping("/settings")
    public CafeSettings getSettings() { return catalog.settings(); }

    @PutMapping("/settings")
    @PreAuthorize("hasRole('GERANT')")
    public CafeSettings updateSettings(@RequestBody Map<String, Object> body) {
        CafeSettings s = catalog.settings();
        if (body.containsKey("name")) s.setName(str(body.get("name")));
        if (body.containsKey("tagline")) s.setTagline(str(body.get("tagline")));
        if (body.containsKey("logoUrl")) s.setLogoUrl(str(body.get("logoUrl")));
        if (body.containsKey("heroImage")) s.setHeroImage(str(body.get("heroImage")));
        if (body.containsKey("aboutText")) s.setAboutText(str(body.get("aboutText")));
        if (body.containsKey("phone")) s.setPhone(str(body.get("phone")));
        if (body.containsKey("whatsappNumber")) s.setWhatsappNumber(str(body.get("whatsappNumber")));
        if (body.containsKey("address")) s.setAddress(str(body.get("address")));
        if (body.containsKey("city")) s.setCity(str(body.get("city")));
        if (body.containsKey("mapsUrl")) s.setMapsUrl(str(body.get("mapsUrl")));
        if (body.containsKey("instagramUrl")) s.setInstagramUrl(str(body.get("instagramUrl")));
        if (body.containsKey("facebookUrl")) s.setFacebookUrl(str(body.get("facebookUrl")));
        if (body.containsKey("openingHours")) s.setOpeningHours(body.get("openingHours") instanceof String
                ? (String) body.get("openingHours") : toJson(body.get("openingHours")));
        if (body.containsKey("loyaltyEnabled")) s.setLoyaltyEnabled(bool(body.get("loyaltyEnabled")));
        if (body.containsKey("loyaltyThreshold")) s.setLoyaltyThreshold(num(body.get("loyaltyThreshold")));
        if (body.containsKey("deliveryEnabled")) s.setDeliveryEnabled(bool(body.get("deliveryEnabled")));
        if (body.containsKey("onlinePaymentEnabled")) s.setOnlinePaymentEnabled(bool(body.get("onlinePaymentEnabled")));
        if (body.containsKey("qrBaseUrl")) s.setQrBaseUrl(str(body.get("qrBaseUrl")));
        return settingsRepo.save(s);
    }

    @GetMapping("/staff")
    @PreAuthorize("hasRole('GERANT')")
    public List<User> staff() { return users.findByRoleOrderByLastNameAsc(Role.SERVEUR); }

    @PostMapping("/staff")
    @PreAuthorize("hasRole('GERANT')")
    public AuthResponse createStaff(@RequestBody Map<String, String> body) {
        return auth.createStaff(body.get("firstName"), body.get("lastName"), body.get("email"),
                body.get("phone"), body.get("password"));
    }

    @DeleteMapping("/staff/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public ApiMessage deleteStaff(@PathVariable Long id) {
        User user = users.findById(id).orElseThrow(() -> new IllegalArgumentException("Compte introuvable"));
        if (user.getRole() != Role.SERVEUR) throw new IllegalArgumentException("Seuls les comptes serveur peuvent être supprimés ici");
        user.setActive(false);
        users.save(user);
        return new ApiMessage("Compte désactivé");
    }

    @GetMapping("/loyalty")
    @PreAuthorize("hasRole('GERANT')")
    public List<User> loyaltyCustomers() { return users.findByRoleOrderByLastNameAsc(Role.CLIENT); }

    @GetMapping("/loyalty/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public Map<String, Object> loyaltyProfile(@PathVariable Long id) {
        return loyalty.profile(users.findById(id).orElseThrow(() -> new IllegalArgumentException("Client introuvable")));
    }

    private String str(Object o) { return o == null ? null : String.valueOf(o); }
    private boolean bool(Object o) { return Boolean.parseBoolean(String.valueOf(o)); }
    private int num(Object o) { return Integer.parseInt(String.valueOf(o)); }
    private String toJson(Object o) {
        try { return new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(o); }
        catch (Exception e) { return "[]"; }
    }
}
