import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

import PointsCard from "../../../components/home/pointsCard";
import RewardList from "../../../components/reward/rewardList";
import WalletHistory from "../../../components/reward/walletHistory";
import Cart, { type CartRef } from "../../../components/reward/cart";
import type {
  RedeemReward,
  RedemptionResult,
  CartItem,
} from "../../../types/rewards";
import { usePointsBalance } from "../../../hooks/usePointsBalance";
import {
  fetchCart,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
} from "../../../lib/cart";
import { redeemItems, fetchRedemptionHistory } from "../../../lib/redemptions";

const ACCENT = "#2F5D8A";
const INK = "#1A2230";
const MUTED = "#6B7A90";
type Tab = "available" | "history";

export default function Reward() {
  const insets = useSafeAreaInsets();
  const { balance, refresh: refreshBalance } = usePointsBalance();
  const cartRef = useRef<CartRef>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [history, setHistory] = useState<RedemptionResult[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<Tab>("available");
  const [refreshing, setRefreshing] = useState(false);

  const bottomPadding =
    Platform.OS === "ios"
      ? insets.bottom + verticalScale(90)
      : Math.max(verticalScale(110), insets.bottom + verticalScale(90));
  const topPadding = insets.top + verticalScale(10);

  const loadCart = useCallback(async () => {
    try {
      const data = await fetchCart();
      setCartItems(data);
    } catch (err) {
      console.error("Failed to load cart:", err);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const data = await fetchRedemptionHistory();
      setHistory(data);
      setHistoryError(null);
    } catch (err) {
      console.error("Failed to load redemption history:", err);
      setHistoryError(
        "Couldn't load redemption history. Check your connection and try again.",
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  // Initial requests are started inside the effect; state updates happen after await.
  useEffect(() => {
    let cancelled = false;
    const initialize = async () => {
      const [cartResult, historyResult] = await Promise.allSettled([
        fetchCart(),
        fetchRedemptionHistory(),
      ]);
      if (cancelled) return;
      if (cartResult.status === "fulfilled") {
        setCartItems(cartResult.value);
      } else {
        console.error("Failed to load cart:", cartResult.reason);
      }
      if (historyResult.status === "fulfilled") {
        setHistory(historyResult.value);
        setHistoryError(null);
      } else {
        console.error(
          "Failed to load redemption history:",
          historyResult.reason,
        );
        setHistoryError(
          "Couldn't load redemption history. Check your connection and try again.",
        );
      }
      setHistoryLoading(false);
    };
    void initialize();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRetryHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError(null);
    await loadHistory();
  }, [loadHistory]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([loadCart(), loadHistory(), refreshBalance()]);
    } finally {
      setRefreshing(false);
    }
  }, [loadCart, loadHistory, refreshBalance]);

  const handleAddToCart = useCallback(async (reward: RedeemReward) => {
    try {
      setCartItems(await addToCart(reward.id, 1));
    } catch (err) {
      console.error("Failed to add to cart:", err);
      Alert.alert("Unable to add reward", "Please try again.");
    }
  }, []);

  const handleAddHistoryItem = useCallback((item: RedemptionResult) => {
    setHistory((prev) => [
      item,
      ...prev.filter((entry) => entry.id !== item.id),
    ]);
  }, []);

  const handleIncrement = useCallback(
    async (id: string) => {
      const current = cartItems.find((item) => item.id === id);
      if (!current) return;
      try {
        setCartItems(await updateCartItemQuantity(id, current.quantity + 1));
      } catch (err) {
        console.error("Failed to update quantity:", err);
      }
    },
    [cartItems],
  );

  const handleDecrement = useCallback(
    async (id: string) => {
      const current = cartItems.find((item) => item.id === id);
      if (!current) return;
      try {
        setCartItems(
          current.quantity <= 1
            ? await removeCartItem(id)
            : await updateCartItemQuantity(id, current.quantity - 1),
        );
      } catch (err) {
        console.error("Failed to update quantity:", err);
      }
    },
    [cartItems],
  );

  const handleRemove = useCallback(async (id: string) => {
    try {
      setCartItems(await removeCartItem(id));
    } catch (err) {
      console.error("Failed to remove item:", err);
    }
  }, []);

  const handleRedeemAll = useCallback(
    async (selectedItems: CartItem[]): Promise<RedemptionResult> => {
      const result = await redeemItems(
        selectedItems.map((item) => ({
          rewardId: item.id,
          quantity: item.quantity,
        })),
      );
      await refreshBalance();
      setHistory((prev) => [
        result,
        ...prev.filter((entry) => entry.id !== result.id),
      ]);
      setCartItems((prev) =>
        prev.filter(
          (item) => !selectedItems.some((selected) => selected.id === item.id),
        ),
      );
      return result;
    },
    [refreshBalance],
  );

  const pendingCount = history.filter(
    (item) => item.status === "pending_pickup",
  ).length;
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const listHeader = (
    <View>
      <View style={styles.header}>
        <View style={styles.headingGroup}>
          <Text style={styles.heading}>Rewards</Text>
          <Text style={styles.subtitle}>Redeem points for useful items</Text>
        </View>
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => cartRef.current?.open()}
          accessibilityRole="button"
          accessibilityLabel={`Open reward cart, ${cartCount} items`}
          activeOpacity={0.75}
        >
          <Ionicons
            name="cart-outline"
            size={moderateScale(22)}
            color={ACCENT}
          />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>
                {cartCount > 99 ? "99+" : cartCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.balanceContainer}>
        <PointsCard title="Available Balance" showButton={false} />
      </View>

      <View style={styles.tabs} accessibilityRole="tablist">
        <TouchableOpacity
          style={styles.tab}
          onPress={() => setSelectedTab("available")}
          accessibilityRole="tab"
          accessibilityState={{ selected: selectedTab === "available" }}
          activeOpacity={0.75}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "available" && styles.tabTextActive,
            ]}
          >
            Available Rewards
          </Text>
          <View
            style={[
              styles.tabUnderline,
              selectedTab === "available" && styles.tabUnderlineActive,
            ]}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => setSelectedTab("history")}
          accessibilityRole="tab"
          accessibilityState={{ selected: selectedTab === "history" }}
          activeOpacity={0.75}
        >
          <View style={styles.tabLabelRow}>
            <Text
              style={[
                styles.tabText,
                selectedTab === "history" && styles.tabTextActive,
              ]}
            >
              Transaction
            </Text>
            {pendingCount > 0 && (
              <View style={styles.historyBadge}>
                <Text style={styles.historyBadgeText}>
                  {pendingCount > 99 ? "99+" : pendingCount}
                </Text>
              </View>
            )}
          </View>
          <View
            style={[
              styles.tabUnderline,
              selectedTab === "history" && styles.tabUnderlineActive,
            ]}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={["#4B84C4", "#6EA4D7", "#9CC6EA", "#C8E0EE", "#E7EEF3"]}
      locations={[0, 0.18, 0.35, 0.55, 1]}
      style={styles.container}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View style={styles.highlight} />
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
      </View>
      {selectedTab === "available" ? (
        <RewardList
          ListHeaderComponent={listHeader}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          listContentContainerStyle={{
            paddingTop: topPadding,
            paddingBottom: bottomPadding,
          }}
          onAddToCart={handleAddToCart}
          onAddHistoryItem={handleAddHistoryItem}
        />
      ) : (
        <WalletHistory
          ListHeaderComponent={listHeader}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          listContentContainerStyle={{
            paddingTop: topPadding,
            paddingBottom: bottomPadding,
          }}
          history={history}
          loading={historyLoading}
          error={historyError}
          onRetry={handleRetryHistory}
        />
      )}
      <Cart
        ref={cartRef}
        items={cartItems}
        currentBalance={balance}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onRemove={handleRemove}
        onRedeemAll={handleRedeemAll}
        onRedeemComplete={() => setSelectedTab("history")}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  highlight: {
    position: "absolute",
    width: scale(420),
    height: verticalScale(120),
    top: -70,
    left: -70,
    borderRadius: scale(220),
    backgroundColor: "rgba(255,255,255,0.12)",
    transform: [{ rotate: "-12deg" }],
  },
  circle1: {
    position: "absolute",
    width: scale(260),
    height: scale(260),
    borderRadius: scale(130),
    backgroundColor: "rgba(255,255,255,0.10)",
    top: -90,
    right: -70,
  },
  circle2: {
    position: "absolute",
    width: scale(180),
    height: scale(180),
    borderRadius: scale(90),
    backgroundColor: "rgba(255,255,255,0.07)",
    bottom: -60,
    left: -40,
  },
  circle3: {
    position: "absolute",
    width: scale(120),
    height: scale(120),
    borderRadius: scale(60),
    backgroundColor: "rgba(255,255,255,0.12)",
    top: verticalScale(120),
    right: scale(110),
  },
header: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  paddingHorizontal: scale(16),
  minHeight: 56,
  marginBottom: verticalScale(16),
},
  headingGroup: { flex: 1, paddingRight: scale(12) },
  heading: { fontSize: moderateScale(21), fontWeight: "700", color: INK },
  subtitle: {
    fontSize: moderateScale(11),
    color: MUTED,
    marginTop: verticalScale(4),
  },
cartButton: {
  width: 48,
  height: 48,
  borderRadius: 14,

  backgroundColor: "#FFFFFF",

  borderWidth: 1,
  borderColor: "#DDE4EE",

  justifyContent: "center",
  alignItems: "center",

  shadowColor: "#1A2230",
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: {
    width: 0,
    height: 3,
  },
  elevation: 3,
},
  cartBadge: {
    position: "absolute",
    top: -scale(5),
    right: -scale(5),
    minWidth: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    paddingHorizontal: scale(3),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ACCENT,
    borderWidth: 1.5,
    borderColor: "#EAF0F8",
  },
  cartBadgeText: {
    color: "#FFFFFF",
    fontSize: moderateScale(9),
    fontWeight: "700",
  },
balanceContainer: {
  marginHorizontal: 0,
  marginBottom: verticalScale(8),
},
tabs: {
  flexDirection: "row",
  marginHorizontal: scale(16),
  borderBottomWidth: 1,
  borderBottomColor: "#DDE4EE",
  paddingBottom: verticalScale(8), // Space between blue and white lines
  marginBottom: verticalScale(4),
},
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingTop: verticalScale(8),
  },
  tabLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
    minHeight: verticalScale(22),
  },
  tabText: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: MUTED,
    textAlign: "center",
  },
  tabTextActive: { fontWeight: "700", color: ACCENT },
tabUnderline: {
  height: verticalScale(3),
  width: "100%",
  marginTop: verticalScale(8),
  backgroundColor: "transparent",
  borderRadius: scale(3),
},
  tabUnderlineActive: { backgroundColor: ACCENT },
  historyBadge: {
    minWidth: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: scale(4),
  },
  historyBadgeText: {
    fontSize: moderateScale(9),
    fontWeight: "700",
    color: ACCENT,
  },
});
