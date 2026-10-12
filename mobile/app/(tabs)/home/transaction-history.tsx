import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, moderateScale } from "react-native-size-matters";

import TransactionHistory from "../../../components/home/transactionHistory";
import { useRewardsHistory } from "../../../hooks/useRewardsHistory";

export default function TransactionHistoryScreen() {
  const router = useRouter();
  const { history, loading, refresh } = useRewardsHistory();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.back}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={23} color="#1A2230" />
        </TouchableOpacity>

        <Text style={styles.title}>Transaction History</Text>
      </View>

      <TransactionHistory
        history={history}
        loading={loading}
        onRefresh={() => void refresh()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: "#E5EAF0",
  },
  back: {
    padding: scale(6),
    marginRight: scale(12),
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(19),
    color: "#1A2230",
  },
});