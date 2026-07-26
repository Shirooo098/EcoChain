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
  {
    id: "1",
    title: "5kg Premium\nRice",
    points: 10,
    icon: "🍚",
  },
  {
    id: "2",
    title: "Lucky Me\nPancit Canton (6 pcs)",
    points: 50,
    icon: "🍜",
  },
  {
    id: "3",
    title: "555 Tuna\n(6 Cans)",
    points: 10,
    icon: "🥫",
  },
  {
    id: "4",
    title: "Argentina Corned\nBeef (3 Cans)",
    points: 40,
    icon: "🥫",
  },
  {
    id: "5",
    title: "Surf Powder\n1kg",
    points: 10,
    icon: "🧺",
  },
  {
    id: "6",
    title: "Safeguard Soap\n(3 Bars)",
    points: 40,
    icon: "🧼",
  },
];

type RewardListProps = {
  history: RedemptionResult[];
  setHistory: React.Dispatch<
    React.SetStateAction<RedemptionResult[]>
  >;
};

// Placeholder "API call" — swap the body of this function for a real
// `POST /redemptions` request once the backend endpoint is ready. The
// request should return exactly this RedemptionResult shape so nothing
// else in RewardList or RedeemModal needs to change.
//
// TODO(backend): expected request/response once connected:
//   POST /redemptions  { rewardId: reward.id, userId }
//   -> 201 RedemptionResult (id + claimCode should be generated server-side
//      so they can't be spoofed by the client)
//   The claimCode/qrValue should be verifiable from an admin app, e.g.
//   GET /redemptions/:claimCode -> RedemptionResult, then
//   PATCH /redemptions/:claimCode { status: "collected" } on pickup.
function redeemRewardApi(reward: RedeemReward): Promise<RedemptionResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const id = `RED-${Math.floor(10000 + Math.random() * 90000)}`;
      const claimCode = generateClaimCode();
      const now = new Date();
      const expires = new Date(now);
      expires.setDate(expires.getDate() + 3); // reward held for 7 days

      resolve({
        id,
        claimCode,
        // For now the QR just encodes the claim code. Once there's a
        // backend, swap this for a signed payload/URL so an admin app can
        // verify it wasn't tampered with client-side.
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

export default function RewardList({
  history,
  setHistory,
}: RewardListProps) {
  // Shared with PointsCard — both read/write the same placeholder balance.
  const { balance, spend } = usePointsBalance();
  const [selectedReward, setSelectedReward] = useState<RedeemReward | null>(
    null,
  );

  const handleRedeemPress = (reward: RedeemReward) => {
    setSelectedReward(reward);
  };

  // RedeemModal owns confirm -> processing -> success internally now, so
  // RewardList only needs to know "do the redemption" and "we're done".
  const handleConfirm = async (
    reward: RedeemReward,
  ): Promise<RedemptionResult> => {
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
          Points update instantly
        </Text>
      </View>

      <View style={styles.grid}>
        {rewards.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.iconBox}>
              <Text style={styles.icon}>{item.icon}</Text>
            </View>

            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>

            <Text style={styles.points}>
              {item.points.toLocaleString()} pts
            </Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() => handleRedeemPress(item)}
              accessibilityRole="button"
              accessibilityLabel={`Redeem ${item.title.replace(
                /\n/g,
                " ",
              )} for ${item.points} points`}
            >
              <Text style={styles.buttonText}>Redeem</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <RedeemModal
        visible={selectedReward !== null}
        reward={selectedReward}
        currentBalance={balance}
        onConfirm={handleConfirm}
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
    height: verticalScale(210),

    backgroundColor: "#FFF",
    borderRadius: moderateScale(18),
    padding: moderateScale(14),

    marginBottom: verticalScale(16),

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 4,
  },

  iconBox: {
    width: moderateScale(62),
    height: moderateScale(62),

    backgroundColor: "#F5F5F3",

    borderRadius: moderateScale(16),

    justifyContent: "center",
    alignItems: "center",

    alignSelf: "center",
  },

  icon: {
    fontSize: moderateScale(30),
  },

  title: {
    marginTop: verticalScale(8),

    height: verticalScale(48),

    fontSize: moderateScale(15),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",

    lineHeight: moderateScale(20),
  },

  points: {
    marginBottom: verticalScale(10),

    color: "#4B9462",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(15),
  },

  button: {
    backgroundColor: "#6EA4D7",

    height: verticalScale(40),

    borderRadius: moderateScale(10),

    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#FFF",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(15),
  },
});
