package com.cafe.salonthe.service;

import com.cafe.salonthe.entity.Favorite;
import com.cafe.salonthe.entity.LoyaltyEvent;
import com.cafe.salonthe.entity.Product;
import com.cafe.salonthe.entity.User;
import com.cafe.salonthe.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class LoyaltyService {
    private final UserRepository users;
    private final FavoriteRepository favorites;
    private final ProductRepository products;
    private final LoyaltyEventRepository events;
    private final CatalogService catalog;

    public LoyaltyService(UserRepository users, FavoriteRepository favorites, ProductRepository products,
                          LoyaltyEventRepository events, CatalogService catalog) {
        this.users = users;
        this.favorites = favorites;
        this.products = products;
        this.events = events;
        this.catalog = catalog;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> lookup(String identifier) {
        if (identifier == null || identifier.isBlank()) {
            throw new IllegalArgumentException("Saisissez un numéro de téléphone ou une adresse e-mail");
        }
        String id = identifier.trim();
        User user = users.findByEmailIgnoreCaseOrPhoneIgnoreCase(id, id)
                .orElseThrow(() -> new IllegalArgumentException("Aucun compte fidélité trouvé pour « " + id + " »"));
        return profile(user);
    }

    @Transactional
    public Map<String, Object> toggleFavorite(String identifier, Long productId) {
        User user = users.findByEmailIgnoreCaseOrPhoneIgnoreCase(identifier, identifier)
                .orElseThrow(() -> new IllegalArgumentException("Compte fidélité introuvable"));
        Product product = products.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Produit introuvable"));
        Optional<Favorite> existing = favorites.findByCustomerIdAndProductId(user.getId(), productId);
        boolean nowFavorite;
        if (existing.isPresent()) {
            favorites.delete(existing.get());
            nowFavorite = false;
        } else {
            Favorite fav = new Favorite();
            fav.setCustomer(user);
            fav.setProduct(product);
            favorites.save(fav);
            nowFavorite = true;
        }
        return Map.of("favorite", nowFavorite, "productId", productId);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> profile(User user) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", user.getId());
        m.put("firstName", user.getFirstName());
        m.put("lastName", user.getLastName());
        m.put("email", user.getEmail());
        m.put("phone", user.getPhone());
        m.put("loyaltyPoints", user.getLoyaltyPoints());
        m.put("threshold", catalog.settings().getLoyaltyThreshold());
        m.put("favorites", favorites.findByCustomerId(user.getId()).stream().map(Favorite::getProduct).toList());
        m.put("history", events.findTop10ByCustomerIdOrderByCreatedAtDesc(user.getId()));
        return m;
    }
}
