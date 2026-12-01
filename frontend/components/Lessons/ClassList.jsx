import { Ionicons } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import { useTranslation } from "../../hooks/useTranslation";
import {
  FlatList,
  Modal,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { createLessonStyles } from "../../Styles/LessonStyles.jsx";
import { useTheme } from "../../context/ThemeContext";
import ClassItem from "./ClassItem";

export default function ClassList({
  classes,
  refreshing,
  onRefresh,
  onEnroll,
  userRole,
  onDeleteClass,
  onTakeAttendance,
}) {
  const { t } = useTranslation();

  const { colors } = useTheme();
  const styles = createLessonStyles(colors);

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);

  const confirmDelete = useCallback((item) => {
    setSelectedClass(item);
    setConfirmVisible(true);
  }, []);

  const handleDelete = useCallback(async () => {
    if (!selectedClass) return;

    await onDeleteClass(selectedClass);

    setConfirmVisible(false);
    setSelectedClass(null);
  }, [onDeleteClass, selectedClass]);

  const closeConfirm = useCallback(() => {
    setConfirmVisible(false);
    setSelectedClass(null);
  }, []);

  const renderItem = useCallback(
    ({ item }) => (
      <ClassItem
        item={item}
        userRole={userRole}
        onEnroll={onEnroll}
        onDeleteClass={confirmDelete}
        onTakeAttendance={onTakeAttendance}
      />
    ),
    [confirmDelete, onEnroll, onTakeAttendance, userRole],
  );
  const classesWithSource = classes.map((item) => ({
    ...item,
    source: item.day_of_week !== undefined ? "schedule" : "schedule_exception",
  }));

  return (
    <View style={styles.classContainer}>
    <FlatList
      data={classesWithSource}
      renderItem={renderItem}
      keyExtractor={(item) => `${item.source}-${item.id}`}
      removeClippedSubviews
      initialNumToRender={8}
      windowSize={7}
      ListEmptyComponent={
        <Text style={styles.noClasses}>
          {t("sessions.noClassesScheduled")}
        </Text>
      }
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    />

      <Modal visible={confirmVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>
              {t("sessions.confirmDeleteClass").replace(
                "{{lessonName}}",
                selectedClass?.lessonName ?? "",
              )}
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={closeConfirm}>
                <Ionicons name="close" size={28} color={colors.primary} />
              </TouchableOpacity>

              <TouchableOpacity onPress={handleDelete}>
                <Ionicons
                  name="trash-outline"
                  size={28}
                  color={colors.danger}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
