package com.backend.service;

import com.backend.dto.LessonRequestDTO;
import com.backend.model.Lesson;
import com.backend.repository.LessonRepository;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LessonService {

    private final LessonRepository lessonRepository;

    public Lesson getLessonById(Long lessonId) {
        return lessonRepository.findById(lessonId)
                .orElseThrow(() -> new RuntimeException("That lessonId doesn't exist"));
    }

    public List<Lesson> getLessonByProfessorName(String professorName) {
        return lessonRepository.findByProfessorName(professorName);
    }

    public List<Lesson> getAllLessons() {
        return lessonRepository.findAll();
    }

    @Transactional
    public Lesson registerLesson(String lessonName, String professorName, Double amountMonthly, String color) {
        List<Lesson> listLessons = validateLessonName(lessonName, professorName);

        if (!listLessons.isEmpty()) {
            throw new IllegalStateException("You've already registered that lesson");
        }

        Lesson lesson = new Lesson();
        lesson.setLessonName(lessonName);
        lesson.setProfessorName(professorName);
        lesson.setAmount_monthly(amountMonthly);
        lesson.setColor(color != null && !color.isBlank()
                ? color.toUpperCase()
                : Lesson.DEFAULT_COLOR);

        return lessonRepository.save(lesson);
    }

    @Transactional
    public void deleteLesson(Long lessonId) {
        lessonRepository.deleteById(lessonId);
    }

    @Transactional
    public void updateLesson(Long lessonId, LessonRequestDTO dto) {
        Lesson oldLesson = getLessonById(lessonId);

        oldLesson.setLessonName(dto.lessonName());
        oldLesson.setProfessorName(dto.professorName());
        oldLesson.setAmount_monthly(dto.amountMonthly());

        // Only change the color if the client explicitly sends one
        if (dto.color() != null && !dto.color().isBlank()) {
            oldLesson.setColor(dto.color().toUpperCase());
        }
    }

    public List<Lesson> validateLessonName(String lessonName, String professorName) {
        return lessonRepository.findByLessonNameAndProfessorName(lessonName, professorName);
    }

}
