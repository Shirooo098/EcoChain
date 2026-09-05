import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  fetchMyAnnouncements,
  getReadIds,
  markAsRead,
  timeAgo,
  RawAnnouncement,
} from "../../lib/announcements";
import { useAuth } from "../../hooks/use-auth";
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

function priorityToType(
  priority: RawAnnouncement["priority"],
): NotificationType {
  if (priority === "high") return "alert";
  if (priority === "low") return "reminder";
  return "info";
}

function NotificationCard({
  item,
  onPress,
}: {
  item: NotificationItemData;
  onPress: () => void;
}) {
  const icon = ICON_CONFIG[item.type];

  return (
    <TouchableOpacity
      className="bg-white"
      style={[styles.card, item.unread && styles.cardUnread]}
      activeOpacity={0.7}
      onPress={onPress}
    >
      {item.unread && <View style={styles.accentBar} />}

        <View className="items-center justify-center" style={[styles.iconWrap, { backgroundColor: icon.bg }]}>
        <Ionicons
          name={icon.name}
          size={moderateScale(20)}
          color={icon.color}
        />
      </View>

      <View style={styles.cardBody}>
      <Text className="text-[#1D1D1D]" style={styles.cardTitle}>{item.title}</Text>
      <Text className="text-[#8E9892]" style={styles.cardDescription}>{item.description}</Text>
      <Text className="text-[#A0A0A0]" style={styles.cardTime}>{item.timeAgo}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function Notification() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<NotificationItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const { user } = useAuth();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [result, readIds] = await Promise.all([
        fetchMyAnnouncements(),
        getReadIds(user?.id),
      ]);
      const raw = result.data;
      setStale(result.stale);
      setItems(
        raw.map((a) => ({
          id: a.id,
          type: priorityToType(a.priority),
          title: a.title,
          description: a.description,
          timeAgo: timeAgo(a.sentAt),
          unread: !readIds.has(a.id),
        })),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePress = async (item: NotificationItemData) => {
    if (item.unread) {
      await markAsRead(item.id, user?.id);
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)),
      );
    }
  };

  return (
    <View className="flex-1 bg-white">
      <View
        className="flex-row items-center"
        style={[styles.header, { paddingTop: insets.top + verticalScale(12) }]}
      >
        <TouchableOpacity
          className="items-center justify-center"
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={moderateScale(28)}
            color="#1D1D1D"
          />
        </TouchableOpacity>
        <Text className="text-[#1D1D1D]" style={styles.headerTitle}>Notifications</Text>
        {stale && <Text style={styles.stateText}>Offline</Text>}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center" style={{ paddingHorizontal: scale(20) }}>
          <ActivityIndicator size="large" color="#6EA4D7" />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center" style={{ paddingHorizontal: scale(20) }}>
        <Text className="text-center text-[#8E9892]" style={styles.stateText}>{error}</Text>
        <TouchableOpacity className="bg-[#6EA4D7]" style={styles.retryBtn} onPress={load}>
          <Text className="text-white" style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : items.length === 0 ? (
        <View className="flex-1 items-center justify-center" style={{ paddingHorizontal: scale(20) }}>
          <Text style={styles.stateText}>No notifications yet.</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NotificationCard
              item={item}
              onPress={() => handlePress(item)}
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + verticalScale(24) },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(16),
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(14),
  },
  headerTitle: {
    fontSize: moderateScale(28),
    fontWeight: "700",
    color: "#1D1D1D",
  },
  stateText: {
    fontSize: moderateScale(14),
    color: "#8B8F96",
    textAlign: "center",
  },
  retryBtn: {
    marginTop: verticalScale(14),
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(10),
    backgroundColor: "#6EA4D7",
    borderRadius: moderateScale(12),
  },
  retryText: { color: "#FFF", fontWeight: "700" },
  listContent: { paddingHorizontal: scale(18), gap: verticalScale(14) },
  card: {
    backgroundColor: "#fff",
    borderRadius: scale(16),
    padding: scale(16),
    borderWidth: 1,
    borderColor: "#EEF0F2",
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 1 },
    }),
  },
  cardUnread: { borderColor: "#BFE6C9", backgroundColor: "#FAFEFB" },
  accentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: scale(5),
    backgroundColor: "#1B4444",
  },
  iconWrap: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    marginRight: scale(12),
    marginLeft: scale(4),
  },
  cardBody: { flex: 1 },
  cardTitle: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#1D1D1D",
    marginBottom: verticalScale(4),
  },
  cardDescription: {
    fontSize: moderateScale(13),
    color: "#8B8F96",
    lineHeight: moderateScale(18),
  },
  cardTime: {
    fontSize: moderateScale(12),
    color: "#B0B4BA",
    marginTop: verticalScale(8),
  },
});
