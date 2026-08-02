import React, { useRef, useState, useCallback } from "react";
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
import Cart, { CartItem, CartRef } from "../../../components/reward/cart";
import {
  RedeemReward,
  RedemptionResult,
  generateClaimCode,
} from "../../../components/reward/redeemModal";
import { usePointsBalance } from "../../../hooks/usePointsBalance";

const { width } = Dimensions.get("window");
const isSmallScreen = width < 360;



export default function Reward() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "ios" ? insets.bottom + 20 : 80;

  const { balance, spend } = usePointsBalance();

  const [refreshing, setRefreshing] = useState(false);

  const cartRef = useRef<CartRef>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Lifted here so Cart (bulk redemptions) and RewardList (single
  // redemptions) both write into the exact same list that WalletHistory reads.
  const [history, setHistory] = useState<RedemptionResult[]>([]);

  // Lifted here so Cart can jump the user straight to Wallet History
  // after a successful bulk redemption.
  const [selectedTab, setSelectedTab] = useState<"available" | "history">(
    "available",
  );

  const handleAddToCart = useCallback((reward: RedeemReward) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === reward.id);
      if (existing) {
        return prev.map((i) =>
          i.id === reward.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { ...reward, quantity: 1 }];
    });
  }, []);

  const handleIncrement = useCallback((id: string) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  }, []);

  const handleDecrement = useCallback((id: string) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const handleRemove = useCallback((id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleRedeemAll = useCallback(
    async (selectedItems: CartItem[]): Promise<RedemptionResult> => {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const now = new Date();
      const expires = new Date(now);
      expires.setDate(expires.getDate() + 3);

      const claimCode = generateClaimCode();
      const totalPoints = selectedItems.reduce(
        (sum, item) => sum + item.points * item.quantity,
        0,
      );

      const result: RedemptionResult = {
        id: `RED-${Math.floor(10000 + Math.random() * 90000)}`,
        claimCode,
        qrValue: claimCode,
        status: "pending_pickup",
        redeemedAt: now.toISOString(),
        expiresAt: expires.toISOString(),
        pickupLocation: "CEMO Facility Redemption Counter",
        reward: {
          id: "bundle",
          title: `${selectedItems.length} Rewards`,
          points: totalPoints,
          icon: "🎁",
        },
        items: selectedItems.map((item) => ({
          id: item.id,
          title: item.title,
          points: item.points,
          icon: item.icon,
          quantity: item.quantity,
        })),
      };

      spend(totalPoints);
      setHistory((prev) => [result, ...prev]);

      // Only remove the items that were actually redeemed — anything left
      // unchecked stays in the cart.
      setCartItems((prev) =>
        prev.filter((item) => !selectedItems.some((si) => si.id === item.id)),
      );

      return result;
    },
    [spend],
  );

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <LinearGradient
      colors={["#4B84C4", "#6EA4D7", "#9CC6EA", "#C8E0EE", "#E7EEF3"]}
      locations={[0, 0.18, 0.35, 0.55, 1]}
      style={styles.container}
    >
      {/* Background Decorations */}
      <View pointerEvents="none" style={styles.backgroundShapes}>
        <View style={styles.highlight} />
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
      </View>

      <ScrollView
        style={{ zIndex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: bottomPadding,
          },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Rewards</Text>

          <TouchableOpacity
            style={styles.cartButton}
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
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <PointsCard title="Available Balance" showButton={false} />

        <RewardGrid
          onAddToCart={handleAddToCart}
          history={history}
          setHistory={setHistory}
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
  container: {
    flex: 1,
  },

  content: {
    paddingTop: verticalScale(45),
    gap: verticalScale(8),
  },

  header: {
    marginHorizontal: scale(16),
    marginBottom: verticalScale(8),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  title: {
    flex: 1,
    fontSize: moderateScale(28),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
  },

  cartButton: {
    marginRight: scale(6),

    width: moderateScale(isSmallScreen ? 36 : 42),
    height: moderateScale(isSmallScreen ? 36 : 42),
    borderRadius: moderateScale(isSmallScreen ? 18 : 21),

    justifyContent: "center",
    alignItems: "center",

    backgroundColor: "transparent",

    // Remove shadow
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },

  cartBadge: {
    position: "absolute",
    top: moderateScale(isSmallScreen ? 1 : 1),
    right: moderateScale(isSmallScreen ? 1 : 1),
    minWidth: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(8),
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(3),
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },

  cartBadgeText: {
    color: "#FFF",
    fontSize: moderateScale(10),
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

  backgroundShapes: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
});
