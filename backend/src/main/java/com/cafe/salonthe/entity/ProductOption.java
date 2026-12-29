package com.cafe.salonthe.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "product_options")
@Data
public class ProductOption {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "group_code", nullable = false)
    private String groupCode;
    @Column(name = "group_label", nullable = false)
    private String groupLabel;
    @Column(name = "option_value", nullable = false)
    private String optionValue;

    @Column(name = "price_delta", precision = 10, scale = 2)
    private BigDecimal priceDelta = BigDecimal.ZERO;
    @Column(name = "is_default")
    private boolean defaultOption = false;
    @Column(name = "sort_order")
    private int sortOrder = 0;
}
