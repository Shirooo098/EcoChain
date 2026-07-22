import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";


export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: "#6FA8DC",
        tabBarInactiveTintColor: "#808080",

        tabBarStyle: {
  height: Platform.OS === "ios"
    ? 45 + insets.bottom
    : 60 + insets.bottom,

  paddingTop: 10,
  paddingBottom: Math.max(insets.bottom, 10),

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
          fontSize: 12,
          marginBottom: 4,
        },
      }}
    >
      <Tabs.Screen
        name="home/index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="reward/index"
        options={{
          title: "Rewards",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="gift-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="scan/index"
        options={{
          title: "",
          tabBarIcon: () => (
            <View
              style={{
                width: 68,
                height: 68,
                borderRadius: 34,

                backgroundColor: "#6FA8DC",

                justifyContent: "center",
                alignItems: "center",

                marginBottom: 20,

                shadowColor: "#000",
                shadowOpacity: 0.2,
                shadowRadius: 8,

                elevation: 8,
              }}
            >
              <Ionicons name="scan" size={28} color="white" />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="community/index"
        options={{
          title: "Community",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile/index"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}