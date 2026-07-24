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
  Platform,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetView,
  BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import QRCode from "react-native-qrcode-svg";

// npm install react-native-qrcode-svg react-native-svg
// (react-native-svg is a peer dep — most Expo projects already have it,
// but double check before building if you hit a missing-native-module error)

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const ACCENT = "#6EA4D7";

export type RedeemReward = {
  id: string;
  title: string;
  points: number;
  icon: string;
  description?: string;
};

/**
 * Lifecycle of a single redemption once it's created. This is the status
 * an admin/staff app would update once they scan the QR / claim code and
 * hand the item over. Kept as a union now so the UI, and eventually a
 * database enum column, agree on the same set of states from day one.
 */
export type RedemptionStatus =
  | "pending_pickup"
  | "collected"
  | "expired"
  | "cancelled";

/**
 * The full "digital receipt" for a redemption. This is deliberately shaped
 * like a row you'd get back from `POST /redemptions` (or a Firestore/Supabase
 * doc) — a snapshot of the reward is embedded rather than just a reward id,
 * so the receipt still reads correctly even if the reward catalog changes
 * or a reward is later removed. Swap `redeemRewardApi` in RewardList for a
 * real request that returns this same shape and nothing else needs to change.
 */
export type RedemptionResult = {
  /** Primary key once this is backed by a database, e.g. "RED-83920". */
  id: string;
  /**
   * Short, human-typeable fallback code (e.g. "7F3K9P") for when a staff
   * member can't scan the QR. Also what's encoded into the QR itself.
   */
  claimCode: string;
  /**
   * The raw string/payload encoded in the QR. Kept separate from
   * `claimCode` because later this can become a signed URL or JSON payload
   * (e.g. `{ id, claimCode, sig }`) without changing what's shown on screen.
   */
  qrValue: string;
  status: RedemptionStatus;
  /** ISO 8601 timestamp — format for display at the component level. */
  redeemedAt: string;
  /** ISO 8601 timestamp — optional pickup deadline, if rewards expire. */
  expiresAt?: string;
  /** Where the user picks this up, e.g. "Barangay Hall Redemption Counter". */
  pickupLocation?: string;
  /** Snapshot of the reward at redemption time — see note above. */
  reward: {
    id: string;
    title: string;
    points: number;
    icon: string;
  };
};

/**
 * Short, staff-typeable fallback code. Excludes visually ambiguous
 * characters (0/O, 1/I/L) since this may need to be read off a phone
 * screen and typed in manually if a QR scanner isn't handy.
 */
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
  if (Number.isNaN(date.getTime())) return iso; // already-formatted fallback
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

type Stage = "confirm" | "processing" | "success";

type RedeemModalProps = {
  /** True whenever a reward has been tapped and the flow should be showing. */
  visible: boolean;
  reward: RedeemReward | null;
  currentBalance: number;
  /**
   * Do whatever the real redemption is (API call, spend points, etc.) and
   * resolve with the result. RedeemModal owns the confirm -> processing ->
   * success sequencing around this call, so the caller doesn't need to
   * juggle multiple modals/booleans anymore.
   */
  onConfirm: (reward: RedeemReward) => Promise<RedemptionResult>;
  /**
   * Called once the sheet is fully closed - either the user cancelled from
   * the confirm step, redemption failed, or they tapped "Done" on success.
   */
  onClose: () => void;
};

export default function RedeemModal({
  visible,
  reward,
  currentBalance,
  onConfirm,
  onClose,
}: RedeemModalProps) {
  const sheetRef = useRef<BottomSheetModal>(null);

  const [stage, setStage] = useState<Stage>("confirm");
  const [result, setResult] = useState<RedemptionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Reset to a fresh "confirm" stage every time a new reward flow starts.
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

  // Android in particular can hang onto the previous stage's measured
  // scroll range for a beat after content changes, which shows up as
  // "can't scroll past where the old content ended". Forcing a re-snap
  // after layout settles makes gorhom recompute it against the new content.
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      sheetRef.current?.snapToIndex(0);
    }, 50);
    return () => clearTimeout(timer);
  }, [stage, visible]);

  // Fires on drag-to-close, backdrop tap, or programmatic dismiss() -
  // this is the ONLY place onClose is called, so there's exactly one
  // source of truth for "the flow is over".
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
        // Don't let a backdrop tap cut off an in-flight redemption.
        pressBehavior={stage === "processing" ? "none" : "close"}
      />
    ),
    [stage]
  );

  const handleConfirmPress = useCallback(async () => {
    if (!reward) return;

    setError(null);
    setStage("processing");

    try {
      const response = await onConfirm(reward);
      setResult(response);
      setStage("success");
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setStage("confirm");
    }
  }, [reward, onConfirm]);

  const handleDone = useCallback(() => {
    // Single dismiss() call - handleDismiss above will fire onClose.
    sheetRef.current?.dismiss();
  }, []);

  // enableDynamicSizing is unreliable on Android specifically when content
  // overflows and needs to scroll — the sheet's measured height sometimes
  // wins a race against the inner ScrollView's own layout pass, and the
  // drag/scroll gesture ends up capped at the stale height. A fixed
  // percentage snap point sidesteps that entirely by giving the sheet (and
  // therefore the ScrollView inside it) a guaranteed, known height instead
  // of a computed one. Only the success stage needs this since it's the
  // one stage tall enough to reliably overflow.
  const successSnapPoints = useMemo(() => ["90%"], []);

  if (!reward) return null;

  const balanceAfter = currentBalance - reward.points;
  const canAfford = balanceAfter >= 0;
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
      // Prevent dismissing mid-redemption; allow it on confirm/success.
      enablePanDownToClose={stage !== "processing"}
      onDismiss={handleDismiss}
      backdropComponent={renderBackdrop}
      handleComponent={stage === "processing" ? () => null : undefined}
      handleIndicatorStyle={styles.handleIndicator}
      backgroundStyle={styles.sheetBackground}
      accessibilityLabel={`Redeem ${cleanTitle} for ${reward.points} points`}
    >
      {stage === "confirm" && (
        <ConfirmStage
          key="confirm"
          reward={reward}
          cleanTitle={cleanTitle}
          currentBalance={currentBalance}
          balanceAfter={balanceAfter}
          canAfford={canAfford}
          error={error}
          onConfirm={handleConfirmPress}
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
  error,
  onConfirm,
  onCancel,
}: {
  reward: RedeemReward;
  cleanTitle: string;
  currentBalance: number;
  balanceAfter: number;
  canAfford: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <BottomSheetScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <SafeAreaView edges={["bottom"]}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow} maxFontSizeMultiplier={1.3}>
              CONFIRM REDEMPTION
            </Text>
            <Text style={styles.heading} maxFontSizeMultiplier={1.4}>
              Review your reward
            </Text>
          </View>
        </View>

        <View style={styles.rewardCard}>
          <View style={styles.rewardIconBox}>
            <Text style={styles.rewardIcon}>{reward.icon}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={styles.rewardTitle}
              maxFontSizeMultiplier={1.4}
              numberOfLines={2}
            >
              {cleanTitle}
            </Text>
            <Text style={styles.rewardDesc} maxFontSizeMultiplier={1.6}>
              {reward.description ??
                "Voucher will be available immediately after confirmation."}
            </Text>
          </View>
        </View>

        <View style={styles.summaryBox}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel} maxFontSizeMultiplier={1.5}>
              Reward cost
            </Text>
            <Text style={styles.summaryValue} maxFontSizeMultiplier={1.5}>
              -{reward.points.toLocaleString()} pts
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel} maxFontSizeMultiplier={1.5}>
              Current balance
            </Text>
            <Text style={styles.summaryValue} maxFontSizeMultiplier={1.5}>
              {currentBalance.toLocaleString()} pts
            </Text>
          </View>

          <View style={styles.divider} />

          <View
            style={[
              styles.summaryRow,
              styles.summaryRowHighlight,
              !canAfford && styles.summaryRowDanger,
            ]}
          >
            <Text
              style={[
                styles.summaryLabelHighlight,
                !canAfford && styles.textDanger,
              ]}
              maxFontSizeMultiplier={1.5}
            >
              Balance after redemption
            </Text>
            <Text
              style={[
                styles.summaryValueHighlight,
                !canAfford && styles.textDanger,
              ]}
              maxFontSizeMultiplier={1.5}
            >
              {balanceAfter.toLocaleString()} pts
            </Text>
          </View>
        </View>

        <View
          style={[styles.infoBanner, !canAfford && styles.infoBannerDanger]}
        >
          <Text style={styles.infoIcon}>{canAfford ? "✨" : "⚠️"}</Text>
          <Text
            style={[styles.infoText, !canAfford && styles.textDanger]}
            maxFontSizeMultiplier={1.6}
          >
            {canAfford
              ? "You'll get a QR code to show at the redemption counter. It'll also be saved to Wallet History."
              : "You don't have enough points for this reward yet. Keep earning to unlock it!"}
          </Text>
        </View>

        {error && (
          <View style={[styles.infoBanner, styles.infoBannerDanger]}>
            <Text style={styles.infoIcon}>⚠️</Text>
            <Text
              style={[styles.infoText, styles.textDanger]}
              maxFontSizeMultiplier={1.6}
            >
              {error}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.confirmBtn, !canAfford && styles.confirmBtnDisabled]}
          onPress={onConfirm}
          disabled={!canAfford}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canAfford }}
          accessibilityLabel={`Confirm redemption for ${reward.points} points`}
        >
          <Text style={styles.confirmBtnText} maxFontSizeMultiplier={1.3}>
            Confirm · {reward.points.toLocaleString()} pts
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onCancel}
          style={styles.cancelBtn}
          accessibilityRole="button"
          accessibilityLabel="Cancel redemption"
        >
          <Text style={styles.cancelText} maxFontSizeMultiplier={1.4}>
            Cancel
          </Text>
        </TouchableOpacity>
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
          <ActivityIndicator size="large" color="#45A16C" />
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
      contentContainerStyle={styles.successScrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.successHeader}>
        <View style={styles.decorCircle} />
        <View style={styles.successIconBox}>
          <Text style={styles.successIcon}>✓</Text>
        </View>
        <Text style={styles.successEyebrow} maxFontSizeMultiplier={1.3}>
          REWARD REDEEMED
        </Text>
        <Text style={styles.successHeading} maxFontSizeMultiplier={1.3}>
          Ready for pickup
        </Text>
      </View>

      <SafeAreaView edges={["bottom"]} style={styles.successBody}>
        <View style={styles.rewardRow}>
          <View style={styles.rewardIconBox}>
            <Text style={styles.rewardIcon}>{reward.icon}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={styles.successRewardTitle}
              maxFontSizeMultiplier={1.4}
              numberOfLines={2}
            >
              {cleanTitle}
            </Text>
            <Text
              style={styles.successRewardSubtitle}
              maxFontSizeMultiplier={1.6}
            >
              Redeemed for {reward.points.toLocaleString()} pts
            </Text>
          </View>
          <View style={styles.statusPill}>
            <Text style={styles.statusPillText} maxFontSizeMultiplier={1.4}>
              Pending pickup
            </Text>
          </View>
        </View>

        {/* Digital receipt / claim card — this is what a staff member scans
            or reads off to release the item. `qrValue` is whatever the
            backend issues (right now just the claim code; later this can
            become a signed URL without touching this UI). */}
        <View style={styles.qrCard}>
          <View style={styles.qrBox} pointerEvents="none">
            <QRCode
              value={result?.qrValue ?? result?.claimCode ?? reward.id}
              size={moderateScale(150)}
              color="#1D1D1D"
              backgroundColor="#FFFFFF"
            />
          </View>

          <Text style={styles.claimCodeLabel} maxFontSizeMultiplier={1.4}>
            CLAIM CODE
          </Text>
          <Text
            style={styles.claimCode}
            maxFontSizeMultiplier={1.2}
            selectable
          >
            {result?.claimCode ?? "——————"}
          </Text>

          <Text style={styles.qrHint} maxFontSizeMultiplier={1.6}>
            Show this QR code — or read out the code above — at the
            redemption counter to collect your item.
          </Text>
        </View>

        <View style={styles.receiptBox}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel} maxFontSizeMultiplier={1.5}>
              Redemption ID
            </Text>
            <Text
              style={styles.summaryValue}
              maxFontSizeMultiplier={1.5}
              selectable
            >
              {result?.id ?? "—"}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel} maxFontSizeMultiplier={1.5}>
              Redeemed
            </Text>
            <Text style={styles.summaryValue} maxFontSizeMultiplier={1.5}>
              {result?.redeemedAt
                ? formatTimestamp(result.redeemedAt)
                : "Just now"}
            </Text>
          </View>

          {result?.expiresAt && (
            <>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel} maxFontSizeMultiplier={1.5}>
                  Pickup by
                </Text>
                <Text style={styles.summaryValue} maxFontSizeMultiplier={1.5}>
                  {formatTimestamp(result.expiresAt)}
                </Text>
              </View>
            </>
          )}

          {result?.pickupLocation && (
            <>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel} maxFontSizeMultiplier={1.5}>
                  Pickup location
                </Text>
                <Text
                  style={styles.summaryValue}
                  maxFontSizeMultiplier={1.5}
                  numberOfLines={2}
                >
                  {result.pickupLocation}
                </Text>
              </View>
            </>
          )}
        </View>

        <View style={styles.infoBanner}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <Text style={styles.infoText} maxFontSizeMultiplier={1.6}>
            This receipt is also saved to Wallet History, so you can find
            your claim code again even if you close this screen.
          </Text>
        </View>

        <TouchableOpacity
          onPress={onDone}
          style={styles.doneBtn}
          accessibilityRole="button"
          accessibilityLabel="Done"
        >
          <Text style={styles.doneText} maxFontSizeMultiplier={1.4}>
            Done
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </BottomSheetScrollView>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: -4 },
      },
      android: {
        elevation: 10,
      },
    }),
  },

  handleIndicator: {
    backgroundColor: "#E2E4E1",
    width: scale(40),
    height: verticalScale(4),
  },

  // Confirm stage -----------------------------------------------------------

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(12),
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: verticalScale(18),
  },

  eyebrow: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_700Bold",
    color: "#45A16C",
    letterSpacing: 0.5,
    marginBottom: verticalScale(4),
  },

  heading: {
    fontSize: moderateScale(21),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
  },

  rewardCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F3",
    borderRadius: moderateScale(16),
    padding: moderateScale(14),
    marginBottom: verticalScale(16),
  },

  rewardIconBox: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: moderateScale(14),
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },

  rewardIcon: {
    fontSize: moderateScale(26),
  },

  rewardTitle: {
    fontSize: moderateScale(16),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
    marginBottom: verticalScale(2),
  },

  rewardDesc: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_400Regular",
    color: "#7A807C",
    lineHeight: moderateScale(17),
  },

  summaryBox: {
    borderRadius: moderateScale(14),
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F0F1EF",
    marginBottom: verticalScale(14),
  },

  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(14),
    backgroundColor: "#FFF",
  },

  summaryRowHighlight: {
    backgroundColor: "#EAF7EE",
  },

  summaryRowDanger: {
    backgroundColor: "#FDEDEC",
  },

  divider: {
    height: 1,
    backgroundColor: "#F0F1EF",
    width: "100%",
  },

  summaryLabel: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_400Regular",
    color: "#8E9892",
  },

  summaryValue: {
    fontSize: moderateScale(14.5),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
  },

  summaryLabelHighlight: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_700Bold",
    color: "#2F7A4C",
  },

  summaryValueHighlight: {
    fontSize: moderateScale(14.5),
    fontFamily: "Inter_700Bold",
    color: "#2F7A4C",
  },

  textDanger: {
    color: "#C0392B",
  },

  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#EAF7EE",
    borderRadius: moderateScale(14),
    padding: moderateScale(12),
    marginBottom: verticalScale(14),
  },

  infoBannerDanger: {
    backgroundColor: "#FDEDEC",
  },

  infoIcon: {
    fontSize: moderateScale(16),
    marginRight: scale(8),
    marginTop: 1,
  },

  infoText: {
    flex: 1,
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_400Regular",
    color: "#3E6E4F",
    lineHeight: moderateScale(18),
  },

  confirmBtn: {
    backgroundColor: ACCENT,
    height: verticalScale(52),
    borderRadius: moderateScale(14),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(10),
  },

  confirmBtnDisabled: {
    backgroundColor: "#B9C2BC",
  },

  confirmBtnText: {
    color: "#FFF",
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(16),
  },

  cancelBtn: {
    alignItems: "center",
    paddingVertical: verticalScale(6),
  },

  cancelText: {
    color: "#8E9892",
    fontFamily: "Inter_600SemiBold",
    fontSize: moderateScale(14.5),
  },

  // Processing stage ----------------------------------------------------------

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
    color: "#1D1D1D",
    marginBottom: verticalScale(8),
    textAlign: "center",
  },

  processingSubtitle: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_400Regular",
    color: "#8E9892",
    textAlign: "center",
    lineHeight: moderateScale(19),
  },

  // Success stage -------------------------------------------------------------

  successHeader: {
    backgroundColor: "#45A16C",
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
    borderRadius: moderateScale(24),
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

  successScrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(12),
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
    color: "#1D1D1D",
    marginBottom: verticalScale(2),
  },

  successRewardSubtitle: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_400Regular",
    color: "#8E9892",
  },

  statusPill: {
    backgroundColor: "#FFF3D6",
    borderRadius: moderateScale(20),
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
    borderRadius: moderateScale(18),
    borderWidth: 1.5,
    borderColor: ACCENT,
    borderStyle: "dashed",
    padding: moderateScale(20),
    marginBottom: verticalScale(16),
  },

  qrBox: {
    backgroundColor: "#FFF",
    padding: moderateScale(12),
    borderRadius: moderateScale(14),
    marginBottom: verticalScale(14),
  },

  claimCodeLabel: {
    fontSize: moderateScale(11),
    fontFamily: "Inter_700Bold",
    color: "#8E9892",
    letterSpacing: 1,
    marginBottom: verticalScale(4),
  },

  claimCode: {
    fontSize: moderateScale(24),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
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
    borderRadius: moderateScale(14),
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F0F1EF",
    marginBottom: verticalScale(14),
  },

  doneBtn: {
    width: "100%",
    backgroundColor: ACCENT,
    height: verticalScale(52),
    borderRadius: moderateScale(14),
    justifyContent: "center",
    alignItems: "center",
  },

  doneText: {
    fontSize: moderateScale(16),
    fontFamily: "Inter_700Bold",
    color: "#FFF",
  },
});