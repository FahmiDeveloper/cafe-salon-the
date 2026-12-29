package com.cafe.salonthe.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.Instant;

@Entity
@Table(name = "cafe_settings")
@Data
public class CafeSettings {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String tagline;
    private String logoUrl;
    private String heroImage;
    @Column(columnDefinition = "TEXT")
    private String aboutText;
    private String phone;
    private String whatsappNumber;
    @Column(columnDefinition = "TEXT")
    private String address;
    private String city;
    @Column(columnDefinition = "TEXT")
    private String mapsUrl;
    private String instagramUrl;
    private String facebookUrl;
    @Column(columnDefinition = "TEXT")
    private String openingHours;

    private String currency = "DT";
    private boolean loyaltyEnabled = true;
    private int loyaltyThreshold = 9;
    private boolean deliveryEnabled = true;
    private boolean onlinePaymentEnabled = false;
    @Column(columnDefinition = "TEXT")
    private String qrBaseUrl;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist @PreUpdate
    public void touch() { updatedAt = Instant.now(); }
}
