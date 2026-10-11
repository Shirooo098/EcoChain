import React, { useCallback, useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  FlatList,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { scale, verticalScale, moderateScale } from "react-native-size-matters";

import RedeemModal from "./redeemModal";

import { getStockMeta } from "./stockMeta";

import type { RedeemReward, RedemptionResult } from "../../types/rewards";

import { usePointsBalance } from "../../hooks/usePointsBalance";

import { fetchAvailableRewards } from "../../lib/rewards";

import { redeemItems } from "../../lib/redemptions";

const ACCENT = "#2F5D8A";

const INK = "#1A2230";

const MUTED = "#6B7A90";

export interface RewardListProps {
  onAddHistoryItem: (item: RedemptionResult) => void;

  onAddToCart: (reward: RedeemReward) => void;

  ListHeaderComponent?: React.ReactElement | null;

  refreshing?: boolean;

  onRefresh?: () => void;

  listContentContainerStyle?: StyleProp<ViewStyle>;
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

  // Used only for explicit retries and pull-to-refresh.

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

  // Initial fetch: state updates happen after an await, not synchronously

  // from the effect. Ignore results if the component unmounts.

  useEffect(() => {
    let cancelled = false;

    const fetchInitialRewards = async () => {
      try {
        const result = await fetchAvailableRewards();

        if (cancelled) return;

        setRewards(result.data);

        setStale(result.stale);
      } catch (err) {
        if (cancelled) return;

        console.error("Failed to load rewards:", err);

        setError("Couldn't load rewards. Check your connection and try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchInitialRewards();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleConfirm = async (
    reward: RedeemReward,
  ): Promise<RedemptionResult> => {
    const response = await redeemItems([{ rewardId: reward.id, quantity: 1 }]);

    await refreshBalance();

    onAddHistoryItem(response);

    return response;
  };

  const handleRefresh = useCallback(async () => {
    await Promise.all([loadRewards(), Promise.resolve(onRefresh?.())]);
  }, [loadRewards, onRefresh]);

  const renderReward = ({ item }: { item: RedeemReward }) => {
    const stock = getStockMeta(item.stock, item.stockStatus);
    const unavailable = stock.isOutOfStock;

    const stockCount = item.stock;

    const lowStock =
      !unavailable &&
      stockCount !== undefined &&
      stockCount > 0 &&
      stockCount <= 5;

    const stockLabel = unavailable
      ? "Out of stock"
      : stockCount === undefined
        ? "Available"
        : lowStock
          ? `${stockCount} left`
          : `${stockCount} available`;

    const stockColor = unavailable
      ? "#B45353"
      : lowStock
        ? "#B7791F"
        : "#3D8A6A";

    return (
      <TouchableOpacity
        style={[styles.card, unavailable && styles.disabledCard]}
        activeOpacity={0.8}
        disabled={unavailable}
        onPress={() => setSelectedReward(item)}
        accessibilityRole="button"
        accessibilityLabel={`${item.title.replace(/\n/g, " ")}, ${item.points} points, ${stockLabel}`}
        accessibilityState={{ disabled: unavailable }}
      >
        <View style={styles.imageContainer}>
          {item.image ? (
            <Image
              source={{ uri: item.image }}
              style={styles.productImage}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.productEmoji}>{item.icon}</Text>
          )}
        </View>

        <View style={styles.productDetails}>
          <View style={styles.productInfoRow}>
            <Text style={styles.productTitle} numberOfLines={1}>
              {item.title.replace(/\n/g, " ")}
            </Text>
            <Text
              style={[styles.stockLabel, { color: stockColor }]}
              numberOfLines={1}
            >
              {stockLabel}
            </Text>
          </View>

          <View style={styles.cardFooter}>
            <Text style={styles.points} numberOfLines={1}>
              {item.points.toLocaleString()} pts
            </Text>
            <Ionicons
              name="chevron-forward"
              size={moderateScale(19)}
              color={unavailable ? "#A7B3C2" : ACCENT}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const listHeader = (
    <>
      <View style={styles.externalHeader}>{ListHeaderComponent}</View>

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Redeem Rewards</Text>

        <Text style={styles.headerSubtitle}>
          Explore available rewards from CEMO
        </Text>
      </View>

      {stale && <Text style={styles.staleText}>Offline data</Text>}

      {error && rewards.length > 0 && (
        <View style={styles.refreshError}>
          <Text style={styles.refreshErrorText}>{error}</Text>

          <TouchableOpacity
            onPress={() => void loadRewards()}
            accessibilityRole="button"
          >
            <Text style={styles.refreshRetryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  );

  const emptyComponent = (
    <View style={styles.emptyCard}>
      {loading ? (
        <ActivityIndicator color={ACCENT} size="large" />
      ) : (
        <Ionicons
          name={error ? "cloud-offline-outline" : "gift-outline"}
          size={moderateScale(34)}
          color={ACCENT}
        />
      )}

      <Text style={styles.emptyTitle}>
        {loading
          ? "Loading rewards..."
          : error
            ? "Unable to load rewards"
            : "No rewards available"}
      </Text>

      <Text style={styles.emptyDescription}>
        {loading
          ? "Finding available items for you"
          : (error ?? "Please check back for new rewards.")}
      </Text>

      {!loading && !!error && (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => void loadRewards()}
          accessibilityRole="button"
        >
          <Text style={styles.retryButtonText}>Try again</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <>
      <FlatList
        data={rewards}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columns}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyComponent}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        contentContainerStyle={[styles.listContent, listContentContainerStyle]}
        renderItem={renderReward}
        showsVerticalScrollIndicator={false}
      />

      <RedeemModal
        visible={selectedReward !== null}
        reward={selectedReward}
        currentBalance={balance}
        onConfirm={handleConfirm}
        onAddToCart={onAddToCart}
        onClose={() => setSelectedReward(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(32),
  },

  externalHeader: { marginHorizontal: -scale(16) },

  header: {
    marginTop: verticalScale(22),
    marginBottom: verticalScale(18),
    paddingHorizontal: scale(2),
  },

  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: INK,
    marginBottom: verticalScale(5),
  },

  headerSubtitle: {
    fontSize: moderateScale(12),
    color: MUTED,
    lineHeight: moderateScale(18),
  },

  staleText: {
    alignSelf: "flex-start",
    color: "#9A6700",
    backgroundColor: "#FFF3D6",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: scale(8),
    fontSize: moderateScale(11),
    marginBottom: verticalScale(12),
  },

  refreshError: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF3F1",
    borderRadius: scale(10),
    padding: scale(12),
    marginBottom: verticalScale(12),
    gap: scale(10),
  },

  refreshErrorText: { flex: 1, color: "#B45353", fontSize: moderateScale(11) },

  refreshRetryText: {
    color: ACCENT,
    fontSize: moderateScale(12),
    fontWeight: "700",
  },

  columns: { justifyContent: "space-between" },

  card: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    padding: scale(9),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: "#DDE4EE",
  },
  disabledCard: { opacity: 0.55 },
  imageContainer: {
    width: "100%",
    aspectRatio: 1.15,
    borderRadius: scale(10),
backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  productImage: { width: "100%", height: "100%" },
  productEmoji: { fontSize: moderateScale(38) },
  productDetails: {
    paddingHorizontal: scale(2),
    paddingTop: verticalScale(9),
  },
  productInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: scale(5),
    minHeight: verticalScale(20),
  },
  productTitle: {
    flex: 1,
    fontSize: moderateScale(11.5),
    fontWeight: "700",
    color: INK,
  },
  stockLabel: {
    flexShrink: 0,
    fontSize: moderateScale(9),
    fontWeight: "600",
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E3E8EF",
    marginTop: verticalScale(9),
    paddingTop: verticalScale(8),
  },
  points: {
    flexShrink: 1,
    color: ACCENT,
    fontSize: moderateScale(13),
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: 1,
    borderColor: "#DDE4EE",
    alignItems: "center",
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(36),
  },

  emptyTitle: {
    color: INK,
    fontSize: moderateScale(14),
    fontWeight: "700",
    marginTop: verticalScale(12),
    textAlign: "center",
  },

  emptyDescription: {
    color: MUTED,
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
    textAlign: "center",
    marginTop: verticalScale(6),
  },

  retryButton: {
    marginTop: verticalScale(16),
    backgroundColor: ACCENT,
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(12),
    borderRadius: scale(10),
  },

  retryButtonText: { color: "#FFFFFF", fontWeight: "700" },
});
