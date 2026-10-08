import React, { useRef, useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  Platform,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

import PointsCard from "../../../components/home/pointsCard";
import RewardList from "../../../components/reward/rewardList";
import WalletHistory from "../../../components/reward/walletHistory";
import Cart, { CartRef } from "../../../components/reward/cart";
import {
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

export default function Reward() {
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 360;
  const insets = useSafeAreaInsets();
  const bottomPadding =
    Platform.OS === "ios"
      ? insets.bottom + 20
      : Math.max(88, verticalScale(50) + insets.bottom + verticalScale(16));
  const topPadding = Math.max(
    verticalScale(45),
    insets.top + verticalScale(12),
  );
  const { balance, refresh: refreshBalance } = usePointsBalance();

  const cartRef = useRef<CartRef>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [history, setHistory] = useState<RedemptionResult[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<"available" | "history">(
    "available",
  );
  const [refreshing, setRefreshing] = useState(false);

  const loadCart = useCallback(() => {
    return fetchCart()
      .then(setCartItems)
      .catch((err) => console.error("Failed to load cart:", err));
  }, []);

  const loadHistory = useCallback(() => {
    return fetchRedemptionHistory()
      .then((data) => {
        setHistory(data);
        setHistoryError(null);
      })
      .catch((err) => {
        console.error("Failed to load redemption history:", err);
        setHistoryError("Couldn't load redemption history. Check your connection and try again.");
      })
      .finally(() => {
        setHistoryLoading(false);
      });
  }, []);

  const handleRetryHistory = useCallback(() => {
    setHistoryLoading(true);
    setHistoryError(null);
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  useEffect(() => {
    loadHistory();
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
    }
  }, []);

  const handleAddHistoryItem = useCallback((item: RedemptionResult) => {
    setHistory((prev) => [item, ...prev]);
  }, []);

  const handleIncrement = useCallback(
    async (id: string) => {
      const current = cartItems.find((i) => i.id === id);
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
      const current = cartItems.find((i) => i.id === id);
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
      setHistory((prev) => [result, ...prev]);
      setCartItems((prev) =>
        prev.filter((item) => !selectedItems.some((si) => si.id === item.id)),
      );

      return result;
    },
    [refreshBalance],
  );

  const cartCount = cartItems.length;
  const pendingCount = history.filter(
    (item) => item.status === "pending_pickup",
  ).length;
  const listHeader = (
    <>
      <View
        className="flex-row items-center justify-between"
        style={styles.header}
      >
        <Text className="font-bold text-[#111111]" style={styles.title}>
          Rewards
        </Text>
        <TouchableOpacity
          className="items-center justify-center bg-transparent"
          style={[
            styles.cartButton,
            { width: 48, height: 48, borderRadius: 24 },
          ]}
          onPress={() => cartRef.current?.open()}
          accessibilityRole="button"
          accessibilityLabel="Open cart"
          activeOpacity={0.8}
        >
          <Ionicons
            name="cart-outline"
            size={moderateScale(isSmallScreen ? 30 : 34)}
            color="#333"
          />
          {cartCount > 0 && (
            <View
              className="absolute items-center justify-center bg-white rounded-full"
              style={styles.cartBadge}
            >
              <Text
                className="font-bold"
                style={styles.cartBadgeText}
              >
                {cartCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
      <PointsCard title="Available Balance" showButton={false} />
      <View
        className="flex-row items-center border border-[#E3EAF0] bg-[#F4F7F9] mt-4"
        style={styles.tabs}
      >
        <TouchableOpacity
          className="items-center justify-center flex-1"
          style={[
            styles.tab,
            selectedTab === "available" && styles.activeTab,
          ]}
          onPress={() => setSelectedTab("available")}
          accessibilityRole="tab"
          accessibilityState={{ selected: selectedTab === "available" }}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === "available"
                ? styles.activeTabText
                : styles.inactiveTabText,
            ]}
          >
            Available
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center justify-center flex-1"
          style={[
            styles.tab,
            selectedTab === "history" && styles.activeTab,
          ]}
          onPress={() => setSelectedTab("history")}
          accessibilityRole="tab"
          accessibilityState={{ selected: selectedTab === "history" }}
        >
          <View className="flex-row items-center">
            <Text
              style={[
                styles.tabText,
                selectedTab === "history"
                  ? styles.activeTabText
                  : styles.inactiveTabText,
              ]}
            >
              Wallet History
            </Text>
            {pendingCount > 0 && (
              <View
                className="items-center justify-center bg-[#205493]"
                style={styles.tabBadge}
              >
                <Text className="text-white" style={styles.tabBadgeText}>
                  {pendingCount > 99 ? "99+" : pendingCount}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <LinearGradient
      colors={["#4B84C4", "#6EA4D7", "#9CC6EA", "#C8E0EE", "#E7EEF3"]}
      locations={[0, 0.18, 0.35, 0.55, 1]}
      className="flex-1"
      style={styles.container}
    >
      <View pointerEvents="none" className="absolute inset-0 z-0">
        <View style={styles.highlight} />
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
      </View>

      <View className="flex-1" style={styles.container}>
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
      </View>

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
  container: {
    flex: 1,
  },
  header: {
    marginHorizontal: scale(16),
    marginBottom: verticalScale(8),
  },
  title: {
    fontSize: moderateScale(30),
    fontFamily: "Inter_700Bold",
  },
  cartButton: {
    marginRight: scale(6),
  },
  cartBadge: {
    top: moderateScale(1),
    right: moderateScale(1),
    minWidth: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(8),
    paddingHorizontal: scale(3),
  },
  cartBadgeText: {
    fontSize: moderateScale(10),
    fontFamily: "Inter_700Bold",
    color: "#205493",
  },
  tabs: {
    marginHorizontal: scale(16),
    borderRadius: moderateScale(12),
    padding: scale(4),
    backgroundColor: "#F1F3F5",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  tab: {
    height: verticalScale(42),
    borderRadius: moderateScale(9),
    justifyContent: "center",
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  tabText: {
    fontSize: moderateScale(14),
    fontFamily: "Inter_600SemiBold",
  },
  activeTabText: {
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
  },
  inactiveTabText: {
    fontFamily: "Inter_600SemiBold",
    color: "#4A5568",
  },
  tabBadge: {
    marginLeft: scale(6),
    minWidth: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    paddingHorizontal: scale(4),
    backgroundColor: "#205493",
  },
  tabBadgeText: {
    fontSize: moderateScale(10),
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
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
});
