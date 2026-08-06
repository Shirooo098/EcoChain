import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

const isSmallScreen = width < 360;

export interface HeaderProps {
  userName?: string | null;
}

export default function Header({ userName }: HeaderProps = {}) {
  const [hasUnread, setHasUnread] = useState(true);

  return (
    <View style={styles.container}>
      {/* Left Side */}
      <TouchableOpacity
  style={styles.leftContainer}
  activeOpacity={0.7}
  onPress={() => router.push("/profile")}
>
  <View style={styles.avatar}>
    <Ionicons
      name="person"
      size={moderateScale(24)}
      color="#6B7280"
    />
  </View>

  <View style={styles.textContainer}>
    <Text
      style={styles.welcome}
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      Welcome back,
    </Text>

    <Text
      style={styles.name}
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      {userName || "Guest"}
    </Text>
  </View>
</TouchableOpacity>

      {/* Right Side */}
      <View style={styles.rightContainer}>
        {/* Marikina Logo */}
        {/* <TouchableOpacity
          activeOpacity={0.8}
          style={styles.logoContainer}
          onPress={() =>
            openModal(
              "City Government of Marikina",
              "The City Government of Marikina is committed to promoting sustainable development, environmental protection, and responsible solid waste management through various city-wide programs and initiatives.",
              "EcoChain is developed to support Marikina City's recycling initiatives by encouraging residents to properly segregate recyclable materials, use smart recycling kiosks, and earn Eco-Reward Points for their participation.",
              require("../../assets/images/marikina.png"),
            )
          }
        >
          <Image
            source={require("../../assets/images/marikina.png")}
            style={styles.marikinaLogo}
            resizeMode="contain"
          />
        </TouchableOpacity> */}

        {/* CEMO Logo */}
        {/* <TouchableOpacity
          activeOpacity={0.8}
          style={styles.logoContainer}
          onPress={() =>
            openModal(
              "City Environment Management Office",
              "The City Environment Management Office (CEMO) is responsible for implementing Marikina City's environmental protection, waste management, and recycling programs to promote a cleaner and greener community.",
              "EcoChain partners with CEMO by providing a smart recycling kiosk that automatically identifies recyclable materials, records recycling transactions, and rewards citizens with Eco-Reward Points while supporting the city's recycling efforts.",
              require("../../assets/images/cemo.png"),
            )
          }
        >
          <Image
            source={require("../../assets/images/cemo.png")}
            style={styles.cemoLogo}
            resizeMode="contain"
          />
        </TouchableOpacity> */}

        {/* Notification */}
        {/* Notification */}

       <TouchableOpacity
  style={styles.notificationButton}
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

  {hasUnread && <View style={styles.redDot} />}
</TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: isSmallScreen ? scale(14) : scale(20),
    paddingTop: verticalScale(40),
    paddingBottom: verticalScale(10),

    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    borderBottomLeftRadius: moderateScale(18),
    borderBottomRightRadius: moderateScale(18),
  },

  leftContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0,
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
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
  },

  notificationButton: {
    width: moderateScale(isSmallScreen ? 36 : 42),
    height: moderateScale(isSmallScreen ? 36 : 42),
    borderRadius: moderateScale(isSmallScreen ? 18 : 21),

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
