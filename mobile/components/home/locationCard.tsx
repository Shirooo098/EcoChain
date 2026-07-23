import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  AppState,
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
    ? "Distance unavailable"
    : distanceKm === null
    ? "Locating..."
    : distanceKm < 1
    ? `${Math.round(distanceKm * 1000)} m away`
    : `${distanceKm.toFixed(1)} km away`;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Nearest Drop-off</Text>

        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: isOpen ? "#64C27B" : "#EF4444",
              },
            ]}
          />

          <Text
            style={[
              styles.status,
              {
                color: isOpen ? "#64C27B" : "#EF4444",
              },
            ]}
          >
            {isOpen ? "Open now" : "Closed"}
          </Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.topContent}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="location-outline"
              size={moderateScale(28)}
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
                <Text style={styles.detailText}>{distanceLabel}</Text>
              </View>

              <View style={styles.detailItem}>
                <Ionicons
                  name="time-outline"
                  size={moderateScale(14)}
                  color="#999"
                />
                <Text style={styles.detailText}>
                  {isOpen ? "Closes 5:00 PM" : "Opens 8:00 AM"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.8}
          onPress={openDirections}
        >
          <Ionicons
            name="paper-plane-outline"
            size={moderateScale(16)}
            color="#fff"
          />

          <Text style={styles.buttonText}>Directions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: scale(16),
    marginTop: verticalScale(18),
    backgroundColor: "#fff",
    borderRadius: moderateScale(24),
    padding: moderateScale(18),

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: moderateScale(10),

    shadowOffset: {
      width: 0,
      height: 3,
    },

    elevation: 4,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(16),
  },

  title: {
    fontSize: moderateScale(22),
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
    alignItems: "center",
  },

  iconContainer: {
    width: moderateScale(56),
    height: moderateScale(56),
    borderRadius: moderateScale(18),
    backgroundColor: "#EEF3FA",

    justifyContent: "center",
    alignItems: "center",

    marginRight: scale(14),
  },

  info: {
    flex: 1,
    marginRight: scale(12),
  },

  location: {
    fontSize: moderateScale(17),
    color: "#222",
    marginBottom: verticalScale(6),
    fontFamily: "Inter_700Bold",
  },

  details: {
    rowGap: verticalScale(4),
  },

  detailItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  detailText: {
    marginLeft: scale(4),
    color: "#888",
    fontSize: moderateScale(14),
    fontFamily: "Inter_400Regular",
  },

  button: {
    marginTop: verticalScale(18),
    backgroundColor: "#7FA4D8",

    flexDirection: "row",

    justifyContent: "center",
    alignItems: "center",

    width: "100%",

    paddingVertical: verticalScale(12),

    borderRadius: moderateScale(12),
  },

  buttonText: {
    color: "#fff",
    marginLeft: scale(6),
    fontSize: moderateScale(15),
    fontFamily: "Inter_600SemiBold",
  },
});