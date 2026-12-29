package com.cafe.salonthe.repository;

import com.cafe.salonthe.entity.Role;
import com.cafe.salonthe.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    Optional<User> findByPhoneIgnoreCase(String phone);
    Optional<User> findByEmailIgnoreCaseOrPhoneIgnoreCase(String email, String phone);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findByRoleOrderByLastNameAsc(Role role);
}
