
import React, { useState } from "react";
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
import { router } from "expo-router";

export interface HeaderProps {
  userName?: string | null;
  avatarUri?: string | null;
}

export default function Header({
  userName,
  avatarUri,
}: HeaderProps) {
  const [hasUnread, setHasUnread] = useState(true);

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
          <Text
            style={styles.welcome}
            numberOfLines={1}
          >
            Welcome back,
          </Text>

          <Text
            style={styles.name}
            numberOfLines={1}
          >
            {userName || "Guest"}
          </Text>
        </View>
      </TouchableOpacity>

      {/* RIGHT SIDE - NOTIFICATION */}
      <TouchableOpacity
        style={styles.notificationButton}
        accessibilityRole="button"
        accessibilityLabel={
          hasUnread
            ? "Open notifications, unread"
            : "Open notifications"
        }
        activeOpacity={0.75}
        onPress={() => {
          setHasUnread(false);
          router.push("/notification" as any);
        }}
      >
        <Ionicons
          name="notifications-outline"
          size={moderateScale(22)}
          color="#2F5D8A"
        />

        {hasUnread && (
          <View style={styles.redDot} />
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

    // Same header height as Rewards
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

    shadowColor: "#1A2230",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    elevation: 3,
  },

redDot: {
  position: "absolute",

  top: 12,
  right: 13,

  width: 8,
  height: 8,
  borderRadius: 4,

  backgroundColor: "#EF4444",

  borderWidth: 1.5,
  borderColor: "#FFFFFF",
},
});
