
import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Modal,
  ScrollView,
} from "react-native";

import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

import Ionicons from "@expo/vector-icons/Ionicons";

import {
  fetchMyAnnouncements,
  getReadIds,
  markAsRead,
  timeAgo,
  type RawAnnouncement,
} from "../../lib/announcements";

import { useAuth } from "../../hooks/use-auth";

const ACCENT = "#2F5D8A";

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
    name: "warning-outline",
    bg: "#FDF0D5",
    color: "#C58A28",
  },
  info: {
    name: "information-circle-outline",
    bg: "#DCE6F4",
    color: ACCENT,
  },
  reminder: {
    name: "notifications-outline",
    bg: "#E8EDF4",
    color: "#6B7A90",
  },
};

function priorityToType(
  priority: RawAnnouncement["priority"],
): NotificationType {
  if (priority === "high") return "alert";
  if (priority === "low") return "reminder";
  return "info";
}

// Notification card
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
      style={[
        styles.card,
        item.unread && styles.cardUnread,
      ]}
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${
        item.unread ? "unread" : "read"
      }`}
    >
      {item.unread && (
        <View style={styles.accentBar} />
      )}

      <View
        style={[
          styles.iconWrap,
          { backgroundColor: icon.bg },
        ]}
      >
        <Ionicons
          name={icon.name}
          size={moderateScale(20)}
          color={icon.color}
        />
      </View>

      <View style={styles.cardBody}>
        <View style={styles.titleRow}>
          <Text style={styles.cardTitle}>
            {item.title}
          </Text>

          {item.unread && (
            <View style={styles.unreadDot} />
          )}
        </View>

        <Text
          style={styles.cardDescription}
          numberOfLines={3}
        >
          {item.description}
        </Text>

        <View style={styles.timeRow}>
          <Ionicons
            name="time-outline"
            size={moderateScale(12)}
            color="#6B7A90"
          />

          <Text style={styles.cardTime}>
            {item.timeAgo}
          </Text>

          <View style={styles.readMoreWrap}>
            <Text style={styles.readMoreText}>
              Read more
            </Text>

            <Ionicons
              name="chevron-forward"
              size={moderateScale(12)}
              color={ACCENT}
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// Main notification screen
export default function Notification() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const userId = user?.id;

  const [items, setItems] = useState<
    NotificationItemData[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);

  const [
    selectedNotification,
    setSelectedNotification,
  ] = useState<NotificationItemData | null>(null);

  // Refresh notifications
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [result, readIds] = await Promise.all([
        fetchMyAnnouncements(),
        getReadIds(userId),
      ]);

      setStale(result.stale);

      setItems(
        result.data.map((a) => ({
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
        err instanceof Error
          ? err.message
          : "Failed to load notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Initial fetch
  useEffect(() => {
    let cancelled = false;

    const fetchNotifications = async () => {
      try {
        const [result, readIds] = await Promise.all([
          fetchMyAnnouncements(),
          getReadIds(userId),
        ]);

        if (cancelled) return;

        setStale(result.stale);

        setItems(
          result.data.map((a) => ({
            id: a.id,
            type: priorityToType(a.priority),
            title: a.title,
            description: a.description,
            timeAgo: timeAgo(a.sentAt),
            unread: !readIds.has(a.id),
          })),
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load notifications.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchNotifications();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Open announcement popup
  const handlePress = async (
    item: NotificationItemData,
  ) => {
    // Open popup immediately
    setSelectedNotification(item);

    // Already read
    if (!item.unread) return;

    try {
      await markAsRead(item.id, userId);

      setItems((prev) =>
        prev.map((n) =>
          n.id === item.id
            ? { ...n, unread: false }
            : n,
        ),
      );
    } catch (err) {
      console.warn(
        "Failed to mark notification as read:",
        err,
      );
    }
  };

  const closeModal = () => {
    setSelectedNotification(null);
  };

  const unreadCount = items.filter(
    (item) => item.unread,
  ).length;

  return (
    <View style={styles.root}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop:
              insets.top + verticalScale(6),
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.6}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={moderateScale(20)}
            color="#1A2230"
          />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>
            Notifications
          </Text>

          <Text style={styles.headerSubtitle}>
            Stay updated with EcoChain
          </Text>
        </View>

        {stale && (
          <View style={styles.offlineBadge}>
            <Text style={styles.offlineText}>
              Offline
            </Text>
          </View>
        )}
      </View>

      {/* Notification summary */}
      {!loading && !error && (
        <View style={styles.summaryRow}>
          <Text style={styles.sectionLabel}>
            Recent notifications
          </Text>

          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>
                {unreadCount} unread
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Main content */}
      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator
            size="large"
            color={ACCENT}
          />

          <Text style={styles.loadingText}>
            Loading notifications...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.centerContent}>
          <Ionicons
            name="alert-circle-outline"
            size={moderateScale(42)}
            color="#B45353"
          />

          <Text style={styles.stateText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => void load()}
          >
            <Text style={styles.retryText}>
              Try again
            </Text>
          </TouchableOpacity>
        </View>
      ) : items.length === 0 ? (
        <View style={styles.centerContent}>
          <View style={styles.emptyIconWrap}>
            <Ionicons
              name="notifications-outline"
              size={moderateScale(34)}
              color={ACCENT}
            />
          </View>

          <Text style={styles.emptyTitle}>
            No notifications yet
          </Text>

          <Text style={styles.stateText}>
            Youre all caught up! New announcements
            and updates will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NotificationCard
              item={item}
              onPress={() => void handlePress(item)}
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            {
              paddingBottom:
                insets.bottom + verticalScale(100),
            },
          ]}
        />
      )}

      {/* Announcement details modal */}
      <Modal
        visible={selectedNotification !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {selectedNotification && (
              <>
                {/* Modal header */}
                <View style={styles.modalHeader}>
                  <View
                    style={[
                      styles.modalIconWrap,
                      {
                        backgroundColor:
                          ICON_CONFIG[
                            selectedNotification.type
                          ].bg,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        ICON_CONFIG[
                          selectedNotification.type
                        ].name
                      }
                      size={moderateScale(24)}
                      color={
                        ICON_CONFIG[
                          selectedNotification.type
                        ].color
                      }
                    />
                  </View>

                  <TouchableOpacity
                    style={styles.modalCloseButton}
                    onPress={closeModal}
                    accessibilityRole="button"
                    accessibilityLabel="Close announcement"
                  >
                    <Ionicons
                      name="close"
                      size={moderateScale(22)}
                      color="#6B7A90"
                    />
                  </TouchableOpacity>
                </View>

                {/* Announcement title */}
                <Text style={styles.modalTitle}>
                  {selectedNotification.title}
                </Text>

                {/* Announcement time */}
                <View style={styles.modalTimeRow}>
                  <Ionicons
                    name="time-outline"
                    size={moderateScale(14)}
                    color="#6B7A90"
                  />

                  <Text style={styles.modalTime}>
                    {selectedNotification.timeAgo}
                  </Text>
                </View>

                {/* Divider */}
                <View style={styles.modalDivider} />

                {/* Full announcement */}
                <ScrollView
                  style={styles.modalScroll}
                  showsVerticalScrollIndicator={false}
                  nestedScrollEnabled
                >
                  <Text style={styles.modalDescription}>
                    {selectedNotification.description}
                  </Text>
                </ScrollView>

                {/* Close action */}
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={closeModal}
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalButtonText}>
                    Got it
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#EAF0F8",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(16),
  },

  backButton: {
    width: scale(32),
    height: scale(32),
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(8),
  },

  headerText: {
    flex: 1,
  },

  headerTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#1A2230",
  },

  headerSubtitle: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },

  offlineBadge: {
    backgroundColor: "#FDF0D5",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(5),
    borderRadius: scale(8),
  },

  offlineText: {
    fontSize: moderateScale(10),
    fontWeight: "600",
    color: "#B7791F",
  },

  // Summary
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(20),
    marginBottom: verticalScale(12),
  },

  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
  },

  unreadBadge: {
    backgroundColor: "#DCE6F4",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(5),
    borderRadius: scale(20),
  },

  unreadBadgeText: {
    fontSize: moderateScale(10),
    fontWeight: "700",
    color: ACCENT,
  },

  // Notification list
  listContent: {
    paddingHorizontal: scale(16),
    gap: verticalScale(12),
  },

  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    padding: scale(16),
    overflow: "hidden",
  },

  cardUnread: {
    backgroundColor: "#F8FBFF",
    borderColor: "#B8CDE5",
  },

  accentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: scale(4),
    backgroundColor: ACCENT,
  },

  iconWrap: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },

  cardBody: {
    flex: 1,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(6),
  },

  cardTitle: {
    flex: 1,
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#1A2230",
  },

  unreadDot: {
    width: scale(7),
    height: scale(7),
    borderRadius: scale(4),
    backgroundColor: ACCENT,
    marginLeft: scale(8),
  },

  cardDescription: {
    fontSize: moderateScale(12),
    lineHeight: moderateScale(19),
    color: "#6B7A90",
  },

  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(5),
    marginTop: verticalScale(10),
  },

  cardTime: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
  },

  readMoreWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(2),
    marginLeft: "auto",
  },

  readMoreText: {
    fontSize: moderateScale(10),
    fontWeight: "600",
    color: ACCENT,
  },

  // Loading and empty states
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(28),
  },

  loadingText: {
    fontSize: moderateScale(12),
    color: "#6B7A90",
    marginTop: verticalScale(14),
  },

  stateText: {
    fontSize: moderateScale(12),
    lineHeight: moderateScale(19),
    color: "#6B7A90",
    textAlign: "center",
    marginTop: verticalScale(12),
  },

  emptyIconWrap: {
    width: scale(72),
    height: scale(72),
    borderRadius: scale(18),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(16),
  },

  emptyTitle: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#1A2230",
  },

  retryBtn: {
    backgroundColor: ACCENT,
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(12),
    borderRadius: scale(12),
    marginTop: verticalScale(20),
  },

  retryText: {
    fontSize: moderateScale(12),
    fontWeight: "700",
    color: "#FFFFFF",
  },

  // Announcement popup
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
  },

  modalContainer: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "80%",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(20),
    padding: scale(22),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(18),
  },

  modalIconWrap: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(14),
    alignItems: "center",
    justifyContent: "center",
  },

  modalCloseButton: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(10),
    backgroundColor: "#EAF0F8",
    alignItems: "center",
    justifyContent: "center",
  },

  modalTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#1A2230",
    lineHeight: moderateScale(25),
    marginBottom: verticalScale(10),
  },

  modalTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
  },

  modalTime: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
  },

  modalDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#E3E8EF",
    marginVertical: verticalScale(18),
  },

  modalScroll: {
    flexShrink: 1,
    marginBottom: verticalScale(20),
  },

  modalDescription: {
    fontSize: moderateScale(13),
    lineHeight: moderateScale(22),
    color: "#6B7A90",
  },

  modalButton: {
    backgroundColor: ACCENT,
    borderRadius: scale(12),
    paddingVertical: verticalScale(15),
    alignItems: "center",
    justifyContent: "center",
  },

  modalButtonText: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
