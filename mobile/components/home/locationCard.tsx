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

// Keep in sync with COLORS.primary in login.tsx / signup.tsx.
const PRIMARY = "#6EA4D7";
const PRIMARY_BG = "#EAF3FF";
const SUCCESS = "#64C27B";
const DANGER = "#EF4444";

const LOCATION_TIMEOUT_MS = 10000;

export default function LocationCard() {
  const address = "J4R3+29W, G. Fernando St, Marikina, 1800 Metro Manila";

  const [currentTime, setCurrentTime] = useState(new Date());
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Cache the drop-off's geocoded coordinates so we don't re-geocode every update.
  const dropOffCoords = useRef<{ latitude: number; longitude: number } | null>(
    null,
  );

  // Guards against setState calls after the component has unmounted, e.g. if
  // the user navigates away while a location/geocode request is still in flight.
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Run once on mount, then again every time the app returns to foreground.
    updateDistance();

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setCurrentTime(new Date());
        updateDistance();
      }
    });

    return () => subscription.remove();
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

  const getCurrentPositionWithTimeout = () => {
    return new Promise<Location.LocationObject>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error("Location request timed out"));
      }, LOCATION_TIMEOUT_MS);

      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
        .then((result) => {
          clearTimeout(timer);
          resolve(result);
        })
        .catch((err) => {
          clearTimeout(timer);
          reject(err);
        });
    });
  };

  const updateDistance = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (!isMounted.current) return;

      if (status !== "granted") {
        setLocationError("Location permission denied");
        return;
      }

      // Geocode the drop-off address once and cache it.
      if (!dropOffCoords.current) {
        const geocoded = await Location.geocodeAsync(address);
        if (!isMounted.current) return;

        if (geocoded.length === 0) {
          setLocationError("Drop-off location not found");
          return;
        }

        dropOffCoords.current = {
          latitude: geocoded[0].latitude,
          longitude: geocoded[0].longitude,
        };
      }

      const userLocation = await getCurrentPositionWithTimeout();
      if (!isMounted.current) return;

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
      if (isMounted.current) {
        setLocationError("Unable to get location");
      }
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
      <View style={styles.header}>
        <Text style={styles.title}>Nearest Drop-off</Text>

        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isOpen ? SUCCESS : DANGER },
            ]}
          />
          <Text style={[styles.status, { color: isOpen ? SUCCESS : DANGER }]}>
            {isOpen ? "Open" : "Closed"}
          </Text>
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
                style={[styles.buttonText, pressed && styles.buttonTextPressed]}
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
    backgroundColor: "#6EA4D7", // blue
  },
  buttonTextPressed: {
    color: "#FFF", // white
  },
});
