package com.pascentrodebelleza.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record ConsultarReservaRequest(
        @NotBlank String code
) {
}

