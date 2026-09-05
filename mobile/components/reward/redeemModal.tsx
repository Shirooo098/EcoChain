import React, {
  useEffect,
  useRef,
  useCallback,
  useState,
  useMemo,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import { getStockMeta } from "./stockMeta";

import { Ionicons } from "@expo/vector-icons";

import { SafeAreaView } from "react-native-safe-area-context";
import { verticalScale, moderateScale, scale } from "react-native-size-matters";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetView,
  BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import QRCode from "react-native-qrcode-svg";

import { rewardStyles, SUCCESS, MUTED, INK, ACCENT } from "./rewardStyles";
import {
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

type Stage = "confirm" | "processing" | "success";

export interface RedeemModalProps {
  visible: boolean;
  reward: RedeemReward | null;
  currentBalance: number;
  /** Buy Now → runs the real redemption and shows the QR/claim-code receipt. */
  onConfirm: (reward: RedeemReward) => Promise<RedemptionResult>;
  /**
   * Add to Cart → no processing/success stage. RedeemModal just reports the
   * reward up and closes itself; the screen owns actually pushing it into
   * cart state (merging quantities, etc).
   */
  onAddToCart?: (reward: RedeemReward) => void;
  onClose: () => void;
}

export default function RedeemModal({
  visible,
  reward,
  currentBalance,
  onConfirm,
  onAddToCart,
  onClose,
}: RedeemModalProps) {
  const { height: SCREEN_HEIGHT } = useWindowDimensions();
  const sheetRef = useRef<BottomSheetModal>(null);

  const [stage, setStage] = useState<Stage>("confirm");
  const [result, setResult] = useState<RedemptionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setStage("confirm");
      setResult(null);
      setError(null);
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      sheetRef.current?.snapToIndex(0);
    }, 50);
    return () => clearTimeout(timer);
  }, [stage, visible]);

  const handleDismiss = useCallback(() => {
    onClose();
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={stage === "success" ? 0.5 : 0.45}
        pressBehavior={stage === "processing" ? "none" : "close"}
      />
    ),
    [stage],
  );

  // "Buy Now" — same behavior the old single Confirm button had.
  const handleBuyNowPress = useCallback(async () => {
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
          : "Something went wrong. Please try again.",
      );
      setStage("confirm");
    }
  }, [reward, onConfirm]);

  // "Add to Cart" — no processing stage. Report the reward up, then close
  // straight back to the Reward screen so the cart badge updates there.
  const handleAddToCartPress = useCallback(() => {
    if (!reward) return;
    onAddToCart?.(reward);
    sheetRef.current?.dismiss();
  }, [reward, onAddToCart]);

  const handleDone = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const successSnapPoints = useMemo(() => ["80%"], []);

  if (!reward) return null;

  const balanceAfter = currentBalance - reward.points;
  const canAfford = balanceAfter >= 0;
  const stockMeta = getStockMeta(reward.stock, reward.stockStatus);
  const canProceed = canAfford && !stockMeta.isOutOfStock;
  const cleanTitle = reward.title.replace(/\n/g, " ");

  const sheetSizingProps =
    stage === "success"
      ? { snapPoints: successSnapPoints, enableDynamicSizing: false as const }
      : {
          enableDynamicSizing: true as const,
          maxDynamicContentSize: SCREEN_HEIGHT * 0.85,
        };

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      {...sheetSizingProps}
      enablePanDownToClose={stage !== "processing"}
      enableContentPanningGesture={false}
      enableHandlePanningGesture={true}
      onDismiss={handleDismiss}
      backdropComponent={renderBackdrop}
      handleComponent={stage === "processing" ? () => null : undefined}
      handleIndicatorStyle={rewardStyles.handleIndicator}
      backgroundStyle={rewardStyles.sheetBackground}
    >
      {stage === "confirm" && (
        <ConfirmStage
          key="confirm"
          reward={reward}
          cleanTitle={cleanTitle}
          currentBalance={currentBalance}
          balanceAfter={balanceAfter}
          canAfford={canAfford}
          stockMeta={stockMeta}
          canProceed={canProceed}
          error={error}
          showAddToCart={!!onAddToCart}
          onBuyNow={handleBuyNowPress}
          onAddToCart={handleAddToCartPress}
          onCancel={() => sheetRef.current?.dismiss()}
        />
      )}

      {stage === "processing" && <ProcessingStage key="processing" />}

      {stage === "success" && (
        <SuccessStage
          key="success"
          reward={reward}
          cleanTitle={cleanTitle}
          result={result}
          onDone={handleDone}
        />
      )}
    </BottomSheetModal>
  );
}

// ---------------------------------------------------------------------------
// Confirm stage
// ---------------------------------------------------------------------------

function ConfirmStage({
  reward,
  cleanTitle,
  currentBalance,
  balanceAfter,
  canAfford,
  stockMeta,
  canProceed,
  error,
  showAddToCart,
  onBuyNow,
  onAddToCart,
  onCancel,
}: {
  reward: RedeemReward;
  cleanTitle: string;
  currentBalance: number;
  balanceAfter: number;
  canAfford: boolean;
  stockMeta: {
    label: string;
    color: string;
    bg: string;
    isOutOfStock: boolean;
  };
  canProceed: boolean;
  error: string | null;
  showAddToCart: boolean;
  onBuyNow: () => void;
  onAddToCart: () => void;
  onCancel: () => void;
}) {
  return (
    <BottomSheetScrollView
      contentContainerStyle={rewardStyles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <SafeAreaView edges={["bottom"]}>
        <View style={styles.confirmHeader}>
          <View className="flex-1" style={{ paddingRight: scale(12) }}>
            <Text style={rewardStyles.eyebrow}>CONFIRM REDEMPTION</Text>

            <Text
              style={rewardStyles.heading}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              Review your reward
            </Text>
          </View>

          <TouchableOpacity
            onPress={onCancel}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel={`Close redemption for ${cleanTitle}`}
            accessibilityHint="Returns to the reward list"
          >
            <Ionicons name="close" size={moderateScale(22)} color={INK} />
          </TouchableOpacity>
        </View>

        <View style={rewardStyles.rewardCard}>
          <View style={rewardStyles.rewardIconBox}>
            <Text style={rewardStyles.rewardIcon}>{reward.icon}</Text>
          </View>
          <View className="flex-1">
            <View style={styles.titleRow}>
              <Text
                style={[rewardStyles.rewardTitle, { flexShrink: 1 }]}
                maxFontSizeMultiplier={1.4}
                numberOfLines={2}
              >
                {cleanTitle}
              </Text>

              <View
                style={[styles.stockRow, { backgroundColor: stockMeta.bg }]}
              >
                <Text style={[styles.stockText, { color: stockMeta.color }]}>
                  {stockMeta.label}
                </Text>
              </View>
            </View>

            <Text style={rewardStyles.rewardDesc} maxFontSizeMultiplier={1.6}>
              {reward.description ??
                "Voucher will be available immediately after confirmation."}
            </Text>
          </View>
        </View>

        <View style={rewardStyles.summaryBox}>
          <View style={rewardStyles.summaryRow}>
            <Text style={rewardStyles.summaryLabel} maxFontSizeMultiplier={1.5}>
              Reward cost
            </Text>
            <Text style={rewardStyles.summaryValue} maxFontSizeMultiplier={1.5}>
              -{reward.points.toLocaleString()} pts
            </Text>
          </View>

          <View style={rewardStyles.divider} />

          <View style={rewardStyles.summaryRow}>
            <Text style={rewardStyles.summaryLabel} maxFontSizeMultiplier={1.5}>
              Current balance
            </Text>
            <Text style={rewardStyles.summaryValue} maxFontSizeMultiplier={1.5}>
              {currentBalance.toLocaleString()} pts
            </Text>
          </View>

          <View style={rewardStyles.divider} />

          <View
            style={[
              rewardStyles.summaryRow,
              rewardStyles.summaryRowHighlight,
              !canAfford && rewardStyles.summaryRowDanger,
            ]}
          >
            <Text
              style={[
                rewardStyles.summaryLabelHighlight,
                !canAfford && rewardStyles.textDanger,
              ]}
              maxFontSizeMultiplier={1.5}
            >
              Remaining Points
            </Text>
            <Text
              style={[
                rewardStyles.summaryValueHighlight,
                !canAfford && rewardStyles.textDanger,
              ]}
              maxFontSizeMultiplier={1.5}
            >
              {balanceAfter.toLocaleString()} pts
            </Text>
          </View>
        </View>

        <View
          style={[
            rewardStyles.infoBanner,
            !canProceed && rewardStyles.infoBannerDanger,
          ]}
        >
          <Text style={rewardStyles.infoIcon}>
            {stockMeta.isOutOfStock ? "📦" : canAfford ? "✨" : "⚠️"}
          </Text>
          <Text
            style={[
              rewardStyles.infoText,
              !canProceed && rewardStyles.textDanger,
            ]}
            maxFontSizeMultiplier={1.6}
          >
            {stockMeta.isOutOfStock
              ? "This reward just went out of stock."
              : canAfford
                ? "You'll get a QR code to show at the redemption counter. It'll also be saved to Wallet History."
                : "You don't have enough points for this reward yet. Keep earning to unlock it!"}
          </Text>
        </View>

        {error && (
          <View
            style={[rewardStyles.infoBanner, rewardStyles.infoBannerDanger]}
          >
            <Text style={rewardStyles.infoIcon}>⚠️</Text>
            <Text
              style={[rewardStyles.infoText, rewardStyles.textDanger]}
              maxFontSizeMultiplier={1.6}
            >
              {error}
            </Text>
          </View>
        )}

        {/* Buy Now — same primary style + behavior as the old single Confirm button */}
        <View style={rewardStyles.buttonRow}>
          {showAddToCart && (
            <TouchableOpacity
              style={[
                rewardStyles.secondaryBtn,
                rewardStyles.buttonHalf,
                !canProceed && rewardStyles.secondaryBtnDisabled,
              ]}
              onPress={onAddToCart}
              disabled={!canProceed}
              accessibilityRole="button"
              accessibilityLabel={`Add ${cleanTitle} to cart`}
              accessibilityState={{ disabled: !canProceed }}
            >
              <Text
                style={[
                  rewardStyles.secondaryBtnText,
                  !canProceed && rewardStyles.secondaryBtnTextDisabled,
                ]}
              >
                Add to Cart
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              rewardStyles.confirmBtn,
              rewardStyles.buttonHalf,
              !canProceed && rewardStyles.confirmBtnDisabled,
            ]}
            onPress={onBuyNow}
            disabled={!canProceed}
            accessibilityRole="button"
            accessibilityLabel={`Buy ${cleanTitle} now`}
            accessibilityState={{ disabled: !canProceed }}
          >
            <Text style={rewardStyles.confirmBtnText}>Buy Now</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </BottomSheetScrollView>
  );
}

// ---------------------------------------------------------------------------
// Processing stage
// ---------------------------------------------------------------------------

function ProcessingStage() {
  return (
    <BottomSheetView>
      <SafeAreaView edges={["bottom"]} style={styles.processingWrap}>
        <View style={styles.spinnerBox}>
          <ActivityIndicator size="large" color={SUCCESS} />
        </View>
        <Text style={styles.processingTitle} maxFontSizeMultiplier={1.4}>
          Processing redemption
        </Text>
        <Text style={styles.processingSubtitle} maxFontSizeMultiplier={1.6}>
          Securing your reward and generating your pickup code...
        </Text>
      </SafeAreaView>
    </BottomSheetView>
  );
}

// ---------------------------------------------------------------------------
// Success stage
// ---------------------------------------------------------------------------

function SuccessStage({
  reward,
  cleanTitle,
  result,
  onDone,
}: {
  reward: RedeemReward;
  cleanTitle: string;
  result: RedemptionResult | null;
  onDone: () => void;
}) {
  return (
    <BottomSheetScrollView
      className="flex-1"
      contentContainerStyle={{
        paddingBottom: 50,
      }}
      showsVerticalScrollIndicator={true}
      persistentScrollbar={true}
      nestedScrollEnabled
    >
      <View style={styles.successHeader}>
        <View style={styles.decorCircle} />

        <View style={styles.successIconBox}>
          <Text style={styles.successIcon}>✓</Text>
        </View>

        <Text style={styles.successEyebrow}>REWARD REDEEMED</Text>

        <Text style={styles.successHeading}>Ready for pickup</Text>
      </View>

      <View style={styles.successBody}>
        <View style={styles.rewardRow}>
          <View style={rewardStyles.rewardIconBox}>
            <Text style={rewardStyles.rewardIcon}>{reward.icon}</Text>
          </View>

          <View className="flex-1">
            <Text style={styles.successRewardTitle} numberOfLines={2}>
              {cleanTitle}
            </Text>

            <Text style={styles.successRewardSubtitle}>
              Redeemed for {reward.points.toLocaleString()} pts
            </Text>
          </View>

          <View style={styles.statusPill}>
            <Text style={styles.statusPillText}>Pending pickup</Text>
          </View>
        </View>

        <View style={styles.qrCard}>
          <View style={styles.qrBox}>
            <QRCode
              value={result?.qrValue ?? result?.claimCode ?? reward.id}
              size={moderateScale(150)}
            />
          </View>

          <Text style={styles.claimCodeLabel}>CLAIM CODE</Text>

          <Text style={styles.claimCode}>{result?.claimCode ?? "------"}</Text>

          <Text style={styles.qrHint}>
            Show this QR code—or provide the claim code—to the redemption
            counter to claim your reward.
          </Text>
        </View>

        <View style={styles.receiptBox}>
          <View style={rewardStyles.summaryRow}>
            <Text style={rewardStyles.summaryLabel}>Redemption ID</Text>

            <Text style={rewardStyles.summaryValue} selectable>
              {result?.id ?? "-"}
            </Text>
          </View>

          <View style={rewardStyles.divider} />

          <View style={rewardStyles.summaryRow}>
            <Text style={rewardStyles.summaryLabel}>Redeemed</Text>

            <Text style={rewardStyles.summaryValue}>
              {result?.redeemedAt
                ? formatTimestamp(result.redeemedAt)
                : "Just now"}
            </Text>
          </View>

          {result?.expiresAt && (
            <>
              <View style={rewardStyles.divider} />

              <View style={rewardStyles.summaryRow}>
                <Text style={rewardStyles.summaryLabel}>Pickup by</Text>

                <Text style={rewardStyles.summaryValue}>
                  {formatTimestamp(result.expiresAt)}
                </Text>
              </View>
            </>
          )}

          {result?.pickupLocation && (
            <>
              <View style={rewardStyles.divider} />

              <View style={rewardStyles.summaryRow}>
                <Text style={rewardStyles.summaryLabel}>Pickup location</Text>

                <View style={rewardStyles.summaryValueContainer}>
                  <Text
                    style={rewardStyles.summaryValue}
                    numberOfLines={2}
                    adjustsFontSizeToFit
                    minimumFontScale={0.9}
                  >
                    {result.pickupLocation}
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>

        <View style={rewardStyles.infoBanner}>
          <Text style={rewardStyles.infoIcon}>ℹ️</Text>

          <Text style={rewardStyles.infoText}>
            This receipt is also saved to Wallet History so you can access your
            claim code anytime.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.doneBtn}
          onPress={onDone}
          accessibilityRole="button"
          accessibilityLabel={`Done viewing ${cleanTitle} redemption`}
        >
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      </View>
    </BottomSheetScrollView>
  );
}

// ---------------------------------------------------------------------------
// Styles unique to RedeemModal (processing + success stages)
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  processingWrap: {
    alignItems: "center",
    paddingHorizontal: scale(28),
    paddingTop: verticalScale(28),
    paddingBottom: verticalScale(36),
  },

  spinnerBox: {
    marginBottom: verticalScale(20),
  },

  processingTitle: {
    fontSize: moderateScale(19),
    fontFamily: "Inter_700Bold",
    color: INK,
    marginBottom: verticalScale(8),
    textAlign: "center",
  },

  processingSubtitle: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_400Regular",
    color: MUTED,
    textAlign: "center",
    lineHeight: moderateScale(19),
  },

  successHeader: {
    backgroundColor: ACCENT,
    alignItems: "center",
    paddingTop: verticalScale(18),
    paddingBottom: verticalScale(28),
    paddingHorizontal: scale(20),
    overflow: "hidden",
  },

  decorCircle: {
    position: "absolute",
    top: -verticalScale(40),
    right: -scale(30),
    width: moderateScale(140),
    height: moderateScale(140),
    borderRadius: moderateScale(70),
    backgroundColor: "rgba(255,255,255,0.12)",
  },

  successIconBox: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(12),
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.8)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(14),
  },

  successIcon: {
    fontSize: moderateScale(22),
    color: "#FFF",
    fontFamily: "Inter_700Bold",
  },

  successEyebrow: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_700Bold",
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 0.5,
    marginBottom: verticalScale(6),
  },

  successHeading: {
    fontSize: moderateScale(20),
    fontFamily: "Inter_700Bold",
    color: "#FFF",
    textAlign: "center",
  },

  successBody: {
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(16),
  },

  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(20),
  },

  successRewardTitle: {
    fontSize: moderateScale(16),
    fontFamily: "Inter_700Bold",
    color: INK,
    marginBottom: verticalScale(2),
  },

  successRewardSubtitle: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_400Regular",
    color: MUTED,
  },

  statusPill: {
    backgroundColor: "#FFF3D6",
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    marginLeft: scale(8),
  },

  statusPillText: {
    fontSize: moderateScale(11),
    fontFamily: "Inter_700Bold",
    color: "#B8860B",
  },

  qrCard: {
    width: "100%",
    alignItems: "center",
    backgroundColor: "#F5F9FC",
    borderRadius: moderateScale(12),
    borderWidth: 1.5,
    borderColor: ACCENT,
    borderStyle: "dashed",
    padding: moderateScale(20),
    marginBottom: verticalScale(16),
  },

  qrBox: {
    backgroundColor: "#FFF",
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(14),
  },

  claimCodeLabel: {
    fontSize: moderateScale(11),
    fontFamily: "Inter_700Bold",
    color: MUTED,
    letterSpacing: 1,
    marginBottom: verticalScale(4),
  },

  claimCode: {
    fontSize: moderateScale(24),
    fontFamily: "Inter_700Bold",
    color: INK,
    letterSpacing: 4,
    marginBottom: verticalScale(12),
  },

  qrHint: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_400Regular",
    color: "#5A6A62",
    textAlign: "center",
    lineHeight: moderateScale(18),
  },

  receiptBox: {
    width: "100%",
    borderRadius: moderateScale(12),
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F0F1EF",
    marginBottom: verticalScale(14),
  },

  doneBtn: {
    width: "100%",
    backgroundColor: ACCENT,
    height: verticalScale(52),
    borderRadius: moderateScale(12),
    justifyContent: "center",
    alignItems: "center",
  },

  doneText: {
    fontSize: moderateScale(16),
    fontFamily: "Inter_700Bold",
    color: "#FFF",
  },

  confirmHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start", // was "center"
    marginBottom: verticalScale(18),
  },

  closeButton: {
    width: 48,
    height: 48,
    borderRadius: moderateScale(12),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F9FC",

    marginTop: verticalScale(14), // adjust between 12-16 if needed
    marginLeft: scale(12),
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(2),
  },

  stockRow: {
    alignSelf: "flex-start",
    borderRadius: moderateScale(10),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    marginLeft: scale(8), // was marginTop — now sits beside the title, not below the description
  },

  stockText: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_700Bold",
  },
});
