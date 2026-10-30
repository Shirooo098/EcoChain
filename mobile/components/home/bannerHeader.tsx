
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  scale,
  moderateScale,
} from "react-native-size-matters";
import { router, useFocusEffect } from "expo-router";

import {
  fetchMyAnnouncements,
  getReadIds,
} from "../../lib/announcements";

import {
  fetchMyNotifications,
} from "../../lib/notifications";

export interface HeaderProps {
  userName?: string | null;
  avatarUri?: string | null;
  userId?: string | null;
}

export default function Header({
  userName,
  avatarUri,
  userId,
}: HeaderProps) {
  const [unreadCount, setUnreadCount] = useState(0);

  const loadUnreadCount = useCallback(async () => {
    if (!userId) {
      setUnreadCount(0);

      return;
    }

    const [announcements, personal, readIds] =
      await Promise.allSettled([
        fetchMyAnnouncements(),
        fetchMyNotifications(),
        getReadIds(userId),
      ]);

    let count = 0;

    if (
      announcements.status === "fulfilled" &&
      readIds.status === "fulfilled"
    ) {
      count += announcements.value.data.filter(
        (item) => !readIds.value.has(item.id),
      ).length;
    }

    if (personal.status === "fulfilled") {
      count += personal.value.filter(
        (item) => !item.isRead,
      ).length;
    }

    setUnreadCount(count);
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      void loadUnreadCount();
    }, [loadUnreadCount]),
  );

  return (
    <View style={styles.container}>
      {/* LEFT SIDE - PROFILE */}
      <TouchableOpacity
        style={styles.leftContainer}
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        activeOpacity={0.7}
        onPress={() => router.push("/profile")}
      >
        {avatarUri ? (
          <Image
            source={{ uri: avatarUri }}
            style={styles.avatarImage}
          />
        ) : (
          <View style={styles.avatar}>
            <Ionicons
              name="person"
              size={moderateScale(24)}
              color="#6B7280"
            />
          </View>
        )}

        <View style={styles.textContainer}>
          <Text style={styles.welcome} numberOfLines={1}>
            Welcome back,
          </Text>

          <Text style={styles.name} numberOfLines={1}>
            {userName || "Guest"}
          </Text>
        </View>
      </TouchableOpacity>

      {/* RIGHT SIDE - NOTIFICATION */}
      <TouchableOpacity
        style={styles.notificationButton}
        accessibilityRole="button"
        accessibilityLabel={
          unreadCount > 0
            ? `Open notifications, ${unreadCount} unread`
            : "Open notifications"
        }
        activeOpacity={0.75}
        onPress={() => {
          router.push("/notification" as any);
        }}
      >
        <Ionicons
          name="notifications-outline"
          size={moderateScale(22)}
          color="#2F5D8A"
        />

        {unreadCount > 0 && (
          <View style={styles.notificationBadge}>
            <Text style={styles.notificationBadgeText}>
              {unreadCount > 99 ? "99+" : unreadCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(16),
    minHeight: 56,
    paddingTop: 0,
    paddingBottom: 0,
  },

  leftContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
    paddingRight: scale(12),
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },

  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: scale(12),
    backgroundColor: "#E5E7EB",
  },

  textContainer: {
    flex: 1,
    minWidth: 0,
  },

  welcome: {
    fontSize: moderateScale(14),
    color: "#EEE7E7",
    fontFamily: "Inter_500Medium",
  },

  name: {
    fontSize: moderateScale(22),
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
  },

  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE4EE",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",

    shadowColor: "#1A2230",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    elevation: 3,
  },

  notificationBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 4,
    backgroundColor: "#EF4444",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  notificationBadgeText: {
    color: "#FFFFFF",
    fontSize: moderateScale(9),
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
});
