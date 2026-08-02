import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

import RewardList from "./rewardList";
import WalletHistory from "./walletHistory";
import { RedemptionResult, RedeemReward } from "./redeemModal";

type Tab = "available" | "history";

type RewardGridProps = {
  onAddToCart: (reward: RedeemReward) => void;
  history: RedemptionResult[];
  setHistory: React.Dispatch<React.SetStateAction<RedemptionResult[]>>;
  /** Controlled from the Reward screen so Cart can jump here after a bulk redeem. */
  selectedTab: Tab;
  onTabChange: (tab: Tab) => void;
};

export default function RewardGrid({
  onAddToCart,
  history,
  setHistory,
  selectedTab,
  onTabChange,
}: RewardGridProps) {
  return (
    <View style={styles.container}>
      {/* Tabs */}
      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={styles.tab}
          activeOpacity={0.8}
          onPress={() => onTabChange("available")}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "available" && styles.activeTabText,
            ]}
          >
            Available
          </Text>

          {selectedTab === "available" && <View style={styles.activeLine} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tab}
          activeOpacity={0.8}
          onPress={() => onTabChange("history")}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "history" && styles.activeTabText,
            ]}
          >
            Wallet History
          </Text>

          {selectedTab === "history" && <View style={styles.activeLine} />}
        </TouchableOpacity>
      </View>

      {/* Content */}
      {selectedTab === "available" ? (
        <RewardList
          history={history}
          setHistory={setHistory}
          onAddToCart={onAddToCart}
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
    marginBottom: scale(35),
  },

  tabs: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#F4F7F9",

    borderRadius: moderateScale(18),

    paddingHorizontal: scale(8),

    borderWidth: 1,
    borderColor: "#E3EAF0",


  },

  tab: {
    flex: 1,

    height: verticalScale(46),

    justifyContent: "center",
    alignItems: "center",

    position: "relative",
    
  },

  tabText: {
    fontSize: moderateScale(14),
    fontFamily: "Inter_600SemiBold",

    color: "#97A2AF",
  },

  activeTabText: {
    color: "#3E89C9",
    fontFamily: "Inter_700Bold",
  },

activeLine: {
  position: "absolute",

  bottom: verticalScale(6), // move line upward

  width: "65%",
  height: verticalScale(3),

  borderRadius: 999,

  backgroundColor: "#3E89C9",
},
});
