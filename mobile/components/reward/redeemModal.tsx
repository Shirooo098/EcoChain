import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import QRCode from "react-native-qrcode-svg";
import { getStockMeta } from "./stockMeta";
import type {
  RedeemReward,
  RedemptionStatus,
  RedemptionLineItem,
  RedemptionResult,
} from "../../types/rewards";

export type {
  RedeemReward,
  RedemptionStatus,
  RedemptionLineItem,
  RedemptionResult,
};

const ACCENT = "#2F5D8A";
const INK = "#1A2230";
const MUTED = "#6B7A90";
const BORDER = "#DDE4EE";

type Stage = "confirm" | "processing" | "success";

export interface RedeemModalProps {
  visible: boolean;
  reward: RedeemReward | null;
  currentBalance: number;
  onConfirm: (reward: RedeemReward) => Promise<RedemptionResult>;
  onAddToCart?: (reward: RedeemReward) => void;
  onClose: () => void;
}

export function generateClaimCode(length = 6): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code = "";

  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }

  return code;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return iso;

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function DetailRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.detailRow, highlight && styles.detailHighlight]}>
      <Text
        style={[styles.detailLabel, highlight && styles.detailHighlightText]}
      >
        {label}
      </Text>
      <Text
        selectable
        style={[styles.detailValue, highlight && styles.detailHighlightText]}
      >
        {value}
      </Text>
    </View>
  );
}

export default function RedeemModal({
  visible,
  reward,
  currentBalance,
  onConfirm,
  onAddToCart,
  onClose,
}: RedeemModalProps) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const { height } = useWindowDimensions();
  const [stage, setStage] = useState<Stage>("confirm");
  const [result, setResult] = useState<RedemptionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  const onDismiss = useCallback(() => {
    setStage("confirm");
    setResult(null);
    setError(null);
    onClose();
  }, [onClose]);

  const backdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.5}
        pressBehavior={stage === "processing" ? "none" : "close"}
      />
    ),
    [stage],
  );

  const handleRedeem = async () => {
    if (!reward) return;
    setError(null);
    setStage("processing");

    try {
      const response = await onConfirm(reward);
      setResult(response);
      setStage("success");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Redemption failed. Please try again.",
      );
      setStage("confirm");
    }
  };

  const handleCart = () => {
    if (!reward || !onAddToCart) return;
    onAddToCart(reward);
    sheetRef.current?.dismiss();
  };

  if (!reward) return null;

  const title = reward.title.replace(/\n/g, " ");
  const stock = getStockMeta(reward.stock, reward.stockStatus);
  const balanceAfter = currentBalance - reward.points;
  const canAfford = balanceAfter >= 0;
  const canProceed = canAfford && !stock.isOutOfStock;

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      enableDynamicSizing
      maxDynamicContentSize={height * 0.87}
      enablePanDownToClose={stage !== "processing"}
      enableContentPanningGesture={false}
      onDismiss={onDismiss}
      backdropComponent={backdrop}
      backgroundStyle={styles.sheetBackground}
      handleIndicatorStyle={styles.handleIndicator}
    >
      {stage === "processing" ? (
        <BottomSheetView>
          <SafeAreaView edges={["bottom"]} style={styles.processing}>
            <View style={styles.processingIcon}>
              <ActivityIndicator color={ACCENT} size="large" />
            </View>
            <Text style={styles.processingTitle}>Processing redemption</Text>
            <Text style={styles.processingBody}>
              Securing your reward and generating your pickup code...
            </Text>
          </SafeAreaView>
        </BottomSheetView>
      ) : (
        <BottomSheetScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <SafeAreaView edges={["bottom"]}>
            {stage === "confirm" ? (
              <>
                <View style={styles.topRow}>
                  <View style={styles.flex}>
                    <Text style={styles.eyebrow}>ECOCHAIN REWARDS</Text>
                    <Text style={styles.heading}>Review your reward</Text>
                    <Text style={styles.subtitle}>
                      Confirm your redemption details
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.close}
                    onPress={() => sheetRef.current?.dismiss()}
                    accessibilityLabel="Close redemption"
                  >
                    <Ionicons
                      name="close"
                      size={moderateScale(20)}
                      color={INK}
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.rewardCard}>
                  <View style={styles.rewardIconBox}>
  {reward.image ? (
    <Image
      source={{ uri: reward.image }}
      style={styles.rewardImage}
      resizeMode="contain"
    />
  ) : (
    <Text style={styles.rewardEmoji}>{reward.icon}</Text>
  )}
</View>
                  <View style={styles.flex}>
                    <Text style={styles.rewardTitle}>{title}</Text>
                    <Text style={styles.rewardDescription}>
                      {reward.description ??
                        "Redeem this item using your Eco Points."}
                    </Text>
                    <View
                      style={[styles.stockPill, { backgroundColor: stock.bg }]}
                    >
                      <Text style={[styles.stockText, { color: stock.color }]}>
                        {stock.label}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.sectionLabel}>POINTS SUMMARY</Text>
                <View style={styles.summaryCard}>
                  <DetailRow
                    label="Reward cost"
                    value={`-${reward.points.toLocaleString()} pts`}
                  />
                  <View style={styles.divider} />
                  <DetailRow
                    label="Current balance"
                    value={`${currentBalance.toLocaleString()} pts`}
                  />
                  <View style={styles.divider} />
                  <DetailRow
                    label="Remaining points"
                    value={`${balanceAfter.toLocaleString()} pts`}
                    highlight
                  />
                </View>

                <View
                  style={[styles.infoBox, !canProceed && styles.warningBox]}
                >
                  <Ionicons
                    name={
                      stock.isOutOfStock
                        ? "cube-outline"
                        : canAfford
                          ? "information-circle-outline"
                          : "alert-circle-outline"
                    }
                    color={canProceed ? ACCENT : "#B45353"}
                    size={moderateScale(20)}
                  />
                  <Text
                    style={[styles.infoText, !canProceed && styles.warningText]}
                  >
                    {stock.isOutOfStock
                      ? "This reward is currently out of stock."
                      : !canAfford
                        ? "You don't have enough points for this reward yet."
                        : "After redeeming, your QR code and claim receipt will be saved to Transaction History."}
                  </Text>
                </View>

                {error && (
                  <View style={styles.errorBox}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={moderateScale(18)}
                      color="#B45353"
                    />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                <View style={styles.buttons}>
                  {onAddToCart && (
                    <TouchableOpacity
                      style={[
                        styles.secondaryButton,
                        !canProceed && styles.disabled,
                      ]}
                      onPress={handleCart}
                      disabled={!canProceed}
                    >
                      <Ionicons
                        name="cart-outline"
                        size={moderateScale(17)}
                        color={ACCENT}
                      />
                      <Text style={styles.secondaryText}>Add to cart</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      !canProceed && styles.disabled,
                    ]}
                    onPress={() => void handleRedeem()}
                    disabled={!canProceed}
                  >
                    <Text style={styles.primaryText}>Redeem now</Text>
                    <Ionicons
                      name="arrow-forward"
                      size={moderateScale(17)}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <View style={styles.successTop}>
                  <View style={styles.successIcon}>
                    <Ionicons
                      name="checkmark"
                      size={moderateScale(27)}
                      color={ACCENT}
                    />
                  </View>
                  <Text style={styles.successEyebrow}>
                    REDEMPTION SUCCESSFUL
                  </Text>
                  <Text style={styles.successTitle}>Ready for claim</Text>
                  <Text style={styles.successSubtitle}>
                    Keep this receipt for your collection
                  </Text>
                </View>

                <View style={styles.receiptReward}>
                  <View style={styles.rewardIconBox}>
  {reward.image ? (
    <Image
      source={{ uri: reward.image }}
      style={styles.rewardImage}
      resizeMode="contain"
    />
  ) : (
    <Text style={styles.rewardEmoji}>{reward.icon}</Text>
  )}
</View>
                  <View style={styles.flex}>
                    <Text style={styles.rewardTitle}>{title}</Text>
                    <Text style={styles.rewardDescription}>
                      Redeemed for {reward.points.toLocaleString()} pts
                    </Text>
                  </View>
                  <View style={styles.pendingPill}>
                    <Text style={styles.pendingText}>Pending pickup</Text>
                  </View>
                </View>

                <View style={styles.qrCard}>
                  <View style={styles.qrWhite}>
                    <QRCode
                      value={result?.qrValue ?? result?.claimCode ?? reward.id}
                      size={moderateScale(165)}
                      backgroundColor="#FFFFFF"
                      color="#1A2230"
                    />
                  </View>
                  <Text style={styles.claimLabel}>CLAIM CODE</Text>
                  <Text selectable style={styles.claimCode}>
                    {result?.claimCode ?? "------"}
                  </Text>
                  <Text style={styles.qrHint}>
                    Show this QR code or claim code at the redemption counter.
                  </Text>
                </View>

                <Text style={styles.sectionLabel}>REDEMPTION DETAILS</Text>
                <View style={styles.summaryCard}>
                  <DetailRow label="Redemption ID" value={result?.id ?? "-"} />
                  <View style={styles.divider} />
                  <DetailRow
                    label="Redeemed"
                    value={
                      result?.redeemedAt
                        ? formatTimestamp(result.redeemedAt)
                        : "Just now"
                    }
                  />
                  {result?.expiresAt && (
                    <>
                      <View style={styles.divider} />
                      <DetailRow
                        label="Pickup by"
                        value={formatTimestamp(result.expiresAt)}
                      />
                    </>
                  )}
                  {result?.pickupLocation && (
                    <>
                      <View style={styles.divider} />
                      <DetailRow
                        label="Pickup location"
                        value={result.pickupLocation}
                      />
                    </>
                  )}
                </View>

                <View style={styles.infoBox}>
                  <Ionicons
                    name="wallet-outline"
                    size={moderateScale(20)}
                    color={ACCENT}
                  />
                  <Text style={styles.infoText}>
                    Your receipt is also saved in Transaction History for later
                    access.
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.primaryButton, styles.doneButton]}
                  onPress={() => sheetRef.current?.dismiss()}
                >
                  <Text style={styles.primaryText}>Done</Text>
                </TouchableOpacity>
              </>
            )}
          </SafeAreaView>
        </BottomSheetScrollView>
      )}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: scale(22),
    borderTopRightRadius: scale(22),
  },
  handleIndicator: { width: scale(38), backgroundColor: "#B7C5D6" },
  scrollContent: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(24),
  },
  flex: { flex: 1 },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: verticalScale(20),
  },
  eyebrow: {
    color: ACCENT,
    fontSize: moderateScale(10),
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: verticalScale(6),
  },
  heading: { color: INK, fontSize: moderateScale(19), fontWeight: "700" },
  subtitle: {
    color: MUTED,
    fontSize: moderateScale(11),
    marginTop: verticalScale(5),
  },
  close: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(10),
    backgroundColor: "#EAF0F8",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: scale(10),
  },
  rewardCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#F7FAFE",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: BORDER,
    borderRadius: scale(14),
    padding: scale(14),
    marginBottom: verticalScale(22),
  },
rewardIconBox: {
  width: scale(56),
  height: scale(56),
  borderRadius: scale(12),
  backgroundColor: "transparent",
  alignItems: "center",
  justifyContent: "center",
  marginRight: scale(12),
  overflow: "hidden",
},
  rewardEmoji: { fontSize: moderateScale(30) },
  rewardTitle: {
    color: INK,
    fontSize: moderateScale(13),
    fontWeight: "700",
    lineHeight: moderateScale(18),
  },
  rewardDescription: {
    color: MUTED,
    fontSize: moderateScale(11),
    lineHeight: moderateScale(17),
    marginTop: verticalScale(5),
  },
  stockPill: {
    alignSelf: "flex-start",
    paddingHorizontal: scale(9),
    paddingVertical: verticalScale(5),
    borderRadius: scale(7),
    marginTop: verticalScale(10),
  },
  stockText: { fontSize: moderateScale(10), fontWeight: "700" },
  sectionLabel: {
    color: MUTED,
    fontSize: moderateScale(10),
    fontWeight: "700",
    letterSpacing: 0.6,
    marginBottom: verticalScale(9),
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: BORDER,
    borderRadius: scale(14),
    padding: scale(14),
    marginBottom: verticalScale(16),
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingVertical: verticalScale(9),
    gap: scale(10),
  },
  detailLabel: { flex: 1, color: MUTED, fontSize: moderateScale(11.5) },
  detailValue: {
    flex: 1,
    textAlign: "right",
    color: INK,
    fontSize: moderateScale(11.5),
    fontWeight: "700",
  },
  detailHighlight: {
    backgroundColor: "#EAF0F8",
    borderRadius: scale(8),
    paddingHorizontal: scale(9),
  },
  detailHighlightText: { color: ACCENT },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: "#E3E8EF" },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#EAF0F8",
    borderRadius: scale(12),
    padding: scale(13),
    gap: scale(10),
    marginBottom: verticalScale(16),
  },
  infoText: {
    flex: 1,
    color: ACCENT,
    fontSize: moderateScale(11.5),
    lineHeight: moderateScale(18),
  },
  warningBox: { backgroundColor: "#FFF3F1" },
  warningText: { color: "#B45353" },
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFF3F1",
    borderRadius: scale(10),
    padding: scale(12),
    gap: scale(8),
    marginBottom: verticalScale(14),
  },
  errorText: { flex: 1, color: "#B45353", fontSize: moderateScale(11.5) },
  buttons: {
    flexDirection: "row",
    gap: scale(10),
    marginTop: verticalScale(5),
  },
  primaryButton: {
    flex: 1,
    minHeight: verticalScale(48),
    backgroundColor: ACCENT,
    borderRadius: scale(12),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(7),
    paddingHorizontal: scale(10),
  },
  primaryText: {
    color: "#FFFFFF",
    fontSize: moderateScale(12),
    fontWeight: "700",
  },
  secondaryButton: {
    flex: 1,
    minHeight: verticalScale(48),
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(6),
    paddingHorizontal: scale(8),
  },
  secondaryText: {
    color: ACCENT,
    fontSize: moderateScale(12),
    fontWeight: "700",
  },
  disabled: { opacity: 0.45 },
  processing: {
    alignItems: "center",
    paddingHorizontal: scale(25),
    paddingTop: verticalScale(42),
    paddingBottom: verticalScale(35),
  },
  processingIcon: {
    width: scale(74),
    height: scale(74),
    borderRadius: scale(20),
    backgroundColor: "#EAF0F8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(20),
  },
  processingTitle: {
    color: INK,
    fontSize: moderateScale(17),
    fontWeight: "700",
  },
  processingBody: {
    color: MUTED,
    fontSize: moderateScale(12),
    lineHeight: moderateScale(19),
    textAlign: "center",
    marginTop: verticalScale(9),
  },
  successTop: {
    alignItems: "center",
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(22),
  },
  successIcon: {
    width: scale(62),
    height: scale(62),
    borderRadius: scale(20),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(13),
  },
  successEyebrow: {
    color: ACCENT,
    fontSize: moderateScale(10),
    fontWeight: "700",
    letterSpacing: 1,
  },
  successTitle: {
    color: INK,
    fontSize: moderateScale(20),
    fontWeight: "700",
    marginTop: verticalScale(6),
  },
  successSubtitle: {
    color: MUTED,
    fontSize: moderateScale(11.5),
    marginTop: verticalScale(5),
  },
  receiptReward: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(18),
  },
  pendingPill: {
    backgroundColor: "#FFF3D6",
    borderRadius: scale(8),
    paddingHorizontal: scale(7),
    paddingVertical: verticalScale(5),
    marginLeft: scale(5),
  },
  pendingText: {
    color: "#9A6700",
    fontSize: moderateScale(9),
    fontWeight: "700",
  },
  qrCard: {
    backgroundColor: "#F7FAFE",
    borderWidth: 1,
    borderColor: "#CBD9E9",
    borderStyle: "dashed",
    borderRadius: scale(14),
    alignItems: "center",
    padding: scale(18),
    marginBottom: verticalScale(20),
  },
  qrWhite: {
    backgroundColor: "#FFFFFF",
    padding: scale(12),
    borderRadius: scale(10),
    marginBottom: verticalScale(15),
  },
  claimLabel: {
    color: MUTED,
    fontSize: moderateScale(10),
    fontWeight: "700",
    letterSpacing: 1,
  },
  claimCode: {
    color: INK,
    fontSize: moderateScale(22),
    fontWeight: "700",
    letterSpacing: 3,
    marginTop: verticalScale(6),
  },
  qrHint: {
    color: MUTED,
    fontSize: moderateScale(11),
    lineHeight: moderateScale(17),
    textAlign: "center",
    marginTop: verticalScale(12),
  },
  doneButton: { flex: 0, width: "100%", marginTop: verticalScale(5) },
  rewardImage: {
  width: "100%",
  height: "100%",
},
});
