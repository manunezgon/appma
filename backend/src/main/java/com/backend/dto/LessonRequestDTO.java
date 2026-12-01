package com.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record LessonRequestDTO(
        @NotNull String lessonName,
        @NotNull String professorName,
        @NotNull Double amountMonthly,
        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "color must be a hex value like #RRGGBB") String color
) {}