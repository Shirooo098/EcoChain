import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

import RewardList from "./rewardList";
import WalletHistory from "./walletHistory";
import { RedemptionResult } from "./redeemModal";

export default function RewardGrid() {
  const [selectedTab, setSelectedTab] = useState<
    "available" | "history"
  >("available");

  // Shared wallet history
  const [history, setHistory] = useState<RedemptionResult[]>([]);

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tab,
            selectedTab === "available" && styles.activeTab,
          ]}
          activeOpacity={0.8}
          onPress={() => setSelectedTab("available")}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "available" &&
                styles.activeTabText,
            ]}
          >
            Available
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            selectedTab === "history" && styles.activeTab,
          ]}
          activeOpacity={0.8}
          onPress={() => setSelectedTab("history")}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "history" &&
                styles.activeTabText,
            ]}
          >
            Wallet History
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {selectedTab === "available" ? (
        <RewardList
          history={history}
          setHistory={setHistory}
        />
      ) : (
        <WalletHistory history={history} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: verticalScale(18),
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(18),
  },

  tabs: {
    flexDirection: "row",
    backgroundColor: "#E9EFEA",
    borderRadius: moderateScale(18),
    padding: moderateScale(4),
  },

  tab: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(14),
  },

  activeTab: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  tabText: {
    fontSize: moderateScale(15),
    fontFamily: "Inter_600SemiBold",
    color: "#9AA29A",
  },

  activeTabText: {
    color: "#1C1C1C",
    fontFamily: "Inter_700Bold",
  },
});