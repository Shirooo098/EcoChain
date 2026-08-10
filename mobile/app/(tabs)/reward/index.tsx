import React, { useRef, useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  ScrollView,
  Platform,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  RefreshControl,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

import PointsCard from "../../../components/home/pointsCard";
import RewardGrid from "../../../components/reward/rewardGrid";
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

const { width } = Dimensions.get("window");
const isSmallScreen = width < 360;

export default function Reward() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "ios" ? insets.bottom + 20 : 80;

  const { balance, refresh: refreshBalance } = usePointsBalance();

  const cartRef = useRef<CartRef>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [history, setHistory] = useState<RedemptionResult[]>([]);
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
      .then(setHistory)
      .catch((err) => console.error("Failed to load redemption history:", err));
  }, []);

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

  return (
    <LinearGradient
      colors={["#4B84C4", "#6EA4D7", "#9CC6EA", "#C8E0EE", "#E7EEF3"]}
      locations={[0, 0.18, 0.35, 0.55, 1]}
      className="flex-1"
    >
      <View pointerEvents="none" className="absolute inset-0 z-0">
        <View style={styles.highlight} />
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
      </View>

      <ScrollView
        className="z-10"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#fff"
            colors={["#3E89C9"]}
          />
        }
        contentContainerStyle={{
          paddingTop: verticalScale(45),
          gap: verticalScale(8),
          paddingBottom: bottomPadding,
        }}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Rewards</Text>

          <TouchableOpacity
            style={[
              styles.cartButton,
              {
                width: moderateScale(isSmallScreen ? 36 : 42),
                height: moderateScale(isSmallScreen ? 36 : 42),
                borderRadius: moderateScale(isSmallScreen ? 18 : 21),
              },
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
              <View style={styles.cartBadge}>
                <Text
                  style={[
                    styles.cartBadgeText,
                    { fontSize: moderateScale(10) },
                  ]}
                >
                  {cartCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <PointsCard title="Available Balance" showButton={false} />

        <RewardGrid
          onAddToCart={handleAddToCart}
          history={history}
          onAddHistoryItem={handleAddHistoryItem}
          selectedTab={selectedTab}
          onTabChange={setSelectedTab}
        />
      </ScrollView>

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
  header: {
    marginHorizontal: scale(16),
    marginBottom: verticalScale(8),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: moderateScale(30),
    fontFamily: "Inter_700Bold",
    color: "#111111",
    fontWeight: "700",
  },
  cartButton: {
    marginRight: scale(6),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  cartBadge: {
    position: "absolute",
    top: moderateScale(1),
    right: moderateScale(1),
    minWidth: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(8),
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(3),  
  },
  cartBadgeText: {
    color: "#3E89C9",
    fontFamily: "Inter_700Bold",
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