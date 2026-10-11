import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, Platform, useWindowDimensions, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { verticalScale, moderateScale } from "react-native-size-matters";
import { useAuth } from "@/hooks/use-auth";
import { isProfileComplete } from "@/utils/profileVerification";

export default function TabsLayout() {
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 280;
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const profileReady = isProfileComplete(user);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: "#6FA8DC",
        tabBarInactiveTintColor: "#808080",

        tabBarButton: ({ ref, ...props }) => (
          <Pressable
            {...props}
            android_ripple={{ color: "transparent" }}
            style={[props.style, { backgroundColor: "transparent" }]}
          />
        ),

        tabBarStyle: {
          display: profileReady ? undefined : "none",
          height:
            Platform.OS === "ios"
              ? verticalScale(48) + insets.bottom
              : verticalScale(50) + insets.bottom,

          paddingTop: verticalScale(4),
          paddingBottom: Math.max(insets.bottom, verticalScale(4)),

          borderTopWidth: 0,
          elevation: 10,
          backgroundColor: "#fff",

          ...(Platform.OS === "android"
            ? {
                position: "absolute",
              }
            : {}),
        },

        tabBarLabelStyle: {
          fontSize: moderateScale(isSmallScreen ? 10 : 12),
          marginBottom: verticalScale(2),
          fontFamily: "Inter_500Medium",
        },
      }}
    >
      <Tabs.Screen
        name="home/index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="home-outline"
              size={moderateScale(size)}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="notification"
        options={{
          href: null,
          headerShown: false,
        }}
      />

      <Tabs.Screen
        name="reward/index"
        options={{
          title: "Rewards",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="gift-outline"
              size={moderateScale(size)}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="scan/index"
        options={{
          title: "",
          tabBarAccessibilityLabel: "Scan item",
          tabBarIconStyle: {
            marginTop: -verticalScale(10),
          },
          tabBarIcon: () => (
            <View
              style={{
                width: moderateScale(isSmallScreen ? 58 : 64),
                height: moderateScale(isSmallScreen ? 58 : 64),
                borderRadius: moderateScale(isSmallScreen ? 29 : 32),
                backgroundColor: "#6FA8DC",
                justifyContent: "center",
                alignItems: "center",

                // Shadow (iOS)
                shadowColor: "#000",
                shadowOffset: {
                  width: 0,
                  height: 6,
                },
                shadowOpacity: 0.25,
                shadowRadius: 8,

                // Shadow (Android)
                elevation: 10,
              }}
            >
              <Ionicons
                name="scan"
                size={moderateScale(isSmallScreen ? 24 : 28)}
                color="white"
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="community/index"
        options={{
          title: "Community",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="people-outline"
              size={moderateScale(size)}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="home/kiosk-pass"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="home/transaction-history"
        options={{
          href: null,
          headerShown: false,
          tabBarStyle: { display: "none" },
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="person-outline"
              size={moderateScale(size)}
              color={color}
            />
          ),
        }}
        listeners={({ navigation }) => ({
          tabPress: () => {
            // Always reset the nested profile stack back to its first screen
            navigation.navigate("profile", { screen: "index" });
          },
        })}
      />
    </Tabs>
  );
}
