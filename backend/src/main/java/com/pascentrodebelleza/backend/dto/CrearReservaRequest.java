package com.pascentrodebelleza.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CrearReservaRequest(

        @NotBlank
        String serviceId,

        @NotBlank
        String stylistId,

        @NotNull
        LocalDate date,

        @NotNull
        Integer startHour,

        @NotBlank
        @Size(min = 3, max = 80)
        String name,

        @NotBlank
        String phone,

        @NotBlank
        @Email
        @Size(max = 120)
        String email

) {
}

