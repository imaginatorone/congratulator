package com.solarlab.congratulator.util;

import java.time.LocalDate;
import java.time.Year;
import java.time.temporal.ChronoUnit;

public class BirthdayUtils {

    private BirthdayUtils() {}

    public static LocalDate nextBirthday(LocalDate birthDate, LocalDate today) {
        int month = birthDate.getMonthValue();
        int day = birthDate.getDayOfMonth();

        LocalDate candidate = safeDate(today.getYear(), month, day);
        if (candidate.isBefore(today)) {
            candidate = safeDate(today.getYear() + 1, month, day);
        }
        return candidate;
    }

    // 29.02 в невисокосный год считаем как 28.02 (можно поменять на 01.03)
    private static LocalDate safeDate(int year, int month, int day) {
        if (month == 2 && day == 29 && !Year.isLeap(year)) {
            return LocalDate.of(year, 2, 28);
        }
        return LocalDate.of(year, month, day);
    }

    public static long daysUntil(LocalDate nextBirthday, LocalDate today) {
        return ChronoUnit.DAYS.between(today, nextBirthday);
    }
}