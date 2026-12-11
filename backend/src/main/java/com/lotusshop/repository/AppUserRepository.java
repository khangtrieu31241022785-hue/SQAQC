package com.lotusshop.repository;

import com.lotusshop.model.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {

    List<AppUser> findAllByOrderByIdAsc();

    Optional<AppUser> findByUsernameIgnoreCase(String username);

    Optional<AppUser> findByAmbassadorCodeIgnoreCase(String ambassadorCode);

    boolean existsByUsernameIgnoreCase(String username);
}
