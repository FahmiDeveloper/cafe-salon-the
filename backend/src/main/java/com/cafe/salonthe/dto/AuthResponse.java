package com.cafe.salonthe.dto;

public record AuthResponse(
        String token,
        Long id,
        String firstName,
        String lastName,
        String email,
        String role,
        int loyaltyPoints
) {
}
