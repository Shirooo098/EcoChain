
import React, { useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Linking,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import {
  useNearbyKiosks,
  formatDistance,
  formatHours,
  KioskWithDistance,
} from "../../hooks/useNearbyKiosks";
import KioskSelectModal, {
  KioskSelectModalRef,
} from "./kioskSelectModal";

import { typography } from "../../utils/typography";

const PRIMARY = "#6EA4D7";
const PRIMARY_BG = "#EAF3FF";
const SUCCESS = "#64C27B";
const DANGER = "#EF4444";

export default function LocationCard() {
  const {
    kiosks,
    loading,
    error,
    stale,
    updatedAt,
  } = useNearbyKiosks();

  const [selectedKioskId, setSelectedKioskId] =
    useState<string | null>(null);

  const modalRef = useRef<KioskSelectModalRef>(null);

  const displayedKiosk: KioskWithDistance | null =
    kiosks.find((k) => k.id === selectedKioskId) ??
    kiosks[0] ??
    null;

  const openDirections = useCallback(async () => {
    if (!displayedKiosk) return;

    const url =
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        displayedKiosk.address
      )}`;

    try {
      await Linking.openURL(url);
    } catch (err) {
      console.log("Unable to open Google Maps", err);
    }
  }, [displayedKiosk]);

  const distanceLabel = error
    ? "--"
    : displayedKiosk
      ? formatDistance(displayedKiosk.distanceKm)
      : loading
        ? "Locating..."
        : "--";

  return (
    <>
      <View style={styles.card}>
        <Pressable
          onPress={() => modalRef.current?.open()}
          accessibilityRole="button"
          accessibilityLabel={`Nearest drop-off: ${
            displayedKiosk?.name ?? "No kiosk available"
          }`}
          accessibilityHint="Opens the drop-off location selector"
        >
          {/* HEADER */}
          <View style={styles.header}>
            <Text style={typography.sectionTitle}>
  Nearest Drop-off
</Text>

            <View style={styles.headerRight}>
              {displayedKiosk && (
                <View style={styles.statusContainer}>
                  <View
                    style={[
                      styles.statusDot,
                      {
                        backgroundColor: displayedKiosk.isOpen
                          ? SUCCESS
                          : DANGER,
                      },
                    ]}
                  />

                  <Text
                    style={[
                      styles.status,
                      {
                        color: displayedKiosk.isOpen
                          ? SUCCESS
                          : DANGER,
                      },
                    ]}
                  >
                    {displayedKiosk.isOpen
                      ? "Open"
                      : "Closed"}
                  </Text>
                </View>
              )}

              <Ionicons
                name="chevron-forward"
                size={moderateScale(16)}
                color="#B0B6BE"
              />
            </View>
          </View>

          {/* KIOSK INFORMATION */}
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="location-outline"
                size={moderateScale(24)}
                color={PRIMARY}
              />
            </View>

            <View style={styles.info}>
              <Text
                style={styles.location}
                numberOfLines={2}
              >
                {loading && !displayedKiosk
                  ? "Finding nearest kiosk..."
                  : displayedKiosk?.name ??
                    "No kiosk available"}
              </Text>

              {displayedKiosk && (
                <View style={styles.details}>
                  <View style={styles.detailItem}>
                    <Ionicons
                      name="navigate-outline"
                      size={moderateScale(14)}
                      color="#999"
                    />

                    <Text style={styles.detailText}>
                      {distanceLabel}
                    </Text>
                  </View>

                  <Text style={styles.separator}>
                    •
                  </Text>

                  <View style={styles.detailItem}>
                    <Ionicons
                      name="time-outline"
                      size={moderateScale(14)}
                      color="#999"
                    />

                    <Text style={styles.detailText}>
                      {formatHours(
                        displayedKiosk.openTime,
                        displayedKiosk.closeTime
                      )}
                    </Text>
                  </View>
                </View>
              )}

              <Text style={styles.tapHint}>
                Tap to view or change drop-off location
              </Text>

              {stale && (
                <Text style={styles.tapHint}>
                  Offline data · updated{" "}
                  {updatedAt
                    ? new Date(updatedAt).toLocaleDateString()
                    : "recently"}
                </Text>
              )}
            </View>
          </View>
        </Pressable>

        {/* DIVIDER */}
        <View style={styles.divider} />

        {/* DIRECTIONS BUTTON */}
        <Pressable
          onPress={openDirections}
          disabled={!displayedKiosk}
          accessibilityRole="button"
          accessibilityLabel={
            displayedKiosk
              ? `Get directions to ${displayedKiosk.name}`
              : "Get directions"
          }
          accessibilityState={{
            disabled: !displayedKiosk,
          }}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
            !displayedKiosk && styles.buttonDisabled,
          ]}
        >
          {({ pressed }) => (
            <View style={styles.buttonContent}>
              <Text
                style={[
                  styles.buttonText,
                  pressed && styles.buttonTextPressed,
                ]}
              >
                Get directions
              </Text>

              <Ionicons
                name="chevron-forward"
                size={moderateScale(18)}
                color={pressed ? "#FFF" : PRIMARY}
              />
            </View>
          )}
        </Pressable>
      </View>

      <KioskSelectModal
        ref={modalRef}
        kiosks={kiosks}
        selectedKioskId={displayedKiosk?.id ?? null}
        onSelect={(kiosk) =>
          setSelectedKioskId(kiosk.id)
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: scale(16),
    marginTop: verticalScale(12),
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: moderateScale(8),
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(12),
    gap: scale(8),
  },

  title: {
    fontSize: moderateScale(16),
    color: "#222",
    fontFamily: "Inter_700Bold",
    flexShrink: 1,
  },

  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
  },

  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  statusDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: scale(5),
  },

  status: {
    fontSize: moderateScale(11),
    fontFamily: "Inter_600SemiBold",
  },

  content: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  iconContainer: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(12),
    backgroundColor: PRIMARY_BG,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },

  info: {
    flex: 1,
    minWidth: 0,
  },

  location: {
    fontSize: moderateScale(15),
    color: "#222",
    fontFamily: "Inter_700Bold",
    lineHeight: moderateScale(21),
  },

  details: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: verticalScale(7),
    gap: scale(4),
  },

  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
    gap: scale(4),
  },

  separator: {
    color: "#C0C4CC",
    fontSize: moderateScale(11),
  },

  detailText: {
    color: "#7A7A7A",
    fontSize: moderateScale(11),
    fontFamily: "Inter_500Medium",
    flexShrink: 1,
  },

  tapHint: {
    fontSize: moderateScale(10),
    fontFamily: "Inter_400Regular",
    color: "#9BA4B0",
    marginTop: verticalScale(8),
    lineHeight: moderateScale(15),
  },

  divider: {
    height: 1,
    backgroundColor: "#EDEFF2",
    marginTop: verticalScale(12),
    marginBottom: verticalScale(10),
  },

  button: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: moderateScale(10),
    minHeight: 44,
    paddingHorizontal: scale(12),
    justifyContent: "center",
  },

  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  buttonText: {
    color: PRIMARY,
    fontSize: moderateScale(12),
    fontFamily: "Inter_700Bold",
  },

  buttonPressed: {
    backgroundColor: PRIMARY,
  },

  buttonTextPressed: {
    color: "#FFFFFF",
  },

  buttonDisabled: {
    opacity: 0.5,
  },
});
