package com.cafe.salonthe.controller;

import com.cafe.salonthe.dto.ApiMessage;
import com.cafe.salonthe.entity.*;
import com.cafe.salonthe.repository.*;
import com.cafe.salonthe.service.CatalogService;
import com.cafe.salonthe.service.QrCodeService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {
    private final CatalogService catalog;
    private final CategoryRepository categories;
    private final ProductRepository products;
    private final ProductOptionRepository options;
    private final SupplementRepository supplements;
    private final CafeTableRepository tables;
    private final DeliveryZoneRepository zones;
    private final GalleryImageRepository gallery;
    private final QrCodeService qr;

    public AdminCatalogController(CatalogService catalog, CategoryRepository categories,
                                  ProductRepository products, ProductOptionRepository options,
                                  SupplementRepository supplements, CafeTableRepository tables,
                                  DeliveryZoneRepository zones, GalleryImageRepository gallery, QrCodeService qr) {
        this.catalog = catalog;
        this.categories = categories;
        this.products = products;
        this.options = options;
        this.supplements = supplements;
        this.tables = tables;
        this.zones = zones;
        this.gallery = gallery;
        this.qr = qr;
    }

    // ---------- CATÉGORIES ----------
    @GetMapping("/categories")
    public List<Category> allCategories() { return categories.findAllByOrderBySortOrderAsc(); }

    @PostMapping("/categories")
    @PreAuthorize("hasRole('GERANT')")
    public Category createCategory(@RequestBody Map<String, Object> b) {
        Category c = new Category();
        applyCategory(c, b);
        return categories.save(c);
    }

    @PutMapping("/categories/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public Category updateCategory(@PathVariable Long id, @RequestBody Map<String, Object> b) {
        Category c = categories.findById(id).orElseThrow(() -> new IllegalArgumentException("Catégorie introuvable"));
        applyCategory(c, b);
        return categories.save(c);
    }

    @DeleteMapping("/categories/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public ApiMessage deleteCategory(@PathVariable Long id) {
        categories.deleteById(id);
        return new ApiMessage("Catégorie supprimée");
    }

    private void applyCategory(Category c, Map<String, Object> b) {
        if (b.containsKey("name")) c.setName(str(b.get("name")));
        if (b.containsKey("slug")) c.setSlug(str(b.get("slug")));
        if (b.containsKey("icon")) c.setIcon(str(b.get("icon")));
        if (b.containsKey("description")) c.setDescription(str(b.get("description")));
        if (b.containsKey("sortOrder")) c.setSortOrder(num(b.get("sortOrder")));
        if (b.containsKey("active")) c.setActive(bool(b.get("active")));
    }

    // ---------- PRODUITS ----------
    @GetMapping("/products")
    public List<Map<String, Object>> allProducts() { return catalog.adminProducts(); }

    @PostMapping("/products")
    @PreAuthorize("hasRole('GERANT')")
    public Map<String, Object> createProduct(@RequestBody Map<String, Object> b) {
        Product p = new Product();
        applyProduct(p, b);
        p = products.save(p);
        saveOptions(p, b.get("options"));
        return catalog.attachOptions(List.of(p)).get(0);
    }

    @PutMapping("/products/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public Map<String, Object> updateProduct(@PathVariable Long id, @RequestBody Map<String, Object> b) {
        Product p = products.findById(id).orElseThrow(() -> new IllegalArgumentException("Produit introuvable"));
        applyProduct(p, b);
        p = products.save(p);
        if (b.containsKey("options")) {
            options.deleteByProductId(p.getId());
            saveOptions(p, b.get("options"));
        }
        return catalog.attachOptions(List.of(p)).get(0);
    }

    @PatchMapping("/products/{id}/availability")
    public Map<String, Object> toggleAvailability(@PathVariable Long id, @RequestBody Map<String, Boolean> b) {
        Product p = products.findById(id).orElseThrow(() -> new IllegalArgumentException("Produit introuvable"));
        p.setAvailable(b.getOrDefault("available", !p.isAvailable()));
        products.save(p);
        return Map.of("id", p.getId(), "available", p.isAvailable(), "name", p.getName());
    }

    @DeleteMapping("/products/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public ApiMessage deleteProduct(@PathVariable Long id) {
        products.deleteById(id);
        return new ApiMessage("Produit supprimé");
    }

    @SuppressWarnings("unchecked")
    private void applyProduct(Product p, Map<String, Object> b) {
        if (b.containsKey("categoryId")) {
            Long cid = Long.valueOf(String.valueOf(b.get("categoryId")));
            p.setCategory(categories.findById(cid).orElseThrow(() -> new IllegalArgumentException("Catégorie introuvable")));
        }
        if (b.containsKey("name")) p.setName(str(b.get("name")));
        if (b.containsKey("slug")) p.setSlug(str(b.get("slug")));
        if (b.containsKey("description")) p.setDescription(str(b.get("description")));
        if (b.containsKey("price")) p.setPrice(dec(b.get("price")));
        if (b.containsKey("imageUrl")) p.setImageUrl(str(b.get("imageUrl")));
        if (b.containsKey("allergens")) p.setAllergens(str(b.get("allergens")));
        if (b.containsKey("formula")) p.setFormula(bool(b.get("formula")));
        if (b.containsKey("featured")) p.setFeatured(bool(b.get("featured")));
        if (b.containsKey("customizable")) p.setCustomizable(bool(b.get("customizable")));
        if (b.containsKey("available")) p.setAvailable(bool(b.get("available")));
        if (b.containsKey("visible")) p.setVisible(bool(b.get("visible")));
        if (b.containsKey("sortOrder")) p.setSortOrder(num(b.get("sortOrder")));
    }

    @SuppressWarnings("unchecked")
    private void saveOptions(Product p, Object raw) {
        if (!(raw instanceof List<?> list)) return;
        int i = 0;
        for (Object o : list) {
            if (!(o instanceof Map<?, ?> map)) continue;
            Map<String, Object> om = (Map<String, Object>) map;
            ProductOption opt = new ProductOption();
            opt.setProduct(p);
            opt.setGroupCode(str(om.get("groupCode")));
            opt.setGroupLabel(str(om.get("groupLabel")));
            opt.setOptionValue(str(om.get("optionValue")));
            opt.setPriceDelta(om.get("priceDelta") == null ? BigDecimal.ZERO : dec(om.get("priceDelta")));
            opt.setDefaultOption(bool(om.get("defaultOption")));
            opt.setSortOrder(om.get("sortOrder") == null ? ++i : num(om.get("sortOrder")));
            options.save(opt);
        }
    }

    // ---------- SUPPLÉMENTS ----------
    @GetMapping("/supplements")
    public List<Supplement> allSupplements() { return supplements.findAllByOrderBySortOrderAsc(); }

    @PostMapping("/supplements")
    @PreAuthorize("hasRole('GERANT')")
    public Supplement createSupplement(@RequestBody Map<String, Object> b) {
        Supplement s = new Supplement();
        applySupplement(s, b);
        return supplements.save(s);
    }

    @PutMapping("/supplements/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public Supplement updateSupplement(@PathVariable Long id, @RequestBody Map<String, Object> b) {
        Supplement s = supplements.findById(id).orElseThrow(() -> new IllegalArgumentException("Supplément introuvable"));
        applySupplement(s, b);
        return supplements.save(s);
    }

    @PatchMapping("/supplements/{id}/availability")
    public Supplement toggleSupplement(@PathVariable Long id, @RequestBody Map<String, Boolean> b) {
        Supplement s = supplements.findById(id).orElseThrow(() -> new IllegalArgumentException("Supplément introuvable"));
        s.setAvailable(b.getOrDefault("available", !s.isAvailable()));
        return supplements.save(s);
    }

    @DeleteMapping("/supplements/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public ApiMessage deleteSupplement(@PathVariable Long id) {
        supplements.deleteById(id);
        return new ApiMessage("Supplément supprimé");
    }

    private void applySupplement(Supplement s, Map<String, Object> b) {
        if (b.containsKey("name")) s.setName(str(b.get("name")));
        if (b.containsKey("price")) s.setPrice(dec(b.get("price")));
        if (b.containsKey("available")) s.setAvailable(bool(b.get("available")));
        if (b.containsKey("sortOrder")) s.setSortOrder(num(b.get("sortOrder")));
    }

    // ---------- TABLES & QR CODES ----------
    @GetMapping("/tables")
    public List<CafeTable> allTables() { return tables.findAllByOrderByNumberAsc(); }

    @PostMapping("/tables")
    @PreAuthorize("hasRole('GERANT')")
    public CafeTable createTable(@RequestBody Map<String, Object> b) {
        CafeTable t = new CafeTable();
        applyTable(t, b);
        return tables.save(t);
    }

    @DeleteMapping("/tables/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public ApiMessage deleteTable(@PathVariable Long id) {
        tables.deleteById(id);
        return new ApiMessage("Table supprimée");
    }

    private void applyTable(CafeTable t, Map<String, Object> b) {
        if (b.containsKey("number")) t.setNumber(num(b.get("number")));
        if (b.containsKey("label")) t.setLabel(str(b.get("label")));
        if (b.containsKey("seats")) t.setSeats(num(b.get("seats")));
        if (b.containsKey("active")) t.setActive(bool(b.get("active")));
    }

    @GetMapping(value = "/tables/{number}/qr", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> qrTable(@PathVariable Integer number) throws Exception {
        byte[] png = qr.generatePng(number);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"QR-Table-" + number + ".png\"")
                .body(png);
    }

    @GetMapping(value = "/tables/qr/all", produces = "application/zip")
    public ResponseEntity<byte[]> qrAll() throws Exception {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"QR-Codes-Tables.zip\"")
                .body(qr.generateAllZip());
    }

    // ---------- ZONES DE LIVRAISON ----------
    @GetMapping("/delivery-zones")
    public List<DeliveryZone> allZones() { return zones.findAllByOrderByFeeAsc(); }

    @PostMapping("/delivery-zones")
    @PreAuthorize("hasRole('GERANT')")
    public DeliveryZone createZone(@RequestBody Map<String, Object> b) {
        DeliveryZone z = new DeliveryZone();
        applyZone(z, b);
        return zones.save(z);
    }

    @PutMapping("/delivery-zones/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public DeliveryZone updateZone(@PathVariable Long id, @RequestBody Map<String, Object> b) {
        DeliveryZone z = zones.findById(id).orElseThrow(() -> new IllegalArgumentException("Zone introuvable"));
        applyZone(z, b);
        return zones.save(z);
    }

    @DeleteMapping("/delivery-zones/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public ApiMessage deleteZone(@PathVariable Long id) {
        zones.deleteById(id);
        return new ApiMessage("Zone supprimée");
    }

    private void applyZone(DeliveryZone z, Map<String, Object> b) {
        if (b.containsKey("name")) z.setName(str(b.get("name")));
        if (b.containsKey("fee")) z.setFee(dec(b.get("fee")));
        if (b.containsKey("estimatedMinutes")) z.setEstimatedMinutes(num(b.get("estimatedMinutes")));
        if (b.containsKey("active")) z.setActive(bool(b.get("active")));
    }

    // ---------- GALERIE ----------
    @GetMapping("/gallery")
    public List<GalleryImage> allGallery() { return gallery.findAllByOrderBySortOrderAsc(); }

    @PostMapping("/gallery")
    @PreAuthorize("hasRole('GERANT')")
    public GalleryImage createGallery(@RequestBody Map<String, Object> b) {
        GalleryImage g = new GalleryImage();
        applyGallery(g, b);
        return gallery.save(g);
    }

    @DeleteMapping("/gallery/{id}")
    @PreAuthorize("hasRole('GERANT')")
    public ApiMessage deleteGallery(@PathVariable Long id) {
        gallery.deleteById(id);
        return new ApiMessage("Photo supprimée");
    }

    private void applyGallery(GalleryImage g, Map<String, Object> b) {
        if (b.containsKey("imageUrl")) g.setImageUrl(str(b.get("imageUrl")));
        if (b.containsKey("caption")) g.setCaption(str(b.get("caption")));
        if (b.containsKey("sortOrder")) g.setSortOrder(num(b.get("sortOrder")));
    }

    private String str(Object o) { return o == null ? null : String.valueOf(o); }
    private boolean bool(Object o) { return Boolean.parseBoolean(String.valueOf(o)); }
    private int num(Object o) { return Integer.parseInt(String.valueOf(o)); }
    private BigDecimal dec(Object o) { return new BigDecimal(String.valueOf(o)); }
}
