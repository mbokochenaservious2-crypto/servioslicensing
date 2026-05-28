package com.example.regulatorportal.repository;

import com.example.regulatorportal.model.License;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LicenseRepository extends JpaRepository<License, Long> {
    // Spring Data JPA provides findAll(), findById(), save(), deleteById() out of the box.
    // You don't need to write any methods here for basic CRUD.
}