package com.pascentrodebelleza.backend.repository;

import com.pascentrodebelleza.backend.entity.Reserva;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReservaRepository
        extends JpaRepository<Reserva, Long> {

    Optional<Reserva> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

    List<Reserva> findByEstilista_IdAndFechaAndEstado(
            String estilistaId,
            LocalDate fecha,
            Reserva.Estado estado
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Reserva r WHERE r.codigo = :codigo")
    Optional<Reserva> buscarParaCancelar(
            @Param("codigo") String codigo
    );

}



