import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

type NotificationType = "alert" | "info" | "reminder";

type NotificationDetailData = {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timeAgo: string;
};

const ICON_CONFIG: Record<
  NotificationType,
  {
    name: keyof typeof Ionicons.glyphMap;
    bg: string;
    color: string;
    label: string;
  }
> = {
  alert: {
    name: "warning",
    bg: "#FDF0D5",
    color: "#E8A93B",
    label: "High Priority",
  },
  info: {
    name: "information-circle",
    bg: "#E1EEFB",
    color: "#3B82F6",
    label: "Update",
  },
  reminder: {
    name: "notifications",
    bg: "#EDEEF0",
    color: "#6B7280",
    label: "General",
  },
};

interface NotificationDetailModalProps {
  visible: boolean;
  item: NotificationDetailData | null;
  onClose: () => void;
}

export function NotificationDetailModal({
  visible,
  item,
  onClose,
}: NotificationDetailModalProps) {
  const insets = useSafeAreaInsets();

  if (!item) return null;

  const icon = ICON_CONFIG[item.type];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <TouchableOpacity
          style={styles.backdropTouch}
          activeOpacity={1}
          onPress={onClose}
        />

        <View
          style={[
            styles.sheet,
            { paddingBottom: insets.bottom + verticalScale(20) },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <View style={[styles.iconWrap, { backgroundColor: icon.bg }]}>
              <Ionicons
                name={icon.name}
                size={moderateScale(22)}
                color={icon.color}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.badge, { color: icon.color }]}>
                {icon.label}
              </Text>
              <Text style={styles.title}>{item.title}</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={10}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={moderateScale(22)} color="#8B8F96" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.description}>{item.description}</Text>
          </ScrollView>

          <Text style={styles.time}>{item.timeAgo}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  backdropTouch: { flex: 1 },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(12),
    maxHeight: "75%",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: -4 },
      },
      android: { elevation: 8 },
    }),
  },
  handle: {
    alignSelf: "center",
    width: scale(40),
    height: verticalScale(4),
    borderRadius: verticalScale(2),
    backgroundColor: "#E3E5E8",
    marginBottom: verticalScale(16),
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: scale(12),
    marginBottom: verticalScale(16),
  },
  iconWrap: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    justifyContent: "center",
    alignItems: "center",
  },
  badge: {
    fontSize: moderateScale(11),
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: verticalScale(2),
  },
  title: { fontSize: moderateScale(19), fontWeight: "700", color: "#1D1D1D" },
  closeBtn: { padding: scale(4) },
  bodyScroll: { flexGrow: 0 },
  bodyContent: { paddingBottom: verticalScale(12) },
  description: {
    fontSize: moderateScale(15),
    lineHeight: moderateScale(23),
    color: "#3A3D42",
  },
  time: {
    fontSize: moderateScale(12),
    color: "#B0B4BA",
    marginTop: verticalScale(12),
    borderTopWidth: 1,
    borderTopColor: "#F0F1F3",
    paddingTop: verticalScale(12),
  },
});
