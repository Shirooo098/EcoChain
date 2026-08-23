import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { router } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import { fetchMyAnnouncements, getReadIds, markAsRead, timeAgo, RawAnnouncement } from "../../lib/announcements";
import { NotificationDetailModal } from "./notification-detail-modal";

type NotificationType = "alert" | "info" | "reminder";

type NotificationItemData = {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timeAgo: string;
  unread: boolean;
};

const ICON_CONFIG: Record<
  NotificationType,
  {
    name: keyof typeof Ionicons.glyphMap;
    bg: string;
    color: string;
  }
> = {
  alert: {
    name: "warning",
    bg: "#FDF0D5",
    color: "#E8A93B",
  },
  info: {
    name: "information-circle",
    bg: "#E1EEFB",
    color: "#3B82F6",
  },
  reminder: {
    name: "notifications",
    bg: "#EDEEF0",
    color: "#6B7280",
  },
};

function priorityToType(priority: RawAnnouncement["priority"]): NotificationType {
  if (priority === "high") return "alert";
  if (priority === "low") return "reminder";
  return "info";
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function NotificationCard({ item, onPress }: { item: NotificationItemData; onPress: () => void }) {
  const icon = ICON_CONFIG[item.type];

  return (
    <TouchableOpacity style={[styles.card, item.unread && styles.cardUnread]} activeOpacity={0.7} onPress={onPress}>
      {item.unread && <View style={styles.accentBar} />}

      <View style={[styles.iconWrap, { backgroundColor: icon.bg }]}>
        <Ionicons name={icon.name} size={moderateScale(20)} color={icon.color} />
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.cardFooterRow}>
          <Text style={styles.cardTime}>{item.timeAgo}</Text>
          <Text style={styles.readMore}>Tap to view</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function Notification() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<NotificationItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<NotificationItemData | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const load = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setLoading(true);
    setError(null);
    try {
      const [raw, readIds] = await Promise.all([fetchMyAnnouncements(), getReadIds()]);
      setItems(
        raw.map((a) => ({
          id: a.id,
          type: priorityToType(a.priority),
          title: a.title,
          description: stripHtml(a.description),
          timeAgo: timeAgo(a.sentAt),
          unread: !readIds.has(a.id),
        })),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load notifications.");
    } finally {
      if (!opts?.silent) setLoading(false);
    }
  }, []);

  // Initial load on first mount
  useEffect(() => {
    load();
  }, [load]);

  // Refetch every time this screen becomes focused (e.g. navigating back
  // to it from Home) so a new announcement sent while the app was open
  // shows up without needing a full app reload. Silent so it doesn't
  // flash the full-screen loading spinner on every return visit.
  useFocusEffect(
    useCallback(() => {
      load({ silent: true });
    }, [load]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load({ silent: true });
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  const unreadCount = useMemo(() => items.filter((n) => n.unread).length, [items]);

  const handlePress = async (item: NotificationItemData) => {
    if (item.unread) {
      await markAsRead(item.id);
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)));
    }
    setSelectedItem(item);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
  };

  const handleMarkAllAsRead = async () => {
    const unreadItems = items.filter((n) => n.unread);
    if (unreadItems.length === 0) return;

    setIsMarkingAll(true);
    try {
      await Promise.all(unreadItems.map((n) => markAsRead(n.id)));
      setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
    } catch (err) {
      console.warn("Failed to mark all notifications as read", err);
    } finally {
      setIsMarkingAll(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + verticalScale(12) }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={moderateScale(28)} color="#1D1D1D" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>

        {unreadCount > 0 && (
          <TouchableOpacity
            style={styles.markAllBtn}
            onPress={handleMarkAllAsRead}
            disabled={isMarkingAll}
            activeOpacity={0.7}
          >
            {isMarkingAll ? (
              <ActivityIndicator size="small" color="#6EA4D7" />
            ) : (
              <Text style={styles.markAllText}>Mark all read</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator size="large" color="#6EA4D7" />
        </View>
      ) : error ? (
        <View style={styles.stateWrap}>
          <Text style={styles.stateText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => load()}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : items.length === 0 ? (
        <View style={styles.stateWrap}>
          <Text style={styles.stateText}>No notifications yet.</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={["#6EA4D7"]} tintColor="#6EA4D7" />
          }
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + verticalScale(100) },
          ]}
        >
          {items.map((item) => (
            <NotificationCard key={item.id} item={item} onPress={() => handlePress(item)} />
          ))}
        </ScrollView>
      )}

      <NotificationDetailModal visible={modalVisible} item={selectedItem} onClose={handleCloseModal} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(16),
  },
  backButton: { width: moderateScale(40), height: moderateScale(40), borderRadius: moderateScale(20), justifyContent: "center", alignItems: "center", marginRight: scale(14) },
  headerTitle: { fontSize: moderateScale(28), fontWeight: "700", color: "#1D1D1D", flex: 1 },
  markAllBtn: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    minWidth: scale(96),
    alignItems: "flex-end",
  },
  markAllText: { fontSize: moderateScale(13), fontWeight: "600", color: "#6EA4D7" },
  stateWrap: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: scale(20) },
  stateText: { fontSize: moderateScale(14), color: "#8B8F96", textAlign: "center" },
  retryBtn: { marginTop: verticalScale(14), paddingHorizontal: scale(20), paddingVertical: verticalScale(10), backgroundColor: "#6EA4D7", borderRadius: moderateScale(12) },
  retryText: { color: "#FFF", fontWeight: "700" },
  listContent: { paddingHorizontal: scale(18), gap: verticalScale(14) },
  card: {
    flexDirection: "row", alignItems: "flex-start", backgroundColor: "#fff", borderRadius: scale(16),
    padding: scale(16), borderWidth: 1, borderColor: "#EEF0F2", overflow: "hidden",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 1 },
    }),
  },
  cardUnread: { borderColor: "#BFE6C9", backgroundColor: "#FAFEFB" },
  accentBar: { position: "absolute", left: 0, top: 0, bottom: 0, width: scale(5), backgroundColor: "#1B4444" },
  iconWrap: { width: moderateScale(40), height: moderateScale(40), borderRadius: moderateScale(20), justifyContent: "center", alignItems: "center", marginRight: scale(12), marginLeft: scale(4) },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: moderateScale(15), fontWeight: "700", color: "#1D1D1D", marginBottom: verticalScale(4) },
  cardDescription: { fontSize: moderateScale(13), color: "#8B8F96", lineHeight: moderateScale(18) },
  cardFooterRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: verticalScale(8) },
  cardTime: { fontSize: moderateScale(12), color: "#B0B4BA" },
  readMore: { fontSize: moderateScale(11), color: "#6EA4D7", fontWeight: "600" },
});