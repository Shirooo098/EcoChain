import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { router } from "expo-router";

export interface HeaderProps {
  userName?: string | null;
  avatarUri?: string | null;
}

export default function Header({ userName, avatarUri }: HeaderProps = {}) {
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 360;
  const styles = useMemo(() => createStyles(isSmallScreen), [isSmallScreen]);
  const [hasUnread, setHasUnread] = useState(true);

  return (
    <View className="flex-row items-center justify-between" style={styles.container}>
      {/* Left Side */}
      <TouchableOpacity
        className="flex-1 flex-row items-center"
        style={styles.leftContainer}
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        activeOpacity={0.7}
        onPress={() => router.push("/profile")}
      >
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
        ) : (
          <View className="items-center justify-center bg-[#E5E7EB]" style={styles.avatar}>
            <Ionicons
              name="person"
              size={moderateScale(24)}
              color="#6B7280"
            />
          </View>
        )}

        <View style={styles.textContainer}>
          <Text
            className="text-[#eee7e7]"
            style={styles.welcome}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            Welcome back,
          </Text>

          <Text
            className="text-white"
            style={styles.name}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {userName || "Guest"}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Right Side */}
      <View className="flex-row items-center" style={styles.rightContainer}>
        <TouchableOpacity
          className="items-center justify-center bg-white"
          style={styles.notificationButton}
          accessibilityRole="button"
          accessibilityLabel={hasUnread ? "Open notifications, unread" : "Open notifications"}
          onPress={() => {
          setHasUnread(false);
           router.push("/notification" as any);
        }}
          activeOpacity={0.7}
        >
          <Ionicons
            name="notifications-outline"
            size={moderateScale(isSmallScreen ? 20 : 22)}
            color="#333"
          />

          {hasUnread && <View className="absolute border border-white bg-[#EF4444]" style={styles.redDot} />}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const createStyles = (isSmallScreen: boolean) => StyleSheet.create({
  container: {
    paddingHorizontal: isSmallScreen ? scale(14) : scale(20),
    paddingTop: verticalScale(40),
    paddingBottom: verticalScale(10),


    borderBottomLeftRadius: moderateScale(18),
    borderBottomRightRadius: moderateScale(18),
  },

  leftContainer: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
  },

  textContainer: {
    flex: 1,
    minWidth: 0,
  },

  avatar: {
    width: moderateScale(isSmallScreen ? 42 : 48),
    height: moderateScale(isSmallScreen ? 42 : 48),
    borderRadius: moderateScale(isSmallScreen ? 21 : 24),

    backgroundColor: "#E5E7EB",

    justifyContent: "center",
    alignItems: "center",

    marginRight: scale(12),
  },

  avatarImage: {
    width: moderateScale(isSmallScreen ? 42 : 48),
    height: moderateScale(isSmallScreen ? 42 : 48),
    borderRadius: moderateScale(isSmallScreen ? 21 : 24),
    marginRight: scale(12),
    backgroundColor: "#E5E7EB", // shows while the image loads
  },

  welcome: {
    fontSize: moderateScale(isSmallScreen ? 12 : 14),
    color: "#eee7e7",
    fontFamily: "Inter_500Medium",
  },

  name: {
    fontSize: moderateScale(isSmallScreen ? 18 : 22),
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
  },

  rightContainer: {
    flexShrink: 0,
  },

  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,

    backgroundColor: "#FFFFFF",

    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: moderateScale(10),

    shadowOffset: {
      width: 0,
      height: 3,
    },

    elevation: 4,
  },

  redDot: {
    position: "absolute",

    top: moderateScale(isSmallScreen ? 8 : 10),
    right: moderateScale(isSmallScreen ? 8 : 10),

    width: moderateScale(isSmallScreen ? 7 : 8),
    height: moderateScale(isSmallScreen ? 7 : 8),

    borderRadius: moderateScale(4),

    backgroundColor: "#EF4444",

    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
});
