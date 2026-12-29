package com.cafe.salonthe.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "cafe_tables")
@Data
public class CafeTable {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private Integer number;
    private String label;
    private Integer seats = 2;
    private boolean active = true;
}
