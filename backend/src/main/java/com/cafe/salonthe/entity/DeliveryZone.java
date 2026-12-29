package com.cafe.salonthe.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "delivery_zones")
@Data
public class DeliveryZone {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @Column(precision = 10, scale = 2)
    private BigDecimal fee = BigDecimal.ZERO;
    @Column(name = "estimated_minutes")
    private Integer estimatedMinutes = 25;
    private boolean active = true;
}
