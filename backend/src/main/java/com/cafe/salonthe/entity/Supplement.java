package com.cafe.salonthe.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "supplements")
@Data
public class Supplement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @Column(precision = 10, scale = 2)
    private BigDecimal price = BigDecimal.ZERO;
    @Column(name = "is_available")
    private boolean available = true;
    @Column(name = "sort_order")
    private int sortOrder = 0;
}
