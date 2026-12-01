package com.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Entity
@Table(name = "lesson")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Lesson {
    public static final String DEFAULT_COLOR = "#555555";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String lessonName;

    @Column(nullable = false)
    private String professorName;

    @Column(nullable = false)
    private Double amount_monthly;

    // Identifying color in hex format (#RRGGBB). Rows created before this column existed
    // are null in the DB, so the getter below falls back to the default.
    @Column(length = 7)
    private String color;

    public String getColor() {
        return (color == null || color.isBlank()) ? DEFAULT_COLOR : color;
    }

    @OneToMany(mappedBy = "lesson", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ScheduleTemplate> scheduleTemplates;
}
