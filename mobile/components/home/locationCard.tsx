import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Linking,
  AppState,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import * as Location from "expo-location";

export default function LocationCard() {
  const address = "J4R3+29W, G. Fernando St, Marikina, 1800 Metro Manila";

  const [currentTime, setCurrentTime] = useState(new Date());
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Cache the drop-off's geocoded coordinates so we don't re-geocode every update.
  const dropOffCoords = useRef<{ latitude: number; longitude: number } | null>(
    null,
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setCurrentTime(new Date());
        updateDistance();
      }
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    updateDistance();
  }, []);

  // Haversine formula: distance between two lat/lng points in km.
  const getDistanceKm = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) => {
    const toRad = (value: number) => (value * Math.PI) / 180;

    const R = 6371; // Earth radius in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const updateDistance = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setLocationError("Location permission denied");
        return;
      }

      // Geocode the drop-off address once and cache it.
      if (!dropOffCoords.current) {
        const geocoded = await Location.geocodeAsync(address);

        if (geocoded.length === 0) {
          setLocationError("Drop-off location not found");
          return;
        }

        dropOffCoords.current = {
          latitude: geocoded[0].latitude,
          longitude: geocoded[0].longitude,
        };
      }

      const userLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const km = getDistanceKm(
        userLocation.coords.latitude,
        userLocation.coords.longitude,
        dropOffCoords.current.latitude,
        dropOffCoords.current.longitude,
      );

      setDistanceKm(km);
      setLocationError(null);
    } catch (error) {
      console.log("Unable to fetch location", error);
      setLocationError("Unable to get location");
    }
  };

  const currentHour = currentTime.getHours();
  const isOpen = currentHour >= 8 && currentHour < 17;

  const openDirections = async () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      address,
    )}`;

    try {
      await Linking.openURL(url);
    } catch (error) {
      console.log("Unable to open Google Maps", error);
    }
  };

  const distanceLabel = locationError
    ? "--"
    : distanceKm === null
      ? "Locating..."
      : distanceKm < 1
        ? `${Math.round(distanceKm * 1000)} m`
        : `${distanceKm.toFixed(1)} km`;

  return (
    <View style={styles.card}>
      {/* Header */}
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Nearest Drop-off</Text>

        <View style={styles.statusContainer}>
          

          <Text
            style={[
              styles.status,
              {
                color: isOpen ? "#64C27B" : "#EF4444",
              },
            ]}
          >
            {isOpen ? "Open" : "Closed"}
          </Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.topContent}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="location-outline"
              size={moderateScale(24)}
              color="#7FA4D8"
            />
          </View>

          <View style={styles.info}>
            <Text style={styles.location} numberOfLines={2}>
              G. Fernando St., Marikina City
            </Text>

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
                  8:00 AM – 5:00 PM
                </Text>
              </View>
            </View>
          </View>
        </View>

        <Pressable
          onPress={openDirections}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
        >
          {({ pressed }) => (
            <>
              <Text
                style={[styles.buttonText, pressed && { color: "#FFFFFF" }]}
              >
                Get directions
              </Text>

              <Ionicons
                name="chevron-forward"
                size={moderateScale(20)}
                color={pressed ? "#FFFFFF" : "#6EA4D7"}
              />
            </>
          )}
        </Pressable>
      </View>
    </View>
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
    paddingBottom: 0,

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: moderateScale(8),

    shadowOffset: {
      width: 0,
      height: 2,
    },

    elevation: 3,
  },

  header: {
    marginBottom: verticalScale(8),
    flexDirection: "row",
    justifyContent: "space-between",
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
    backgroundColor: "#EAF3FF",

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

  button: {
    marginTop: verticalScale(6),

    marginHorizontal: -moderateScale(16),
    marginBottom: -moderateScale(4), // if your card has bottom padding

    paddingHorizontal: moderateScale(16),
    paddingVertical: verticalScale(10),

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    borderTopWidth: 1,
    borderTopColor: "#E6F4EC",

    borderBottomLeftRadius: moderateScale(16),
    borderBottomRightRadius: moderateScale(16),

    backgroundColor: "#FFF",
  },

  buttonText: {
    color: "#6EA4D7",
    fontSize: moderateScale(14),
    fontFamily: "Inter_600SemiBold",
  },

  buttonPressed: {
    backgroundColor: "#6EA4D7",
  },
});
