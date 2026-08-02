import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

type NotificationType = "reward" | "alert" | "info" | "reminder";

type NotificationItemData = {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timeAgo: string;
  unread?: boolean;
};

type NotificationProps = {
  data?: NotificationItemData[];
  onBack?: () => void;
  onItemPress?: (item: NotificationItemData) => void;
};

// TODO: replace with real data from backend once notifications API is ready.
const mockData: NotificationItemData[] = [
  {
    id: "1",
    type: "reward",
    title: "Reward Claimed!",
    description: "You successfully redeemed Jollibee ₦50 Voucher.",
    timeAgo: "2 hours ago",
    unread: true,
  },
  {
    id: "2",
    type: "alert",
    title: "Kiosk K-204 Offline",
    description: "The kiosk at San Isidro is currently under maintenance.",
    timeAgo: "5 hours ago",
    unread: true,
  },
  {
    id: "3",
    type: "info",
    title: "New Campaign: Plastic Free July",
    description: "Join the community challenge and earn 2x points on plastic deposits!",
    timeAgo: "1 day ago",
  },
  {
    id: "4",
    type: "reminder",
    title: "Weekly Goal Almost Met",
    description: "You are only 0.5kg away from your weekly recycling goal.",
    timeAgo: "2 days ago",
  },
];

const ICON_CONFIG: Record<
  NotificationType,
  {
    name: keyof typeof Ionicons.glyphMap;
    bg: string;
    color: string;
  }
> = {
  reward: { name: "gift", bg: "#E3F5E8", color: "#22C55E" },
  alert: { name: "warning", bg: "#FDF0D5", color: "#E8A93B" },
  info: { name: "information-circle", bg: "#E1EEFB", color: "#3B82F6" },
  reminder: { name: "notifications", bg: "#EDEEF0", color: "#6B7280" },
};

function NotificationCard({
  item,
  onPress,
}: {
  item: NotificationItemData;
  onPress?: () => void;
}) {
  const icon = ICON_CONFIG[item.type];

  return (
    <TouchableOpacity
      style={[styles.card, item.unread && styles.cardUnread]}
      activeOpacity={0.7}
      onPress={onPress}
    >
      {item.unread && <View style={styles.accentBar} />}

      <View style={[styles.iconWrap, { backgroundColor: icon.bg }]}>
        <Ionicons name={icon.name} size={moderateScale(20)} color={icon.color} />
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDescription}>{item.description}</Text>
        <Text style={styles.cardTime}>{item.timeAgo}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function Notification({
  data = mockData,
  onBack,
  onItemPress,
}: NotificationProps) {
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + verticalScale(12) }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={moderateScale(22)} color="#1D1D1D" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Notifications</Text>
      </View>

      {/* List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + verticalScale(24) },
        ]}
      >
        {data.map((item) => (
          <NotificationCard
            key={item.id}
            item={item}
            onPress={() => onItemPress?.(item)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(16),
  },

  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    marginRight: scale(14),
  },

  headerTitle: {
    fontSize: moderateScale(24),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  listContent: {
    paddingHorizontal: scale(18),
    gap: verticalScale(14),
  },

  card: {
    flexDirection: "row",
    alignItems: "flex-start",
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

  cardUnread: {
    borderColor: "#BFE6C9",
    backgroundColor: "#FAFEFB",
  },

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
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
    marginLeft: scale(4),
  },

  cardBody: {
    flex: 1,
  },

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