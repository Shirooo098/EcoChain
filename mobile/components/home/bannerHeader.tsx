import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

const { width } = Dimensions.get("window");

const isSmallScreen = width < 360;

export default function Header() {
  return (
    <View style={styles.container}>
      {/* Left Side */}
      <View style={styles.leftContainer}>
        {/* User Avatar */}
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
            Guest
          </Text>
        </View>
      </View>

      {/* Right Side */}
      <View style={styles.rightContainer}>
        {/* Marikina Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require("../../assets/images/marikina.png")}
            style={styles.marikinaLogo}
            resizeMode="contain"
          />
        </View>

        {/* CEMO Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require("../../assets/images/cemo.png")}
            style={styles.cemoLogo}
            resizeMode="contain"
          />
        </View>

        {/* Notification */}
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons
            name="notifications-outline"
            size={moderateScale(isSmallScreen ? 20 : 22)}
            color="#333"
          />

          <View style={styles.redDot} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: isSmallScreen ? scale(14) : scale(20),
    paddingTop: verticalScale(50),
    paddingBottom: verticalScale(18),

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
    color: "#6B7280",
    fontFamily: "Inter_500Medium",
  },

  name: {
    fontSize: moderateScale(isSmallScreen ? 18 : 22),
    color: "#1F2937",
    fontFamily: "Inter_700Bold",
  },

  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
  },

  logoContainer: {
    width: moderateScale(isSmallScreen ? 36 : 42),
    height: moderateScale(isSmallScreen ? 36 : 42),
    borderRadius: moderateScale(isSmallScreen ? 18 : 21),

    backgroundColor: "#FFFFFF",

    justifyContent: "center",
    alignItems: "center",

    marginRight: isSmallScreen ? scale(5) : scale(8),

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: moderateScale(10),

    shadowOffset: {
      width: 0,
      height: 3,
    },

    elevation: 4,
  },

  marikinaLogo: {
    width: moderateScale(isSmallScreen ? 26 : 30),
    height: moderateScale(isSmallScreen ? 26 : 30),
  },

  cemoLogo: {
    width: moderateScale(isSmallScreen ? 28 : 34),
    height: moderateScale(isSmallScreen ? 28 : 34),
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