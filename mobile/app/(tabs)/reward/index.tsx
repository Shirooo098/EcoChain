
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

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

import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

import PointsCard from "../../../components/home/pointsCard";
import RewardList from "../../../components/reward/rewardList";
import Cart, {
  type CartRef,
} from "../../../components/reward/cart";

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

import { redeemItems } from "../../../lib/redemptions";

// COLORS
const ACCENT = "#2F5D8A";
const INK = "#1A2230";
const MUTED = "#6B7A90";

export default function Reward() {
  const insets = useSafeAreaInsets();

  const {
    balance,
    refresh: refreshBalance,
  } = usePointsBalance();

  const cartRef = useRef<CartRef>(null);

  const [cartItems, setCartItems] =
    useState<CartItem[]>([]);

  const [refreshing, setRefreshing] =
    useState(false);

  // SCREEN SPACING
  const bottomPadding =
    Platform.OS === "ios"
      ? insets.bottom + verticalScale(90)
      : Math.max(
          verticalScale(110),
          insets.bottom + verticalScale(90)
        );

  const topPadding =
    insets.top + verticalScale(10);

  // LOAD CART
  const loadCart = useCallback(async () => {
    try {
      const data = await fetchCart();
      setCartItems(data);
    } catch (err) {
      console.error("Failed to load cart:", err);
    }
  }, []);

  // INITIAL LOAD
  useEffect(() => {
    let cancelled = false;

    const initialize = async () => {
      try {
        const data = await fetchCart();

        if (!cancelled) {
          setCartItems(data);
        }
      } catch (err) {
        console.error(
          "Failed to initialize reward cart:",
          err
        );
      }
    };

    void initialize();

    return () => {
      cancelled = true;
    };
  }, []);

  // PULL TO REFRESH
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await Promise.all([
        loadCart(),
        refreshBalance(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [loadCart, refreshBalance]);

  // ADD REWARD TO CART
  const handleAddToCart = useCallback(
    async (reward: RedeemReward) => {
      try {
        const updatedCart = await addToCart(
          reward.id,
          1
        );

        setCartItems(updatedCart);
      } catch (err) {
        console.error(
          "Failed to add reward:",
          err
        );

        Alert.alert(
          "Unable to add reward",
          "Please try again."
        );
      }
    },
    []
  );

  // REWARD LIST REDEMPTION CALLBACK
  // History is now displayed in Transaction History.
  const handleAddHistoryItem = useCallback(
    (_item: RedemptionResult) => {
      void refreshBalance();
      void loadCart();
    },
    [loadCart, refreshBalance]
  );

  // INCREASE QUANTITY
  const handleIncrement = useCallback(
    async (id: string) => {
      const current = cartItems.find(
        (item) => item.id === id
      );

      if (!current) return;

      try {
        const updatedCart =
          await updateCartItemQuantity(
            id,
            current.quantity + 1
          );

        setCartItems(updatedCart);
      } catch (err) {
        console.error(
          "Failed to increase quantity:",
          err
        );
      }
    },
    [cartItems]
  );

  // DECREASE QUANTITY
  const handleDecrement = useCallback(
    async (id: string) => {
      const current = cartItems.find(
        (item) => item.id === id
      );

      if (!current) return;

      try {
        const updatedCart =
          current.quantity <= 1
            ? await removeCartItem(id)
            : await updateCartItemQuantity(
                id,
                current.quantity - 1
              );

        setCartItems(updatedCart);
      } catch (err) {
        console.error(
          "Failed to decrease quantity:",
          err
        );
      }
    },
    [cartItems]
  );

  // REMOVE ITEM FROM CART
  const handleRemove = useCallback(
    async (id: string) => {
      try {
        const updatedCart =
          await removeCartItem(id);

        setCartItems(updatedCart);
      } catch (err) {
        console.error(
          "Failed to remove cart item:",
          err
        );
      }
    },
    []
  );

  // REDEEM ALL SELECTED ITEMS
  const handleRedeemAll = useCallback(
    async (
      selectedItems: CartItem[]
    ): Promise<RedemptionResult> => {
      const result = await redeemItems(
        selectedItems.map((item) => ({
          rewardId: item.id,
          quantity: item.quantity,
        }))
      );

      // REFRESH USER BALANCE
      await refreshBalance();

      // REMOVE REDEEMED ITEMS FROM LOCAL CART
      setCartItems((prev) =>
        prev.filter(
          (item) =>
            !selectedItems.some(
              (selected) =>
                selected.id === item.id
            )
        )
      );

      return result;
    },
    [refreshBalance]
  );

  // CART BADGE COUNT
  const cartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // REWARDS PAGE HEADER
  const listHeader = (
    <View>
      {/* TITLE AND CART */}
      <View style={styles.header}>
        <View style={styles.headingGroup}>
          <Text style={styles.heading}>
            Rewards
          </Text>

          <Text style={styles.subtitle}>
            Redeem points for useful items
          </Text>
        </View>

        {/* CART BUTTON */}
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() =>
            cartRef.current?.open()
          }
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
              <Text
                style={styles.cartBadgeText}
              >
                {cartCount > 99
                  ? "99+"
                  : cartCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* AVAILABLE POINTS */}
      <View style={styles.balanceContainer}>
        <PointsCard
          title="Available Balance"
          showButton={false}
        />
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={[
        "#4B84C4",
        "#6EA4D7",
        "#9CC6EA",
        "#C8E0EE",
        "#E7EEF3",
      ]}
      locations={[
        0,
        0.18,
        0.35,
        0.55,
        1,
      ]}
      style={styles.container}
    >
      {/* BACKGROUND DECORATIONS */}
      <View
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      >
        <View style={styles.highlight} />
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
      </View>

      {/* AVAILABLE REWARDS ONLY */}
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

      {/* REWARD CART */}
      <Cart
        ref={cartRef}
        items={cartItems}
        currentBalance={balance}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onRemove={handleRemove}
        onRedeemAll={handleRedeemAll}
      />
    </LinearGradient>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // BACKGROUND DECORATIONS
  highlight: {
    position: "absolute",
    width: scale(420),
    height: verticalScale(120),
    top: -70,
    left: -70,
    borderRadius: scale(220),
    backgroundColor:
      "rgba(255,255,255,0.12)",
    transform: [
      { rotate: "-12deg" },
    ],
  },

  circle1: {
    position: "absolute",
    width: scale(260),
    height: scale(260),
    borderRadius: scale(130),
    backgroundColor:
      "rgba(255,255,255,0.10)",
    top: -90,
    right: -70,
  },

  circle2: {
    position: "absolute",
    width: scale(180),
    height: scale(180),
    borderRadius: scale(90),
    backgroundColor:
      "rgba(255,255,255,0.07)",
    bottom: -60,
    left: -40,
  },

  circle3: {
    position: "absolute",
    width: scale(120),
    height: scale(120),
    borderRadius: scale(60),
    backgroundColor:
      "rgba(255,255,255,0.12)",
    top: verticalScale(120),
    right: scale(110),
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(16),
    minHeight: 56,
    marginBottom: verticalScale(16),
  },

  headingGroup: {
    flex: 1,
    paddingRight: scale(12),
  },

  heading: {
    fontSize: moderateScale(21),
    fontWeight: "700",
    color: INK,
  },

  subtitle: {
    fontSize: moderateScale(11),
    color: MUTED,
    marginTop: verticalScale(4),
  },

  // CART BUTTON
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

  // POINTS CARD
  balanceContainer: {
    marginHorizontal: 0,
    marginBottom: verticalScale(8),
  },
});
