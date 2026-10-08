import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import RedeemModal from "./redeemModal";
import { RedeemReward, RedemptionResult } from "../../types/rewards";
import { usePointsBalance } from "../../hooks/usePointsBalance";
import { fetchAvailableRewards } from "../../lib/rewards";
import { redeemItems } from "../../lib/redemptions";

export interface RewardListProps {
  onAddHistoryItem: (item: RedemptionResult) => void;
  onAddToCart: (reward: RedeemReward) => void;
  ListHeaderComponent?: React.ReactElement | null;
  refreshing?: boolean;
  onRefresh?: () => void;
  listContentContainerStyle?: import("react-native").StyleProp<import("react-native").ViewStyle>;
}

export default function RewardList({
  onAddHistoryItem,
  onAddToCart,
  ListHeaderComponent,
  refreshing = false,
  onRefresh,
  listContentContainerStyle,
}: RewardListProps) {
  const { balance, refresh: refreshBalance } = usePointsBalance();
  const [selectedReward, setSelectedReward] = useState<RedeemReward | null>(
    null,
  );

  const [rewards, setRewards] = useState<RedeemReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);

  const loadRewards = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAvailableRewards();
      setRewards(result.data);
      setStale(result.stale);
    } catch (err) {
      console.error("Failed to load rewards:", err);
      setError("Couldn't load rewards. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRewards();
  }, [loadRewards]);

  const handleRedeemPress = (reward: RedeemReward) => {
    if (reward.stockStatus === "Out of Stock") return;
    setSelectedReward(reward);
  };

  const handleConfirm = async (
    reward: RedeemReward,
  ): Promise<RedemptionResult> => {
    const response = await redeemItems([{ rewardId: reward.id, quantity: 1 }]);
    await refreshBalance();
    onAddHistoryItem(response);
    return response;
  };

  const handleClose = () => {
    setSelectedReward(null);
  };

  const emptyComponent = loading ? (
    <View className="items-center justify-center" style={styles.stateWrap}>
      <ActivityIndicator size="large" color="#205493" />
      <Text style={styles.stateText}>Loading rewards...</Text>
    </View>
  ) : error ? (
    <View className="items-center justify-center" style={styles.stateWrap}>
      <Text style={styles.stateText}>{error}</Text>
      <TouchableOpacity
        style={styles.retryBtn}
        onPress={loadRewards}
        accessibilityRole="button"
        accessibilityLabel="Retry loading rewards"
      >
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  ) : (
    <View className="items-center justify-center" style={styles.stateWrap}>
      <Text style={styles.stateText}>No rewards available right now.</Text>
    </View>
  );

  const renderReward = ({ item }: { item: RedeemReward }) => {
    const outOfStock = item.stockStatus === "Out of Stock";

    return (
      <TouchableOpacity
        className={`${outOfStock ? "opacity-50 " : ""}bg-white border border-[#EEF1F4]`}
        style={styles.card}
        activeOpacity={outOfStock ? 1 : 0.85}
        onPress={() => handleRedeemPress(item)}
        disabled={outOfStock}
        accessibilityRole="button"
        accessibilityLabel={outOfStock ? `${item.title.replace(/\n/g, " ")}, out of stock` : `Redeem ${item.title.replace(/\n/g, " ")} for ${item.points} points`}
      >
        <View className="items-center justify-center self-center overflow-hidden bg-[#F5F5F3]" style={styles.iconBox}>
          {item.image ? <Image source={{ uri: item.image }} className="h-full w-full" /> : <Text style={styles.icon}>{item.icon}</Text>}
        </View>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <View className="flex-row items-center justify-between">
          {outOfStock ? <Text style={styles.outOfStockText}>Out of stock</Text> : <><Text style={styles.points}>{item.points} pts</Text><Text style={styles.arrow}>›</Text></>}
        </View>
      </TouchableOpacity>
    );
  };

  const listHeader = (
    <>
      <View style={styles.externalHeader}>{ListHeaderComponent}</View>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>REDEEM REWARDS</Text>
        <Text style={styles.headerSubtitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>Available Items (CEMO)</Text>
      </View>
      {stale && <Text style={styles.staleText}>Offline data</Text>}
      {error && rewards.length > 0 && (
        <View style={styles.refreshError}>
          <Text style={styles.refreshErrorText}>{error}</Text>
          <TouchableOpacity onPress={loadRewards} hitSlop={12} accessibilityRole="button" accessibilityLabel="Retry loading rewards">
            <Text style={styles.refreshRetryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  );
  const handleRefresh = useCallback(async () => {
    await Promise.all([loadRewards(), onRefresh?.()]);
  }, [loadRewards, onRefresh]);

  return (
    <>
      <FlatList
        data={rewards}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyComponent}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        contentContainerStyle={[styles.listContent, listContentContainerStyle]}
        renderItem={renderReward}
      />

      <RedeemModal
        visible={selectedReward !== null}
        reward={selectedReward}
        currentBalance={balance}
        onConfirm={handleConfirm}
        onAddToCart={onAddToCart}
        onClose={handleClose}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: verticalScale(24),
    marginBottom: verticalScale(16),
    flexDirection: "row",
    alignItems: "center",
  },

  headerTitle: {
    flex: 1,
    fontSize: moderateScale(15),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
  },

  headerSubtitle: {
    flexShrink: 1,
    fontSize: moderateScale(13),
    color: "#1D1D1D",
    fontFamily: "Inter_600SemiBold",
    textAlign: "right",
    marginLeft: scale(10),
  },

  staleText: {
    color: "#8A5A00",
    backgroundColor: "#FFFFFF",
    alignSelf: "flex-end",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(10),
    fontSize: moderateScale(12),
    fontFamily: "Inter_600SemiBold",
    marginBottom: verticalScale(8),
  },
  refreshError: {
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    marginBottom: verticalScale(12),
    flexDirection: "row",
    alignItems: "center",
    gap: scale(12),
  },
  refreshErrorText: {
    color: "#C0392B",
    flex: 1,
    fontSize: moderateScale(13),
    fontFamily: "Inter_500Medium",
  },
  refreshRetryText: {
    color: "#1B5D96",
    fontSize: moderateScale(14),
    fontFamily: "Inter_700Bold",
  },

  stateWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(40),
    paddingHorizontal: scale(16),
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(12),
  },

  stateText: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_600SemiBold",
    color: "#4A5568",
    textAlign: "center",
    marginTop: verticalScale(10),
  },

  retryBtn: {
    marginTop: verticalScale(14),
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(10),
    backgroundColor: "#6EA4D7",
    borderRadius: moderateScale(12),
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },

  retryText: {
    color: "#1D1D1D",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(13.5),
  },

  card: {
    width: "48%",
    minHeight: verticalScale(190),
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(16),
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#EEF1F4",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },

  columnWrapper: {
    justifyContent: "space-between",
  },

  listContent: {
    paddingHorizontal: scale(16),
  },

  externalHeader: {
    marginHorizontal: -scale(16),
  },

  iconBox: {
    width: moderateScale(82),
    height: moderateScale(82),
    backgroundColor: "#F5F5F3",
    borderRadius: moderateScale(12),
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    overflow: "hidden",
  },

  icon: {
    fontSize: moderateScale(44),
  },

  title: {
    marginTop: verticalScale(8),
    fontSize: moderateScale(14),
    lineHeight: moderateScale(18),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
    marginBottom: verticalScale(6),
    minHeight: moderateScale(36),
  },

  points: {
    color: "#18834D",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(15),
  },

  outOfStockText: {
    color: "#C0392B",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(13),
  },

  arrow: {
    fontSize: 24,
    color: "#5A6876",
    fontFamily: "Inter_700Bold",
  },
});
