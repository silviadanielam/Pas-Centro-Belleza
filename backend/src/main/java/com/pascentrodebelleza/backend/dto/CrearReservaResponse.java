package com.pascentrodebelleza.backend.dto;

import java.time.LocalDate;

public record CrearReservaResponse(
        String code,
        String status,
        String serviceId,
        String stylistId,
        LocalDate date,
        int startHour,
        int endHour
) {
}

