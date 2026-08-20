import React, { useRef, useState, useCallback } from "react";
import { View, Text, StyleSheet, Linking, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import {
  useNearbyKiosks,
  formatDistance,
  formatHours,
  KioskWithDistance,
} from "../../hooks/useNearbyKiosks";
import KioskSelectModal, { KioskSelectModalRef } from "./kioskSelectModal";

const PRIMARY = "#6EA4D7";
const PRIMARY_BG = "#EAF3FF";
const SUCCESS = "#64C27B";
const DANGER = "#EF4444";

export default function LocationCard() {
  const { kiosks, loading, error } = useNearbyKiosks();
  const [selectedKioskId, setSelectedKioskId] = useState<string | null>(null);
  const modalRef = useRef<KioskSelectModalRef>(null);

  const displayedKiosk: KioskWithDistance | null =
    kiosks.find((k) => k.id === selectedKioskId) ?? kiosks[0] ?? null;

    

  const openDirections = useCallback(async () => {
    if (!displayedKiosk) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      displayedKiosk.address,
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
      <Pressable style={styles.card} onPress={() => modalRef.current?.open()}>
        <View style={styles.header}>
          <Text style={styles.title}>Nearest Drop-off</Text>

          <View style={styles.headerRight}>
            {displayedKiosk && (
              <View style={styles.statusContainer}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: displayedKiosk.isOpen ? SUCCESS : DANGER,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.status,
                    { color: displayedKiosk.isOpen ? SUCCESS : DANGER },
                  ]}
                >
                  {displayedKiosk.isOpen ? "Open" : "Closed"}
                </Text>
              </View>
            )}
            <Ionicons
              name="chevron-forward"
              size={moderateScale(16)}
              color="#B0B6BE"
              style={{ marginLeft: scale(6) }}
            />
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.topContent}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="location-outline"
                size={moderateScale(24)}
                color={PRIMARY}
              />
            </View>

            <View style={styles.info}>
              <Text style={styles.location} numberOfLines={2}>
                {loading && !displayedKiosk
                  ? "Finding nearest kiosk..."
                  : (displayedKiosk?.name ?? "No kiosk available")}
              </Text>

              {displayedKiosk && (
                <View style={styles.details}>
                  <View style={styles.detailItem}>
                    <Ionicons
                      name="navigate-outline"
                      size={moderateScale(14)}
                      color="#999"
                    />
                    <Text style={styles.detailText} numberOfLines={1}>
                      {distanceLabel}
                    </Text>
                  </View>

                  <Text style={styles.separator}>•</Text>

                  <View style={styles.detailItem}>
                    <Ionicons
                      name="time-outline"
                      size={moderateScale(14)}
                      color="#999"
                    />
                    <Text style={styles.detailText} numberOfLines={1}>
                      {formatHours(
                        displayedKiosk.openTime,
                        displayedKiosk.closeTime,
                      )}
                    </Text>
                  </View>
                </View>
              )}

              <Text style={styles.tapHint}>
                Tap to view or change drop-off location
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Pressable
            onPress={openDirections}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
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
                  size={moderateScale(20)}
                  color={pressed ? "#FFF" : PRIMARY}
                />
              </View>
            )}
          </Pressable>
        </View>
      </Pressable>

      <KioskSelectModal
        ref={modalRef}
        kiosks={kiosks}
        selectedKioskId={displayedKiosk?.id ?? null}
        onSelect={(kiosk) => setSelectedKioskId(kiosk.id)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: scale(16),
    marginTop: verticalScale(12),
    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(14),
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: moderateScale(8),
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  cardPressed: {
    backgroundColor: "#FAFBFC",
  },
  header: {
    marginBottom: verticalScale(8),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    marginLeft: scale(8),
    fontSize: moderateScale(18),
    color: "#222",
    fontFamily: "Inter_700Bold",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: scale(6),
  },
  status: {
    fontSize: moderateScale(14),
    fontFamily: "Inter_600SemiBold",
  },
  content: {
    flexDirection: "column",
  },
  topContent: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconContainer: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: moderateScale(12),
    backgroundColor: PRIMARY_BG,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(14),
  },
  info: {
    flex: 1,
    marginRight: scale(12),
  },
  location: {
    fontSize: moderateScale(16),
    color: "#222",
    fontFamily: "Inter_700Bold",
    lineHeight: moderateScale(22),
    marginBottom: verticalScale(6),
  },
  details: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: verticalScale(4),
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
  },
  separator: {
    marginHorizontal: scale(8),
    color: "#C0C4CC",
    fontSize: moderateScale(12),
  },
  detailText: {
    marginLeft: scale(4),
    color: "#7A7A7A",
    fontSize: moderateScale(12),
    fontFamily: "Inter_500Medium",
  },
  tapHint: {
    fontSize: moderateScale(11),
    fontFamily: "Inter_500Medium",
    color: "#B0B6BE",
    marginTop: verticalScale(8),
  },
  button: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  divider: {
    height: 1,
    backgroundColor: "#EDEFF2",
    marginTop: moderateScale(10),
    marginBottom: moderateScale(10),
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  buttonText: {
    color: PRIMARY,
    fontSize: moderateScale(14),
    fontFamily: "Inter_600SemiBold",
  },
  buttonPressed: {
    backgroundColor: "#6EA4D7",
  },
  buttonTextPressed: {
    color: "#FFF",
  },
});
