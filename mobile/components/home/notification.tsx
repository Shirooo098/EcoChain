import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import {
  fetchMyAnnouncements,
  getReadIds,
  markAsRead,
  timeAgo,
  type RawAnnouncement,
} from "../../lib/announcements";
import {
  fetchMyNotifications,
  markNotificationAsRead,
  type UserNotification,
} from "../../lib/notifications";
import { useAuth } from "../../hooks/use-auth";

const NAVY = "#2F5D8A";
const INK = "#1A2230";
const MUTED = "#6B7A90";
const BORDER = "#DDE4EE";

type Kind = "alert" | "info" | "reminder" | "cancelled";

type Entry = {
  key: string;
  source: "announcement" | "personal";
  id: string;
  kind: Kind;
  title: string;
  description: string;
  createdAt: string;
  unread: boolean;
  supportTicketId?: string | null;
};

const ICONS: Record<
  Kind,
  { name: keyof typeof Ionicons.glyphMap; color: string; bg: string }
> = {
  alert: { name: "warning-outline", color: "#B7791F", bg: "#FDF0D5" },
  info: { name: "information-circle-outline", color: NAVY, bg: "#DCE6F4" },
  reminder: { name: "notifications-outline", color: MUTED, bg: "#E8EDF4" },
  cancelled: { name: "close-circle-outline", color: "#B45353", bg: "#FBEAEA" },
};

const priorityKind = (priority: RawAnnouncement["priority"]): Kind =>
  priority === "high" ? "alert" : priority === "low" ? "reminder" : "info";

export default function Notification() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const userId = user?.id;
  const [items, setItems] = useState<Entry[]>([]);
  const [selected, setSelected] = useState<Entry | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [personalError, setPersonalError] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        // Allow announcements to load even if the personal notification API is temporarily unavailable.
        const [announcementResult, readResult, personalResult] =
          await Promise.allSettled([
            fetchMyAnnouncements(),
            getReadIds(userId),
            fetchMyNotifications(),
          ]);

        const announcements =
          announcementResult.status === "fulfilled"
            ? announcementResult.value
            : null;

        const readIds =
          readResult.status === "fulfilled"
            ? readResult.value
            : new Set<string>();

        const personal =
          personalResult.status === "fulfilled" ? personalResult.value : [];

        setOffline(Boolean(announcements?.stale));
        setPersonalError(personalResult.status === "rejected");

        if (!announcements && personalResult.status === "rejected") {
          throw new Error("Unable to load notifications. Please try again.");
        }

        const combined: Entry[] = [
          ...(announcements?.data ?? []).map(
            (a): Entry => ({
              key: `announcement:${a.id}`,
              source: "announcement",
              id: a.id,
              kind: priorityKind(a.priority),
              title: a.title,
              description: a.description,
              createdAt: a.sentAt,
              unread: !readIds.has(a.id),
            }),
          ),
          ...personal.map(
            (n: UserNotification): Entry => ({
              key: `personal:${n.id}`,
              source: "personal",
              id: n.id,
              kind: n.type === "redemption_cancelled" ? "cancelled" : "info",
              title: n.title,
              description: n.message,
              createdAt: n.createdAt,
              unread: !n.isRead,
              supportTicketId: n.supportTicketId,
            }),
          ),
        ].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );

        setItems(combined);
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Unable to load notifications.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [userId],
  );

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const openItem = async (item: Entry) => {
    setSelected(item);

    if (!item.unread) return;

    try {
      if (item.source === "personal") await markNotificationAsRead(item.id);
      else await markAsRead(item.id, userId);
      setItems((prev) =>
        prev.map((n) => (n.key === item.key ? { ...n, unread: false } : n)),
      );
      setSelected((prev) =>
        prev?.key === item.key ? { ...prev, unread: false } : prev,
      );
    } catch (e) {
      console.warn("Unable to mark notification as read:", e);
    }
  };

  const unreadCount = items.filter((n) => n.unread).length;

  return (
    <View style={styles.root}>
      <View
        style={[styles.header, { paddingTop: insets.top + verticalScale(6) }]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.back}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={moderateScale(21)} color={INK} />
        </TouchableOpacity>
       <View style={styles.headerText}>
  <Text style={styles.headerTitle}>
    Notifications
  </Text>

  <Text style={styles.headerSubtitle}>
    Stay updated with EcoChain
  </Text>
</View>
        {offline && <Text style={styles.offline}>Offline</Text>}
      </View>
      <View style={styles.summary}>
        <Text style={styles.summaryText}>Recent notifications</Text>
        {unreadCount > 0 && (
          <Text style={styles.unreadBadge}>{unreadCount} unread</Text>
        )}
      </View>
      {personalError && !loading && (
        <Text style={styles.warning}>
          Personal notifications couldnt load. Pull down to retry.
        </Text>
      )}
      {loading && items.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={NAVY} size="large" />
          <Text style={styles.subtitle}>Loading notifications...</Text>
        </View>
      ) : error && items.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.subtitle}>{error}</Text>
          <TouchableOpacity onPress={() => void load()} style={styles.action}>
            <Text style={styles.actionText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.key}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void load(true)}
              tintColor={NAVY}
            />
          }
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + verticalScale(45) },
          ]}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons
                name="notifications-outline"
                color={NAVY}
                size={moderateScale(38)}
              />
              <Text style={styles.emptyTitle}>No notifications yet</Text>
              <Text style={styles.subtitle}>
                Announcements and reward updates will appear here.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const icon = ICONS[item.kind];

            return (
              <TouchableOpacity
                style={[styles.card, item.unread && styles.cardUnread]}
                activeOpacity={0.75}
                onPress={() => void openItem(item)}
              >
                {item.unread && <View style={styles.accent} />}
                <View style={[styles.iconBox, { backgroundColor: icon.bg }]}>
                  <Ionicons
                    name={icon.name}
                    size={moderateScale(21)}
                    color={icon.color}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.titleRow}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    {item.unread && <View style={styles.dot} />}
                  </View>
                  <Text style={styles.description} numberOfLines={3}>
                    {item.description}
                  </Text>
                  <View style={styles.bottomRow}>
                    <Ionicons
                      name="time-outline"
                      size={moderateScale(12)}
                      color={MUTED}
                    />
                    <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
                    <Text style={styles.readMore}>Read more ›</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
      <Modal
        visible={selected !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
        statusBarTranslucent
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            {selected && (
              <>
                <View style={styles.modalHeader}>
                  <View
                    style={[
                      styles.iconBox,
                      { backgroundColor: ICONS[selected.kind].bg },
                    ]}
                  >
                    <Ionicons
                      name={ICONS[selected.kind].name}
                      size={moderateScale(24)}
                      color={ICONS[selected.kind].color}
                    />
                  </View>
                  <TouchableOpacity
                    onPress={() => setSelected(null)}
                    style={styles.close}
                  >
                    <Ionicons
                      name="close"
                      size={moderateScale(23)}
                      color={MUTED}
                    />
                  </TouchableOpacity>
                </View>
                <Text style={styles.modalTitle}>{selected.title}</Text>
                <Text style={styles.time}>{timeAgo(selected.createdAt)}</Text>
                <View style={styles.rule} />
                <ScrollView
                  style={styles.modalScroll}
                  showsVerticalScrollIndicator={false}
                >
                  <Text style={styles.modalDescription}>
                    {selected.description}
                  </Text>
                </ScrollView>
                {selected.kind === "cancelled" && (
                  <View style={styles.refundBanner}>
                    <Ionicons
                      name="checkmark-circle-outline"
                      color="#287954"
                      size={moderateScale(19)}
                    />
                    <Text style={styles.refundText}>
                      Points refunded to your account
                    </Text>
                  </View>
                )}
                <TouchableOpacity
                  style={styles.action}
                  onPress={() => {
                    const ticketId = selected.supportTicketId;
                    setSelected(null);

                    if (ticketId) {
                      router.push(`/profile/support-tickets/${ticketId}`);
                    }
                  }}
                  accessibilityRole="button"
                >
                  <Text style={styles.actionText}>
                    {selected.supportTicketId ? "View ticket" : "Got it"}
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
  root: { flex: 1, backgroundColor: "#EAF0F8" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(17),
  },
  back: {
    width: scale(35),
    height: scale(35),
    justifyContent: "center",
    marginRight: scale(8),
  },
  headerText: {
  flex: 1,
  alignItems: "flex-start",
  justifyContent: "center",
},

headerTitle: {
  fontSize: moderateScale(20),
  fontWeight: "700",
  color: "#1A2230",
  textAlign: "left",
},
headerSubtitle: {
  fontSize: moderateScale(11),
  color: "#6B7A90",
  marginTop: verticalScale(4),
  textAlign: "left",
},
  subtitle: {
    fontSize: moderateScale(12),
    color: MUTED,
    marginTop: verticalScale(4),
    textAlign: "center",
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(20),
    marginBottom: verticalScale(12),
  },
  summaryText: { color: MUTED, fontSize: moderateScale(11) },
  unreadBadge: {
    color: NAVY,
    backgroundColor: "#DCE6F4",
    borderRadius: scale(20),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(5),
    fontSize: moderateScale(10),
    fontWeight: "700",
  },
  offline: { color: "#B7791F", fontSize: moderateScale(11) },
  warning: {
    marginHorizontal: scale(16),
    marginBottom: verticalScale(10),
    color: "#B7791F",
    fontSize: moderateScale(11),
  },
  list: { paddingHorizontal: scale(16), gap: verticalScale(12), flexGrow: 1 },
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: 1,
    borderColor: BORDER,
    padding: scale(15),
    overflow: "hidden",
  },
  cardUnread: { backgroundColor: "#F8FBFF", borderColor: "#B8CDE5" },
  accent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: scale(4),
    backgroundColor: NAVY,
  },
  iconBox: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(12),
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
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
    color: INK,
  },
  dot: {
    width: scale(7),
    height: scale(7),
    borderRadius: scale(4),
    backgroundColor: NAVY,
    marginLeft: scale(8),
  },
  description: {
    fontSize: moderateScale(12),
    lineHeight: moderateScale(19),
    color: MUTED,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(5),
    marginTop: verticalScale(11),
  },
  time: { fontSize: moderateScale(11), color: MUTED },
  readMore: {
    marginLeft: "auto",
    fontSize: moderateScale(11),
    color: NAVY,
    fontWeight: "600",
  },
  center: {
    flex: 1,
    minHeight: verticalScale(230),
    alignItems: "center",
    justifyContent: "center",
    padding: scale(28),
  },
  emptyTitle: {
    marginTop: verticalScale(12),
    color: INK,
    fontWeight: "700",
    fontSize: moderateScale(14),
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,25,40,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: scale(20),
  },
  modal: {
    width: "100%",
    maxHeight: "78%",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(18),
    padding: scale(20),
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(10),
  },
  close: { padding: scale(5) },
  modalTitle: {
    color: INK,
    fontSize: moderateScale(18),
    fontWeight: "700",
    marginBottom: verticalScale(8),
  },
  rule: {
    height: 1,
    backgroundColor: BORDER,
    marginVertical: verticalScale(15),
  },
  modalScroll: { flexGrow: 0, marginBottom: verticalScale(15) },
  modalDescription: {
    color: INK,
    fontSize: moderateScale(13),
    lineHeight: moderateScale(21),
  },
  refundBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(8),
    backgroundColor: "#E7F5ED",
    padding: scale(12),
    borderRadius: scale(10),
    marginBottom: verticalScale(14),
  },
  refundText: {
    color: "#287954",
    fontSize: moderateScale(12),
    fontWeight: "600",
    flex: 1,
  },
  action: {
    backgroundColor: "#141D2B",
    borderRadius: scale(11),
    alignItems: "center",
    paddingVertical: verticalScale(13),
    paddingHorizontal: scale(20),
    marginTop: verticalScale(10),
  },
  actionText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: moderateScale(12),
  },
  
});
