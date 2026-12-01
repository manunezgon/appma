import { Alert, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "../../hooks/useTranslation";
import { createScheduleStyles } from "../../Styles/ScheduleStyles.jsx";
import { useTheme } from "../../context/ThemeContext";
import LessonSummary from "./LessonSummary.jsx";
import ColorPicker from "./ColorPicker.jsx";
import SelectableList from "./SelectableList.jsx";
import TextInputField from "./TextInputField.jsx";

export default function Step3Lesson({
  mode,
  lessonMode,
  selectedLessonObj,
  selectedDay,
  startTime,
  endTime,
  lessons,
  loadingLessons,
  selectedLessonId,
  newLessonName,
  newProfessorName,
  newAmountMonthly,
  newLessonColor,
  setNewLessonName,
  setNewProfessorName,
  setNewAmountMonthly,
  setNewLessonColor,
  setSelectedLessonId,
  setStep,
  handleUpdateLesson,
  handleDeleteLesson,
  handleDeleteSchedule,
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const style = createScheduleStyles(colors);

  const handleNext = () => {
    if (lessonMode === "new") {
      if (!newLessonName || !newProfessorName || !newAmountMonthly) {
        Alert.alert(t("scheduleManagement.fillLessonDetails"));
        return;
      }
    }

    if (lessonMode === "existing" && !selectedLessonId) {
      Alert.alert(t("scheduleManagement.selectLesson"));
      return;
    }

    setStep(4);
  };

  if (mode === "editLesson") {
    return (
      <>
        <Text style={style.subtitle}>{t("scheduleManagement.editLesson")}</Text>

        <Text style={style.subtitle2}>{t("scheduleManagement.name")}</Text>
        <TextInputField
          value={newLessonName}
          onChangeText={setNewLessonName}
          style={style.inputField}
        />

        <Text style={style.subtitle2}>
          {t("scheduleManagement.instructor")}
        </Text>
        <TextInputField
          value={newProfessorName}
          onChangeText={setNewProfessorName}
          style={style.inputField}
        />

        <Text style={style.subtitle2}>
          {t("scheduleManagement.monthlyPrice")}
        </Text>
        <TextInputField
          value={newAmountMonthly}
          onChangeText={setNewAmountMonthly}
          keyboardType="numeric"
          style={style.inputField}
        />

        <Text style={style.subtitle2}>{t("scheduleManagement.color")}</Text>
        <ColorPicker value={newLessonColor} onChange={setNewLessonColor} />

        <View style={style.midButtons}>
          <TouchableOpacity
            style={[style.button, style.saveButton]}
            onPress={handleUpdateLesson}
          >
            <Text style={style.saveButtonText}>
              {t("scheduleManagement.saveChanges")}
            </Text>
          </TouchableOpacity>

          {selectedLessonId && (
            <TouchableOpacity style={style.button} onPress={handleDeleteLesson}>
              <Text style={style.buttonText}>
                {t("scheduleManagement.deleteLesson")}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </>
    );
  }

  return (
    <>
      {lessonMode === "new" && (
        <>
          <Text style={style.subtitle}>
            {t("scheduleManagement.createNewLesson")}
          </Text>
          <Text style={style.subtitle2}>
            {t("scheduleManagement.newLessonName")}
          </Text>
          <TextInputField
            value={newLessonName}
            onChangeText={setNewLessonName}
            placeholder={t("scheduleManagement.lessonNamePlaceholder")}
            placeholderTextColor={colors.textOnLight}
            style={style.inputField}
          />

          <Text style={style.subtitle2}>
            {t("scheduleManagement.instructor")}
          </Text>
          <TextInputField
            value={newProfessorName}
            onChangeText={setNewProfessorName}
            placeholder={t("scheduleManagement.instructorPlaceholder")}
            placeholderTextColor={colors.textOnLight}
            style={style.inputField}
          />

          <Text style={style.subtitle2}>
            {t("scheduleManagement.monthlyPrice")}
          </Text>
          <TextInputField
            value={newAmountMonthly}
            onChangeText={setNewAmountMonthly}
            placeholder={t("scheduleManagement.pricePlaceholder")}
            placeholderTextColor={colors.textOnLight}
            keyboardType="numeric"
            style={style.inputField}
          />

          <Text style={style.subtitle2}>{t("scheduleManagement.color")}</Text>
          <ColorPicker value={newLessonColor} onChange={setNewLessonColor} />
        </>
      )}

      {lessonMode === "existing" && mode === "create" && (
        <>
          <Text style={style.subtitle}>
            {t("scheduleManagement.selectLesson")}
          </Text>
          {loadingLessons ? (
            <Text>{t("scheduleManagement.loadingLessons")}</Text>
          ) : (
            <SelectableList
              items={lessons}
              selectedId={selectedLessonId}
              onSelect={(id) => {
                const lesson = lessons.find((l) => l.id === id);
                if (!lesson) return;

                setSelectedLessonId(id);
                setNewLessonName(lesson.lessonName);
                setNewProfessorName(lesson.professorName);
                setNewAmountMonthly(String(lesson.amountMonthly));

                setStep(3);
              }}
              renderItem={(l, isSelected) => (
                <View style={style.classContainer}>
                  <View style={style.classNameContainer}>
                    <Text
                      style={[
                        style.className,
                        isSelected && { color: colors.grey },
                      ]}
                    >
                      {l.lessonName}
                    </Text>
                    <Text
                      style={[
                        style.professorName,
                        isSelected && { color: colors.grey },
                      ]}
                    >
                      {l.professorName}
                    </Text>
                  </View>

                  <Text
                    style={[style.amount, isSelected && { color: colors.grey }]}
                  >
                    {l.amountMonthly}€
                  </Text>
                </View>
              )}
            />
          )}
        </>
      )}

      {lessonMode === "existing" && mode === "editSchedule" && (
        <>
          <Text style={style.subtitle}>
            {t("scheduleManagement.editSchedule")}
          </Text>
          <LessonSummary
            lesson={selectedLessonObj}
            day={selectedDay}
            startTime={startTime}
            endTime={endTime}
          />
        </>
      )}

      <TouchableOpacity
        style={[style.button, { marginTop: 10 }]}
        onPress={handleNext}
      >
        <Text style={style.buttonText}>{t("scheduleManagement.next")}</Text>
      </TouchableOpacity>

      {mode === "editSchedule" && (
        <TouchableOpacity
          style={[style.button, style.deleteButton]}
          onPress={handleDeleteSchedule}
        >
          <Text style={style.buttonCancelText}>
            {t("scheduleManagement.deleteSchedule")}
          </Text>
        </TouchableOpacity>
      )}
    </>
  );
}
