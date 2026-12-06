package com.pascentrodebelleza.backend.repository;

import com.pascentrodebelleza.backend.entity.Servicio;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServicioRepository
        extends JpaRepository<Servicio, String> {
}

