import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  ScrollView,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

export interface ProfileBannerProps {
  name?: string | null;
  barangay?: string | null;
  city?: string | null;
  avatarUri?: string | null;
  isVerified?: boolean;
}

export default function ProfileBanner({
  name,
  barangay,
  city,
  avatarUri,
  isVerified = false,
}: ProfileBannerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalDescription, setModalDescription] = useState("");
  const [modalContribution, setModalContribution] = useState("");
  const [modalImage, setModalImage] = useState<any>(null);

  const openModal = (
    title: string,
    description: string,
    contribution: string,
    image: any,
  ) => {
    setModalTitle(title);
    setModalDescription(description);
    setModalContribution(contribution);
    setModalImage(image);
    setModalVisible(true);
  };

  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle} maxFontSizeMultiplier={1.2}>
          Profile
        </Text>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.logoButton}
            activeOpacity={0.8}
            onPress={() =>
              openModal(
                "City Government of Marikina",
                "The City Government of Marikina is committed to promoting sustainable development, environmental protection, and responsible solid waste management through various city-wide programs and initiatives.",
                "EcoChain supports Marikina City's recycling initiatives by encouraging residents to recycle responsibly and earn Eco-Reward Points.",
                require("../../assets/images/marikina.png"),
              )
            }
          >
            <Image
              source={require("../../assets/images/marikina.png")}
              style={styles.logoMarikina}
              resizeMode="contain"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoButton}
            activeOpacity={0.8}
            onPress={() =>
              openModal(
                "City Environment Management Office",
                "The City Environment Management Office (CEMO) is responsible for implementing Marikina City's environmental protection, waste management, and recycling programs.",
                "EcoChain partners with CEMO through smart recycling kiosks that reward citizens for recycling while supporting the city's sustainability efforts.",
                require("../../assets/images/cemo.png"),
              )
            }
          >
            <Image
              source={require("../../assets/images/cemo.png")}
              style={styles.logoCemo}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.avatarSection}>
        <View style={styles.avatarWrapper}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Ionicons
                name="person"
                size={moderateScale(40)}
                color="#6B7280"
              />
            </View>
          )}

          {isVerified ? (
            <View style={styles.verifiedBadge}>
              <Ionicons
                name="checkmark-circle"
                size={moderateScale(20)}
                color="#3B82F6"
              />
            </View>
          ) : (
            <View style={styles.unverifiedBadge}>
              <Ionicons
                name="alert-circle"
                size={moderateScale(20)}
                color="#D97706"
              />
            </View>
          )}
        </View>

        <Text style={styles.name}>{name || "Guest"}</Text>
        <Text style={styles.barangay}>
          {[barangay, city].filter(Boolean).join(", ") || "Unknown"}
        </Text>

        {!isVerified && (
          <View style={styles.unverifiedPill}>
            <Text style={styles.unverifiedPillText}>Unverified resident</Text>
          </View>
        )}
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        >
          <Pressable style={styles.modalCard}>
            <Image
              source={modalImage}
              style={styles.modalLogo}
              resizeMode="contain"
            />

            <Text style={styles.modalTitle}>{modalTitle}</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalText}>{modalDescription}</Text>

              <Text style={styles.modalSubtitle}>EcoChain Partnership</Text>

              <Text style={styles.modalText}>{modalContribution}</Text>
            </ScrollView>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  headerTitle: {
    fontSize: moderateScale(30),
    fontWeight: "700",
    color: "#111",
  },

  avatarSection: {
    alignItems: "center",
    marginTop: verticalScale(8),
    marginBottom: verticalScale(20),
  },

  avatarWrapper: {
    width: scale(96),
    height: scale(96),
    borderRadius: scale(48),
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(12),
  },

  avatar: {
    width: scale(88),
    height: scale(88),
    borderRadius: scale(44),
  },

  avatarPlaceholder: {
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },

  verifiedBadge: {
    position: "absolute",
    right: -scale(2),
    bottom: -scale(2),
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(1),
  },

  unverifiedBadge: {
    position: "absolute",
    right: -scale(2),
    bottom: -scale(2),
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(1),
  },

  unverifiedPill: {
    marginTop: verticalScale(6),
    backgroundColor: "#FEF3E2",
    borderRadius: scale(10),
    paddingVertical: verticalScale(3),
    paddingHorizontal: scale(10),
  },

  unverifiedPillText: {
    fontSize: moderateScale(11.5),
    fontWeight: "600",
    color: "#D97706",
  },

  name: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: "#1D1D1D",
  },

  barangay: {
    fontSize: moderateScale(13),
    color: "#6B7280",
    marginTop: verticalScale(2),
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(18),
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },

  logoButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: scale(8),

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: moderateScale(8),
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 3,
  },

  logoMarikina: {
    width: scale(33),
    height: scale(33),
  },

  logoCemo: {
    width: scale(38),
    height: scale(40),
  },

  notificationButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: scale(8),

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: moderateScale(8),
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 3,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: scale(24),
  },

  modalCard: {
    width: "100%",
    maxHeight: "85%",
    backgroundColor: "#FFF",
    borderRadius: scale(20),
    padding: scale(20),
  },

  modalLogo: {
    width: scale(70),
    height: scale(70),
    alignSelf: "center",
    marginBottom: verticalScale(14),
  },

  modalTitle: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    textAlign: "center",
    marginBottom: verticalScale(12),
    color: "#111827",
  },

  modalSubtitle: {
    marginTop: verticalScale(16),
    marginBottom: verticalScale(6),
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#6EA4D7",
  },

  modalText: {
    fontSize: moderateScale(14),
    color: "#4B5563",
    lineHeight: moderateScale(22),
  },

  closeButton: {
    marginTop: verticalScale(20),
    backgroundColor: "#6EA4D7",
    borderRadius: scale(12),
    paddingVertical: verticalScale(12),
  },

  closeText: {
    color: "#FFF",
    textAlign: "center",
    fontWeight: "700",
    fontSize: moderateScale(15),
  },
});
