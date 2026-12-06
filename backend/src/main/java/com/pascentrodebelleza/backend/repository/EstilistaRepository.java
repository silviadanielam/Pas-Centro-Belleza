package com.pascentrodebelleza.backend.repository;

import com.pascentrodebelleza.backend.entity.Estilista;

import jakarta.persistence.LockModeType;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EstilistaRepository
        extends JpaRepository<Estilista, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM Estilista e WHERE e.id = :id")
    Optional<Estilista> bloquearParaReserva(
            @Param("id") String id
    );
}


