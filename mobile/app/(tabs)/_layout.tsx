import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { THEME_COLORS } from "../../utils/theme";

const TAB_BAR_STYLE = {
  height: 80,
  paddingTop: 10,
  paddingBottom: 10,
} as const;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: THEME_COLORS.accent,
        tabBarInactiveTintColor: THEME_COLORS.inactive,
        tabBarStyle: TAB_BAR_STYLE,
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
            <View className="w-[70px] h-[70px] rounded-[35px] bg-accent justify-center items-center mb-[30px] shadow-lg">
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