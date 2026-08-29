import React, { useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

import RewardList from "./rewardList";
import WalletHistory from "./walletHistory";
import { RedemptionResult, RedeemReward } from "../../types/rewards";

type Tab = "available" | "history";

export interface RewardGridProps {
  onAddToCart: (reward: RedeemReward) => void;
  history: RedemptionResult[];
  onAddHistoryItem: (item: RedemptionResult) => void;
  selectedTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export default function RewardGrid({
  onAddToCart,
  history,
  onAddHistoryItem,
  selectedTab,
  onTabChange,
}: RewardGridProps) {
  const pendingCount = useMemo(
    () => history.filter((item) => item.status === "pending_pickup").length,
    [history],
  );

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View className="flex-row items-center border border-[#E3EAF0] bg-[#F4F7F9]" style={styles.tabs}>
        <TouchableOpacity
          className="flex-1 items-center justify-center"
          style={styles.tab}
          activeOpacity={0.8}
          onPress={() => onTabChange("available")}
        >
          <View className="relative">
            <Text
              className={selectedTab === "available" ? "text-[#3E89C9]" : "text-[#97A2AF]"}
              style={[
                styles.tabText,
                selectedTab === "available" && styles.activeTabText,
              ]}
            >
              Available
            </Text>

            {selectedTab === "available" && <View style={styles.activeLine} />}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-1 items-center justify-center"
          style={styles.tab}
          activeOpacity={0.8}
          onPress={() => onTabChange("history")}
        >
            <View className="flex-row items-center">
            <View className="relative">
              <Text
                className={selectedTab === "history" ? "text-[#3E89C9]" : "text-[#97A2AF]"}
                style={[
                  styles.tabText,
                  selectedTab === "history" && styles.activeTabText,
                ]}
              >
                Wallet History
              </Text>

              {selectedTab === "history" && <View style={styles.activeLine} />}
            </View>

            {pendingCount > 0 && (
              <View className="items-center justify-center bg-[#3E89C9]" style={styles.tabBadge}>
                <Text className="text-white" style={styles.tabBadgeText}>
                  {pendingCount > 99 ? "99+" : pendingCount}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {selectedTab === "available" ? (
        <RewardList
          onAddHistoryItem={onAddHistoryItem}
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
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(8),
    borderWidth: 1,
    borderColor: "#E3EAF0",
  },

  tab: {
    height: verticalScale(46),
    position: "relative",
  },

  tabText: {
    fontSize: moderateScale(14),
    fontFamily: "Inter_600SemiBold",
  },

  activeTabText: {
    fontFamily: "Inter_700Bold",
  },

  tabBadge: {
    marginLeft: scale(6),
    minWidth: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    paddingHorizontal: scale(4),

    position: "relative",
    top: -verticalScale(8),
  },

  tabBadgeText: {
    fontSize: moderateScale(10),
    fontFamily: "Inter_700Bold",
  },

  activeLine: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: -verticalScale(8),
    height: verticalScale(3),
    borderRadius: 999,
    backgroundColor: "#3E89C9",
  },
});
