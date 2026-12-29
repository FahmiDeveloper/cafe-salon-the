package com.cafe.salonthe.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "gallery_images")
@Data
public class GalleryImage {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "image_url", nullable = false, columnDefinition = "TEXT")
    private String imageUrl;
    private String caption;
    @Column(name = "sort_order")
    private int sortOrder = 0;
}
