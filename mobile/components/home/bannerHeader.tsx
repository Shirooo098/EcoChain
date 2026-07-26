import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  Modal,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

const { width } = Dimensions.get("window");

const isSmallScreen = width < 360;

export default function Header() {
  const [modalVisible, setModalVisible] = useState(false);

  const [modalData, setModalData] = useState({
    title: "",
    description: "",
    role: "",
    logo: null as any,
  });

  const openModal = (
    title: string,
    description: string,
    role: string,
    logo: any,
  ) => {
    setModalData({
      title,
      description,
      role,
      logo,
    });

    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      {/* Left Side */}
      <View style={styles.leftContainer}>
        {/* User Avatar */}
        <View style={styles.avatar}>
          <Ionicons name="person" size={moderateScale(24)} color="#6B7280" />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.welcome} numberOfLines={1} ellipsizeMode="tail">
            Welcome back,
          </Text>

          <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
            Guest
          </Text>
        </View>
      </View>

      {/* Right Side */}
      <View style={styles.rightContainer}>
        {/* Marikina Logo */}
        <TouchableOpacity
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
        </TouchableOpacity>

        {/* CEMO Logo */}
        <TouchableOpacity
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
        </TouchableOpacity>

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
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <TouchableOpacity
              style={styles.closeIconButton}
              onPress={() => setModalVisible(false)}
            >
              <Ionicons name="close" size={moderateScale(26)} color="#666" />
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={true} bounces={false}>
              <Image
                source={modalData.logo}
                style={styles.modalLogo}
                resizeMode="contain"
              />

              <Text style={styles.modalTitle}>{modalData.title}</Text>

              <Text style={styles.sectionTitle}>About</Text>

              <Text style={styles.modalText}>{modalData.description}</Text>

              <View style={styles.divider} />

              <Text style={styles.sectionTitle}>Role in EcoChain</Text>

              <Text style={styles.modalText}>{modalData.role}</Text>

              {/* <TouchableOpacity
      style={styles.closeButton}
      onPress={() => setModalVisible(false)}
    >
      <Text style={styles.closeText}>
        Got it
      </Text>
    </TouchableOpacity> */}
            </ScrollView>
          </View>
        </View>
      </Modal>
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

  modalLogo: {
    width: moderateScale(80),
    height: moderateScale(80),
    alignSelf: "center",
    marginBottom: verticalScale(14),
  },

  sectionTitle: {
    fontSize: moderateScale(16),
    color: "#6FA8DC",
    fontFamily: "Inter_700Bold",
    marginTop: verticalScale(10),
    marginBottom: verticalScale(6),
  },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: verticalScale(16),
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

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
  },

  modalCard: {
    width: "100%",
    maxHeight: "80%", // or "75%"
    backgroundColor: "#fff",
    borderRadius: moderateScale(28),
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(24),
  },

  modalTitle: {
    fontSize: moderateScale(22),
    color: "#222",
    textAlign: "center",
    marginBottom: verticalScale(10),
    fontFamily: "Inter_700Bold",
  },

  modalText: {
    fontSize: moderateScale(15),
    color: "#666",
    lineHeight: moderateScale(24),
    textAlign: "justify",
    fontFamily: "Inter_400Regular",
  },

  // closeButton: {
  //   marginTop: verticalScale(26),
  //   backgroundColor: "#6FA8DC",
  //   paddingVertical: verticalScale(13),
  //   borderRadius: moderateScale(16),
  //   alignItems: "center",
  // },

  // closeText: {
  //   color: "#fff",
  //   fontSize: moderateScale(16),
  //   fontFamily: "Inter_700Bold",
  // },

  closeIconButton: {
    position: "absolute",
    top: moderateScale(16),
    left: moderateScale(16),
    zIndex: 10,

    width: moderateScale(36),
    height: moderateScale(36),

    borderRadius: moderateScale(18),

    justifyContent: "center",
    alignItems: "center",

    backgroundColor: "#F3F4F6",
  },
});
