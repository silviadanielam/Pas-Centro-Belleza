package com.pascentrodebelleza.backend.repository;

import com.pascentrodebelleza.backend.entity.ControlIntentos;
import jakarta.persistence.LockModeType;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ControlIntentosRepository
        extends JpaRepository<ControlIntentos, String> {

    @Modifying
    @Query(value = """
            INSERT IGNORE INTO control_intentos
            (identificador_cliente, intentos_fallidos, bloqueado_hasta)
            VALUES (:identificador, 0, NULL)
            """, nativeQuery = true)
    void crearSiNoExiste(
            @Param("identificador") String identificador
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT c FROM ControlIntentos c
            WHERE c.identificadorCliente = :identificador
            """)
    Optional<ControlIntentos> bloquearRegistro(
            @Param("identificador") String identificador
    );
}


