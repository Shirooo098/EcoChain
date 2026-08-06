import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
<<<<<<< HEAD
import { View } from "react-native";
import { THEME_COLORS } from "../../utils/theme";

const TAB_BAR_STYLE = {
  height: 80,
  paddingTop: 10,
  paddingBottom: 10,
} as const;
=======
import { View, Platform, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { verticalScale, moderateScale } from "react-native-size-matters";

const { width } = Dimensions.get("window");
const isSmallScreen = width < 280;
>>>>>>> origin/feature/mobile

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
<<<<<<< HEAD
        tabBarActiveTintColor: THEME_COLORS.accent,
        tabBarInactiveTintColor: THEME_COLORS.inactive,
        tabBarStyle: TAB_BAR_STYLE,
=======
        tabBarActiveTintColor: "#6FA8DC",
        tabBarInactiveTintColor: "#808080",

        tabBarStyle: {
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
>>>>>>> origin/feature/mobile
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
        name="home/notification"
        options={{
          href: null, // Hide it from the tab bar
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
          tabBarIconStyle: {
            marginTop: -verticalScale(10),
          },
          tabBarIcon: () => (
<<<<<<< HEAD
            <View className="w-[70px] h-[70px] rounded-[35px] bg-accent justify-center items-center mb-[30px] shadow-lg">
              <Ionicons name="scan" size={28} color="white" />
=======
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
>>>>>>> origin/feature/mobile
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
