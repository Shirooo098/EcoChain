import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import RedeemModal, {
  RedeemReward,
  RedemptionResult,
  generateClaimCode,
} from "./redeemModal";
import { usePointsBalance } from "../../hooks/usePointsBalance";

const rewards: RedeemReward[] = [
  { id: "1", title: "5kg Premium\nRice", points: 10, icon: "🍚" },
  { id: "2", title: "Lucky Me\nPancit Canton (6 pcs)", points: 50, icon: "🍜" },
  { id: "3", title: "555 Tuna\n(6 Cans)", points: 10, icon: "🥫" },
  { id: "4", title: "Argentina Corned\nBeef (3 Cans)", points: 40, icon: "🥫" },
  { id: "5", title: "Surf Powder\n1kg", points: 10, icon: "🧺" },
  { id: "6", title: "Safeguard Soap\n(3 Bars)", points: 40, icon: "🧼" },
];

type RewardListProps = {
  history: RedemptionResult[];
  setHistory: React.Dispatch<React.SetStateAction<RedemptionResult[]>>;
  /** Cart state lives up in the Reward screen — this just reports upward. */
  onAddToCart: (reward: RedeemReward) => void;
};

// Placeholder "API call" — swap the body of this function for a real
// `POST /redemptions` request once the backend endpoint is ready.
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

export default function RewardList({ history, setHistory, onAddToCart }: RewardListProps) {
  // Shared with PointsCard — both read/write the same placeholder balance.
  const { balance, spend } = usePointsBalance();
  const [selectedReward, setSelectedReward] = useState<RedeemReward | null>(null);

  const handleRedeemPress = (reward: RedeemReward) => {
    setSelectedReward(reward);
  };

  // "Buy Now" path — RedeemModal owns confirm -> processing -> success
  // internally; RewardList just does the actual redemption call.
  const handleConfirm = async (reward: RedeemReward): Promise<RedemptionResult> => {
    const response = await redeemRewardApi(reward);
    spend(reward.points);
    setHistory((prev) => [response, ...prev]);
    return response;
  };

  const handleClose = () => {
    // Clear after the sheet's own close animation has finished, since
    // onClose fires from onDismiss.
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

      <View style={styles.grid}>
        {rewards.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => handleRedeemPress(item)}
            accessibilityRole="button"
            accessibilityLabel={`Redeem ${item.title.replace(/\n/g, " ")} for ${item.points} points`}
          >
            <View style={styles.iconBox}>
              <Text style={styles.icon}>{item.icon}</Text>
            </View>

            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>

            <View style={styles.footer}>
              <Text style={styles.points}>{item.points} pts</Text>
              <Text style={styles.arrow}>›</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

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

  iconBox: {
    width: moderateScale(82),
    height: moderateScale(82),
    backgroundColor: "#F5F5F3",
    borderRadius: moderateScale(16),
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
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