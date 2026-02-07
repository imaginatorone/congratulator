package com.solarlab.congratulator.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class PersonRequest {
    @NotBlank
    private String fullName;

    @NotNull
    private LocalDate birthDate;

    @Email
    private String email;

    private String phone;
}