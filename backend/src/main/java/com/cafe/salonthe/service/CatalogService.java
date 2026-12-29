package com.cafe.salonthe.service;

import com.cafe.salonthe.entity.*;
import com.cafe.salonthe.repository.*;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class CatalogService {
    private final CafeSettingsRepository settingsRepo;
    private final GalleryImageRepository galleryRepo;
    private final CategoryRepository categoryRepo;
    private final ProductRepository productRepo;
    private final ProductOptionRepository optionRepo;
    private final SupplementRepository supplementRepo;
    private final CafeTableRepository tableRepo;
    private final DeliveryZoneRepository zoneRepo;

    public CatalogService(CafeSettingsRepository settingsRepo, GalleryImageRepository galleryRepo,
                          CategoryRepository categoryRepo, ProductRepository productRepo,
                          ProductOptionRepository optionRepo, SupplementRepository supplementRepo,
                          CafeTableRepository tableRepo, DeliveryZoneRepository zoneRepo) {
        this.settingsRepo = settingsRepo;
        this.galleryRepo = galleryRepo;
        this.categoryRepo = categoryRepo;
        this.productRepo = productRepo;
        this.optionRepo = optionRepo;
        this.supplementRepo = supplementRepo;
        this.tableRepo = tableRepo;
        this.zoneRepo = zoneRepo;
    }

    public CafeSettings settings() { return settingsRepo.findAll().stream().findFirst().orElseThrow(); }

    public Map<String, Object> publicHome() {
        CafeSettings s = settings();
        return Map.of(
                "settings", s,
                "gallery", galleryRepo.findAllByOrderBySortOrderAsc(),
                "featured", attachOptions(productRepo.findByFeaturedTrueAndVisibleTrueAndAvailableTrueOrderBySortOrderAsc())
        );
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> publicMenu(String categorySlug, String query, Boolean featuredOnly) {
        List<Product> products;
        if (categorySlug != null && !categorySlug.isBlank()) {
            Category cat = categoryRepo.findBySlug(categorySlug)
                    .orElseThrow(() -> new IllegalArgumentException("Catégorie introuvable"));
            products = productRepo.findByCategoryIdAndVisibleTrueOrderBySortOrderAsc(cat.getId());
        } else {
            products = productRepo.findByVisibleTrueOrderBySortOrderAsc();
        }
        if (Boolean.TRUE.equals(featuredOnly)) {
            products = products.stream().filter(Product::isFeatured).toList();
        }
        if (query != null && !query.isBlank()) {
            String q = query.toLowerCase();
            products = products.stream().filter(p ->
                    p.getName().toLowerCase().contains(q) ||
                    (p.getDescription() != null && p.getDescription().toLowerCase().contains(q))).toList();
        }
        return attachOptions(products);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> attachOptions(List<Product> products) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Product p : products) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", p.getId());
            m.put("name", p.getName());
            m.put("slug", p.getSlug());
            m.put("description", p.getDescription());
            m.put("price", p.getPrice());
            m.put("imageUrl", p.getImageUrl());
            m.put("allergens", p.getAllergens());
            m.put("category", Map.of("id", p.getCategory().getId(), "name", p.getCategory().getName(),
                    "slug", p.getCategory().getSlug(), "icon", p.getCategory().getIcon() == null ? "" : p.getCategory().getIcon()));
            m.put("formula", p.isFormula());
            m.put("featured", p.isFeatured());
            m.put("customizable", p.isCustomizable());
            m.put("available", p.isAvailable());
            m.put("visible", p.isVisible());
            m.put("sortOrder", p.getSortOrder());
            m.put("options", optionRepo.findByProductIdOrderBySortOrderAsc(p.getId()));
            result.add(m);
        }
        return result;
    }

    public List<Category> publicCategories() { return categoryRepo.findByActiveTrueOrderBySortOrderAsc(); }
    public List<Supplement> publicSupplements() { return supplementRepo.findByAvailableTrueOrderBySortOrderAsc(); }
    public List<CafeTable> publicTables() { return tableRepo.findByActiveTrueOrderByNumberAsc(); }
    public List<DeliveryZone> publicZones() { return zoneRepo.findByActiveTrueOrderByFeeAsc(); }
    public List<GalleryImage> gallery() { return galleryRepo.findAllByOrderBySortOrderAsc(); }

    public List<Map<String, Object>> adminProducts() {
        return attachOptions(productRepo.findAll(Sort.by("category.sortOrder").ascending().and(Sort.by("sortOrder"))));
    }
}
