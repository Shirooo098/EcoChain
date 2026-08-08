import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import RedeemModal, { generateClaimCode } from "./redeemModal";
import { RedeemReward, RedemptionResult } from "../../types/rewards";
import { usePointsBalance } from "../../hooks/usePointsBalance";
import { fetchAvailableRewards } from "../../lib/rewards";

export interface RewardListProps {
  onAddHistoryItem: (item: RedemptionResult) => void;
  onAddToCart: (reward: RedeemReward) => void;
}

// Placeholder "API call" for the redemption ITSELF — swap this for a real
// POST /redemptions request once that endpoint exists on the backend.
// Fetching the catalog below is already wired to the real database.
function redeemRewardApi(reward: RedeemReward): Promise<RedemptionResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const id = `RED-${Math.floor(10000 + Math.random() * 90000)}`;
      const claimCode = generateClaimCode();
      const now = new Date();
      const expires = new Date(now);
      expires.setDate(expires.getDate() + 3);

      resolve({
        id,
        claimCode,
        qrValue: claimCode,
        status: "pending_pickup",
        redeemedAt: now.toISOString(),
        expiresAt: expires.toISOString(),
        pickupLocation: "CEMO Facility Redemption Counter",
        reward: {
          id: reward.id,
          title: reward.title,
          points: reward.points,
          icon: reward.icon,
        },
      });
    }, 1500);
  });
}

export default function RewardList({ onAddHistoryItem, onAddToCart }: RewardListProps) {
  const { balance, spend } = usePointsBalance();
  const [selectedReward, setSelectedReward] = useState<RedeemReward | null>(null);

  const [rewards, setRewards] = useState<RedeemReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRewards = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAvailableRewards();
      setRewards(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load rewards.");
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

  const handleConfirm = async (reward: RedeemReward): Promise<RedemptionResult> => {
    const response = await redeemRewardApi(reward);
    spend(reward.points);
    onAddHistoryItem(response);
    return response;
  };

  const handleClose = () => {
    setSelectedReward(null);
  };

  return (
    <>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>REDEEM REWARDS</Text>

        <Text
          style={styles.headerSubtitle}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
          {balance.toLocaleString()} pts available
        </Text>
      </View>

      {loading ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator size="large" color="#6EA4D7" />
          <Text style={styles.stateText}>Loading rewards...</Text>
        </View>
      ) : error ? (
        <View style={styles.stateWrap}>
          <Text style={styles.stateText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadRewards}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : rewards.length === 0 ? (
        <View style={styles.stateWrap}>
          <Text style={styles.stateText}>No rewards available right now.</Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {rewards.map((item) => {
            const outOfStock = item.stockStatus === "Out of Stock";

            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.card, outOfStock && styles.cardDisabled]}
                activeOpacity={outOfStock ? 1 : 0.85}
                onPress={() => handleRedeemPress(item)}
                disabled={outOfStock}
                accessibilityRole="button"
                accessibilityLabel={
                  outOfStock
                    ? `${item.title.replace(/\n/g, " ")}, out of stock`
                    : `Redeem ${item.title.replace(/\n/g, " ")} for ${item.points} points`
                }
              >
                <View style={styles.iconBox}>
                  {item.image ? (
                    <Image source={{ uri: item.image }} style={styles.iconImage} />
                  ) : (
                    <Text style={styles.icon}>{item.icon}</Text>
                  )}
                </View>

                <Text style={styles.title} numberOfLines={2}>
                  {item.title}
                </Text>

                <View style={styles.footer}>
                  {outOfStock ? (
                    <Text style={styles.outOfStockText}>Out of stock</Text>
                  ) : (
                    <>
                      <Text style={styles.points}>{item.points} pts</Text>
                      <Text style={styles.arrow}>›</Text>
                    </>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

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
    color: "#8E9892",
  },

  headerSubtitle: {
    flexShrink: 1,
    fontSize: moderateScale(13),
    color: "#45A16C",
    fontFamily: "Inter_600SemiBold",
    textAlign: "right",
    marginLeft: scale(10),
  },

  stateWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(40),
  },

  stateText: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_600SemiBold",
    color: "#8E9892",
    textAlign: "center",
    marginTop: verticalScale(10),
  },

  retryBtn: {
    marginTop: verticalScale(14),
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(10),
    backgroundColor: "#6EA4D7",
    borderRadius: moderateScale(12),
  },

  retryText: {
    color: "#FFF",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(13.5),
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    width: "48%",
    height: verticalScale(190),
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(22),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(18),
    marginBottom: verticalScale(16),
    borderWidth: 1,
    borderColor: "#EEF1F4",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },

  cardDisabled: {
    opacity: 0.5,
  },

  iconBox: {
    width: moderateScale(82),
    height: moderateScale(82),
    backgroundColor: "#F5F5F3",
    borderRadius: moderateScale(16),
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    overflow: "hidden",
  },

  iconImage: {
    width: "100%",
    height: "100%",
  },

  icon: {
    fontSize: moderateScale(44),
  },

  title: {
    marginTop: verticalScale(10),
    fontSize: moderateScale(15),
    lineHeight: moderateScale(20),
    fontFamily: "Inter_700Bold",
    color: "#202124",
    marginBottom: verticalScale(8),
  },

  points: {
    color: "#4B9462",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(15),
  },

  outOfStockText: {
    color: "#C0392B",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(13),
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  arrow: {
    fontSize: 24,
    color: "#C6CBD2",
    fontFamily: "Inter_700Bold",
  },
});