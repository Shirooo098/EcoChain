
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  ActivityIndicator,
} from "react-native";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface ProfileLogoutProps {
  onSignOut?: () => void | Promise<void>;
  tabBarHeight?: number;
  version?: string;
  orgLabel?: string;
}

export default function ProfileLogout({
  onSignOut,
  tabBarHeight = 0,
  version = "v2.4",
  orgLabel = "Marikina City",
}: ProfileLogoutProps) {
  const insets = useSafeAreaInsets();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;

    setSigningOut(true);

    try {
      await onSignOut?.();
      setShowLogoutModal(false);
    } catch (error) {
      console.error("Sign out failed:", error);
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <>
      {/* Sign out button */}
      <TouchableOpacity
        style={styles.signOutButton}
        onPress={() => setShowLogoutModal(true)}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Sign out"
      >
        <Ionicons
          name="log-out-outline"
          size={moderateScale(17)}
          color="#D93A3A"
          style={{ marginRight: scale(7) }}
        />

        <Text style={styles.signOutText}>
          Sign out
        </Text>
      </TouchableOpacity>

      {/* Footer */}
      <Text
        style={[
          styles.footerText,
          {
            marginBottom:
              tabBarHeight + verticalScale(65),
          },
        ]}
      >
        EcoLekta {version} · © {orgLabel}
      </Text>

      {/* Logout confirmation bottom sheet */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="slide"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => {
          if (!signingOut) {
            setShowLogoutModal(false);
          }
        }}
      >
        <View style={styles.modalRoot}>
          {/* Dimmed backdrop */}
          <Pressable
            style={styles.backdrop}
            onPress={() => {
              if (!signingOut) {
                setShowLogoutModal(false);
              }
            }}
          />

          {/* Bottom sheet */}
          <View
            style={[
              styles.bottomSheet,
              {
                paddingBottom: Math.max(
                  insets.bottom,
                  verticalScale(16),
                ),
              },
            ]}
          >
            {/* Handle */}
            <View style={styles.dragHandle} />

            {/* Title */}
            <Text style={styles.modalTitle}>
              Sign out of EcoLekta?
            </Text>

            {/* Description */}
            <Text style={styles.modalDescription}>
              Your EcoPoints stay safe. Youll need
              to sign in again to use your Kiosk Pass.
            </Text>

            {/* Confirm button */}
            <TouchableOpacity
              style={[
                styles.confirmButton,
                signingOut && styles.disabledButton,
              ]}
              onPress={() => void handleSignOut()}
              disabled={signingOut}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Confirm sign out"
            >
              {signingOut ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Text style={styles.confirmText}>
                  Sign out
                </Text>
              )}
            </TouchableOpacity>

            {/* Cancel button */}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowLogoutModal(false)}
              disabled={signingOut}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Cancel sign out"
            >
              <Text style={styles.cancelText}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    paddingVertical: verticalScale(12),
    marginBottom: verticalScale(14),
  },

  signOutText: {
    fontSize: moderateScale(13),
    fontWeight: "500",
    color: "#D93A3A",
  },

  footerText: {
    textAlign: "center",
    fontSize: moderateScale(10),
    color: "#8892A2",
  },

  // Modal overlay
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },

  // Bottom sheet
  bottomSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(8),
  },

  dragHandle: {
    width: scale(34),
    height: verticalScale(3),
    borderRadius: scale(4),
    backgroundColor: "#DCE3EC",
    alignSelf: "center",
    marginBottom: verticalScale(18),
  },

  modalTitle: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    color: "#10233D",
    marginBottom: verticalScale(5),
  },

  modalDescription: {
    fontSize: moderateScale(11),
    lineHeight: moderateScale(17),
    color: "#6B7A90",
    marginBottom: verticalScale(18),
  },

  confirmButton: {
    backgroundColor: "#C93630",
    minHeight: verticalScale(38),
    borderRadius: scale(11),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(8),
  },

  confirmText: {
    fontSize: moderateScale(12),
    fontWeight: "700",
    color: "#FFFFFF",
  },

  cancelButton: {
    backgroundColor: "#EAF0F8",
    minHeight: verticalScale(38),
    borderRadius: scale(11),
    alignItems: "center",
    justifyContent: "center",
  },

  cancelText: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: "#10233D",
  },

  disabledButton: {
    opacity: 0.65,
  },
});
