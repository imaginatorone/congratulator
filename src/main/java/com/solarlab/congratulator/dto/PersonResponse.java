package com.solarlab.congratulator.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class PersonResponse {
    private Long id;
    private String fullName;
    private LocalDate birthDate;
    private String email;
    private String phone;

    private String photoUrl;      // /photos/xxx.jpg

    private LocalDate nextBirthday;
    private long daysUntil;
    private boolean today;
}