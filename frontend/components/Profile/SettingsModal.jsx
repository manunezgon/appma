import { useState } from "react";
import { Alert, Modal, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { createProfileStyles } from "../../Styles/ProfileStyles.jsx";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { useUser } from "../../context/UserContext";
import { useTranslation } from "../../hooks/useTranslation";
import { deleteAccountRequest } from "../../services/usersApi";

export default function SettingsModal({ visible, onClose }) {
  const [activeTab, setActiveTab] = useState("theme");
  const { language, setLanguage } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const { t } = useTranslation();
  const { theme, setTheme, colors } = useTheme();
  const [selectedTheme, setSelectedTheme] = useState(theme);
  const styles = createProfileStyles(colors);
  const { token, logout } = useUser();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await deleteAccountRequest(token);
      onClose();
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error(error);
      Alert.alert(t("settings.deleteAccountError"));
      setDeleting(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      t("settings.deleteAccount"),
      t("settings.deleteAccountConfirm"),
      [
        { text: t("settings.cancel"), style: "cancel" },
        {
          text: t("settings.deleteAccount"),
          style: "destructive",
          onPress: deleteAccount,
        },
      ],
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.tabsContainer}>
            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === "theme" && styles.tabActive,
              ]}
              onPress={() => setActiveTab("theme")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "theme" && styles.activeTabText,
                ]}
              >
                {t("settings.theme")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tabButton,
                activeTab === "language" && styles.tabActive,
              ]}
              onPress={() => setActiveTab("language")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "language" && styles.activeTabText,
                ]}
              >
                {t("settings.language")}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalScroll}>
            {activeTab === "theme" && (
              <>
                <Text style={styles.modalTitle}>
                  {t("settings.chooseTheme")}
                </Text>
                <TouchableOpacity
                  style={styles.settingsOption}
                  onPress={() => setSelectedTheme("light")}
                >
                  <View style={styles.settingsOptionIcon}>
                    <Ionicons
                      name="sunny-outline"
                      size={22}
                      color={colors.text}
                    />
                  </View>

                  <View style={styles.settingsOptionContent}>
                    <Text style={styles.settingsOptionTitle}>
                      {t("settings.light")}
                    </Text>
                  </View>
                  {selectedTheme === "light" && (
                    <View style={styles.settingsOptionIcon}>
                      <Ionicons
                        name="checkmark"
                        size={22}
                        color={colors.text}
                      />
                    </View>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.settingsOption}
                  onPress={() => setSelectedTheme("dark")}
                >
                  <View style={styles.settingsOptionIcon}>
                    <Ionicons
                      name="moon-outline"
                      size={22}
                      color={colors.text}
                    />
                  </View>

                  <View style={styles.settingsOptionContent}>
                    <Text style={styles.settingsOptionTitle}>
                      {t("settings.dark")}
                    </Text>
                  </View>

                  {selectedTheme === "dark" && (
                    <View style={styles.settingsOptionIcon}>
                      <Ionicons
                        name="checkmark"
                        size={22}
                        color={colors.text}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              </>
            )}

            {activeTab === "language" && (
              <>
                <Text style={styles.modalTitle}>
                  {t("settings.chooseLanguage")}
                </Text>
                <TouchableOpacity
                  style={styles.settingsOption}
                  onPress={() => setSelectedLanguage("es")}
                >
                  <View style={styles.settingsOptionIcon}>
                    <Text style={{ fontSize: 22 }}>🇪🇸</Text>
                  </View>

                  <View style={styles.settingsOptionContent}>
                    <Text style={styles.settingsOptionTitle}>Español</Text>
                  </View>
                  {selectedLanguage === "es" && (
                    <View style={styles.settingsOptionIcon}>
                      <Ionicons
                        name="checkmark"
                        size={22}
                        color={colors.text}
                      />
                    </View>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.settingsOption}
                  onPress={() => setSelectedLanguage("en")}
                >
                  <View style={styles.settingsOptionIcon}>
                    <Text style={{ fontSize: 22 }}>🇬🇧</Text>
                  </View>

                  <View style={styles.settingsOptionContent}>
                    <Text style={styles.settingsOptionTitle}>English</Text>
                  </View>
                  {selectedLanguage === "en" && (
                    <View style={styles.settingsOptionIcon}>
                      <Ionicons
                        name="checkmark"
                        size={22}
                        color={colors.text}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              onPress={() => {
                setLanguage(selectedLanguage);
                setTheme(selectedTheme);
                onClose();
              }}
              style={[styles.button, styles.saveButton]}
            >
              <Text style={styles.primaryButtonText}>{t("settings.save")}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              style={[styles.button, styles.cancelButton]}
            >
              <Text style={styles.buttonText}>{t("settings.cancel")}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleDeleteAccount}
            disabled={deleting}
            style={[styles.deleteAccountButton, deleting && { opacity: 0.6 }]}
          >
            <Text style={styles.primaryButtonText}>
              {t("settings.deleteAccount")}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
