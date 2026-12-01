import { Ionicons } from "@expo/vector-icons";
import { memo, useCallback } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { createLessonStyles } from "../../Styles/LessonStyles.jsx";
import { useTheme } from "../../context/ThemeContext";

const ClassItem = ({
  item,
  userRole,
  onEnroll,
  onDeleteClass,
  onTakeAttendance,
}) => {
  const { theme, colors } = useTheme();
  const styles = createLessonStyles(colors);
  
  const handleEnroll = useCallback(() => {
    onEnroll(item.id, item.isException);
  }, [item.id, item.isException, onEnroll]);

  const handleDelete = useCallback(() => {
    onDeleteClass(item);
  }, [item, onDeleteClass]);

  const handleAttendance = useCallback(() => {
    onTakeAttendance(item);
  }, [item, onTakeAttendance]);

  return (
    <View style={styles.classCard}>
      <View style={styles.rowBetween}>
        <View style={styles.leftContainer}>
          <Text
            style={[
              styles.className,
              item.lessonColor ? { color: item.lessonColor } : null,
            ]}
          >
            {item.lessonName}
          </Text>
          <Text style={styles.professorName}>{item.professorName}</Text>
        </View>

        <View style={styles.centerContainer}>
          <Text style={styles.classTime}>{item.time}</Text>
        </View>

        <View style={styles.rightContainer}>
          {userRole === "ADMIN" ? (
            <View style={styles.iconRow}>
              <TouchableOpacity onPress={handleAttendance}>
                <Ionicons
                  name="clipboard-outline"
                  size={28}
                  color={colors.primary}
                />
              </TouchableOpacity>

              <TouchableOpacity onPress={handleDelete}>
                <Ionicons
                  name="trash-outline"
                  size={28}
                  color={colors.danger}
                />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[
                styles.enrollButton,
                item.isEnrolled && styles.enrollButtonDisabled,
              ]}
              disabled={item.isEnrolled || item.isPast}
              onPress={handleEnroll}
            >
              <Ionicons
                name={
                  item.isEnrolled
                    ? "checkmark-circle"
                    : item.isPast
                      ? "time-outline"
                      : "add-circle"
                }
                size={30}
                color={
                  item.isEnrolled
                    ? colors.success
                    : item.isPast
                      ? colors.surfaceMuted
                      : colors.primary
                }
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {item.students?.length > 0 && (
        <View style={styles.studentRow}>
          {item.students.map((s) => (
            <Image
              key={s.id}
              source={
                s.profileImageUrl
                  ? { uri: s.profileImageUrl }
                  : theme === "light"
                    ? require("../../app/assets/images/black_logo_circle.png")
                    : require("../../app/assets/images/white_logo_circle.png")
              }
              style={styles.studentAvatar}
            />
          ))}
        </View>
      )}
    </View>
  );
};

function areEqual(prev, next) {
  return (
    prev.item.id === next.item.id &&
    prev.item.lessonColor === next.item.lessonColor &&
    prev.item.isEnrolled === next.item.isEnrolled &&
    prev.item.isPast === next.item.isPast &&
    prev.item.students?.length === next.item.students?.length &&
    prev.userRole === next.userRole
  );
}

export default memo(ClassItem, areEqual);
