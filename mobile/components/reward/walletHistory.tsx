import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  Alert,
  Image,   // NEW
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import QRCode from "react-native-qrcode-svg";
import * as Clipboard from "expo-clipboard";
import { captureRef } from "react-native-view-shot";
import * as MediaLibrary from "expo-media-library";

import { RedemptionResult, RedemptionStatus } from "../../types/rewards";

const ACCENT = "#6EA4D7";

const LIST_STATUS_META: Record<
  RedemptionStatus,
  { label: string; color: string }
> = {
  pending_pickup: { label: "Pending pickup", color: "#B8860B" },
  collected: { label: "Completed", color: "#2F7A4C" },
  expired: { label: "Expired", color: "#9AA29A" },
  cancelled: { label: "Cancelled", color: "#C0392B" },
};

const RECEIPT_STATUS_META: Record<
  RedemptionStatus,
  {
    bg: string;
    icon: string;
    pillBg: string;
    pillColor: string;
    pillLabel: string;
  }
> = {
  pending_pickup: {
    bg: "#6EA4D7", // EcoChain blue
    icon: "🛒",
    pillBg: "#E8F3FC",
    pillColor: "#2F6FAE",
    pillLabel: "Pending Pickup",
  },

  collected: {
    bg: "#45A16C", // Green
    icon: "✅",
    pillBg: "#EAF7EE",
    pillColor: "#2F7A4C",
    pillLabel: "Collected",
  },

  expired: {
    bg: "#8E9892", // Gray
    icon: "⌛",
    pillBg: "#F3F4F6",
    pillColor: "#6B7280",
    pillLabel: "Expired",
  },

  cancelled: {
    bg: "#C0392B", // Red
    icon: "❌",
    pillBg: "#FDEDEC",
    pillColor: "#C0392B",
    pillLabel: "Cancelled",
  },
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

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

// Builds the eyebrow/heading text for the receipt header, branching on
// whether this is a single "Buy Now" redemption or a bulk cart order.
function getReceiptHeaderText(result: RedemptionResult) {
  const isBulk = !!result.items && result.items.length > 0;
  const count = isBulk ? result.items!.length : 1;

  if (isBulk) {
    const eyebrow = "REWARDS REDEEMED";
    switch (result.status) {
      case "collected":
        return { eyebrow, heading: `${count} rewards collected` };
      case "expired":
        return { eyebrow, heading: "These rewards expired" };
      case "cancelled":
        return { eyebrow, heading: "Order cancelled" };
      default:
        return { eyebrow, heading: `${count} rewards ready for pickup` };
    }
  }

  const eyebrow = "REWARD REDEEMED";
  switch (result.status) {
    case "collected":
      return { eyebrow, heading: "Reward collected" };
    case "expired":
      return { eyebrow, heading: "This reward expired" };
    case "cancelled":
      return { eyebrow, heading: "Redemption cancelled" };
    default:
      return { eyebrow, heading: "Ready for pickup" };
  }
}

// ---------------------------------------------------------------------------
// Receipt modal — single reward OR a bulk order with one shared QR
// ---------------------------------------------------------------------------

interface RedemptionReceiptModalProps {
  visible: boolean;
  result: RedemptionResult | null;
  onClose: () => void;
}

function RedemptionReceiptModal({
  visible,
  result,
  onClose,
}: RedemptionReceiptModalProps) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const qrRef = useRef<View>(null);

  const snapPoints = useMemo(() => ["80%"], []);

  useEffect(() => {
    if (visible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  const handleDismiss = useCallback(() => {
    onClose();
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.5}
      />
    ),
    [],
  );

  const handleCopy = async () => {
    if (!result) return;
    try {
      await Clipboard.setStringAsync(result.claimCode);
      Alert.alert("Copied", "Claim code copied to clipboard.");
    } catch {
      Alert.alert("Error", "Couldn't copy the claim code. Please try again.");
    }
  };

  const handleDownload = async () => {
    try {
      const node = qrRef.current;
      if (!node) return;

      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Please allow photo access so the QR code can be saved to your gallery.",
        );
        return;
      }

      const uri = await captureRef(node, { format: "png", quality: 1 });
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert("Saved", "QR code saved to your gallery.");
    } catch {
      Alert.alert("Error", "Couldn't save the QR code. Please try again.");
    }
  };

  if (!result) return null;

  const meta = RECEIPT_STATUS_META[result.status];
  const { eyebrow, heading } = getReceiptHeaderText(result);
  const isBulk = !!result.items && result.items.length > 0;

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      enablePanDownToClose
      onDismiss={handleDismiss}
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={styles.handleIndicator}
      backgroundStyle={styles.sheetBackground}
    >
      <BottomSheetScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.receiptHeader, { backgroundColor: meta.bg }]}>
          <View style={styles.decorCircle} />
          <View style={styles.headerIconBox}>
            <Text style={styles.headerIcon}>{meta.icon}</Text>
          </View>
          <Text style={styles.headerEyebrow}>{eyebrow}</Text>
          <Text style={styles.headerHeading}>{heading}</Text>
        </View>

        <View style={styles.body}>
          {isBulk ? (
            <>
              <View style={styles.orderSummaryRow}>
                <Text style={styles.orderSummaryLabel}>
                  {result.items!.length}{" "}
                  {result.items!.length === 1 ? "item" : "items"} in this order
                </Text>
                <View
                  style={[styles.statusPill, { backgroundColor: meta.pillBg }]}
                >
                  <Text
                    style={[styles.statusPillText, { color: meta.pillColor }]}
                  >
                    {meta.pillLabel}
                  </Text>
                </View>
              </View>

              {result.items!.map((line) => (
                <View key={line.id} style={styles.lineRow}>
                  <View style={styles.rewardIconBox}>
                    {line.image ? (
                      <Image source={{ uri: line.image }} style={styles.rewardIconImage} />
                    ) : (
                      <Text style={styles.rewardIcon}>{line.icon}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rewardTitle} numberOfLines={2}>
                      {line.title.replace(/\n/g, " ")}
                    </Text>
                    <Text style={styles.rewardSubtitle}>
                      {line.quantity} x {line.points.toLocaleString()} pts
                    </Text>
                  </View>
                  <Text style={styles.lineTotal}>
                    {(line.points * line.quantity).toLocaleString()}
                  </Text>
                </View>
              ))}
            </>
          ) : (
            <View style={styles.rewardRow}>
              <View style={styles.rewardIconBox}>
                {result.reward.image ? (
                  <Image source={{ uri: result.reward.image }} style={styles.rewardIconImage} />
                ) : (
                  <Text style={styles.rewardIcon}>{result.reward.icon}</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rewardTitle} numberOfLines={2}>
                  {result.reward.title.replace(/\n/g, " ")}
                </Text>
                <Text style={styles.rewardSubtitle}>
                  Redeemed with {result.reward.points.toLocaleString()} Eco
                  Points
                </Text>
              </View>
              <View
                style={[styles.statusPill, { backgroundColor: meta.pillBg }]}
              >
                <Text
                  style={[styles.statusPillText, { color: meta.pillColor }]}
                >
                  {meta.pillLabel}
                </Text>
              </View>
            </View>
          )}

          {/* One shared QR/claim code, whether single-item or bulk */}
          <View style={styles.qrCard}>
            <View ref={qrRef} collapsable={false} style={styles.qrBox}>
              <QRCode value={result.qrValue} size={moderateScale(150)} />
            </View>

            <Text style={styles.claimCodeLabel}>CLAIM CODE</Text>
            <Text style={styles.claimCode}>{result.claimCode}</Text>
            <Text style={styles.qrHint}>
              {isBulk
                ? "Show this QR code—or provide the claim code—to claim every item in this order."
                : "Show this QR code—or provide the claim code—to the redemption counter to claim your reward."}
            </Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.copyBtn}
              onPress={handleCopy}
              accessibilityRole="button"
              accessibilityLabel="Copy claim code"
            >
              <Text style={styles.copyBtnText}>Copy code</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.downloadBtn}
              onPress={handleDownload}
              accessibilityRole="button"
              accessibilityLabel="Download QR code"
            >
              <Text style={styles.downloadBtnText}>Download QR</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.receiptBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Redemption ID</Text>
              <Text style={styles.summaryValue} selectable>
                {result.id}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Redeemed</Text>
              <Text style={styles.summaryValue}>
                {formatTimestamp(result.redeemedAt)}
              </Text>
            </View>

            {result.expiresAt && (
              <>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Pickup by</Text>
                  <Text style={styles.summaryValue}>
                    {formatTimestamp(result.expiresAt)}
                  </Text>
                </View>
              </>
            )}

            {result.pickupLocation && (
              <>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Pickup location</Text>
                  <View style={styles.summaryValueContainer}>
                    <Text
                      style={styles.summaryValue}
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

          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => sheetRef.current?.dismiss()}
            accessibilityRole="button"
            accessibilityLabel="Close receipt"
          >
            <Text style={styles.doneText}>Done</Text>
          </TouchableOpacity>
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

// ---------------------------------------------------------------------------
// Wallet history list — bulk orders collapse into ONE row
// ---------------------------------------------------------------------------

export interface WalletHistoryProps {
  history: RedemptionResult[];
}

export default function WalletHistory({ history }: WalletHistoryProps) {
  const [selected, setSelected] = useState<RedemptionResult | null>(null);

  const handleOpen = useCallback((item: RedemptionResult) => {
    setSelected(item);
  }, []);

  const handleClose = useCallback(() => {
    setSelected(null);
  }, []);

  return (
    <>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>RECENT ACTIVITY</Text>
        <Text style={styles.headerSubtitle}>Latest Transactions</Text>
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🧾</Text>
            <Text style={styles.emptyText}>No redemptions yet.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const meta = LIST_STATUS_META[item.status];

          const bulkItems = item.items ?? [];
          const isBulk = bulkItems.length > 0;

          const displayIcon = isBulk ? bulkItems[0].icon : item.reward.icon;
          const displayImage = isBulk ? bulkItems[0].image : item.reward.image;

          const title = isBulk
            ? `${bulkItems.length} Rewards Redeemed`
            : item.reward.title.replace(/\n/g, " ");

          const subtitle = isBulk
            ? bulkItems.map((i) => i.title.replace(/\n/g, " ")).join(", ")
            : "Redeemed Reward";

          return (
            <TouchableOpacity
              style={styles.row}
              activeOpacity={0.7}
              onPress={() => handleOpen(item)}
              accessibilityRole="button"
              accessibilityLabel={`View receipt for ${title}`}
            >
              <View style={styles.iconContainer}>
                {displayImage ? (
                  <Image source={{ uri: displayImage }} style={styles.iconImage} />
                ) : (
                  <Text style={styles.icon}>{displayIcon}</Text>
                )}
              </View>

              <View style={styles.info}>
                <Text style={styles.title} numberOfLines={2}>
                  {title}
                </Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {subtitle}
                </Text>
                <Text style={styles.date}>{formatDate(item.redeemedAt)}</Text>
              </View>

              <View style={styles.rightCol}>
                <Text style={styles.points}>
                  -{item.reward.points.toLocaleString()} pts
                </Text>
                <Text style={[styles.status, { color: meta.color }]}>
                  {meta.label}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <RedemptionReceiptModal
        visible={!!selected}
        result={selected}
        onClose={handleClose}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  header: {
    marginTop: verticalScale(24),
    marginBottom: verticalScale(16),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: moderateScale(15),
    fontFamily: "Inter_700Bold",
    color: "#8E9892",
  },

  headerSubtitle: {
    fontSize: moderateScale(13),
    fontFamily: "Inter_600SemiBold",
    color: "#45A16C",
  },

  emptyBox: {
    alignItems: "center",
    paddingVertical: verticalScale(40),
  },

  emptyIcon: {
    fontSize: moderateScale(32),
    marginBottom: verticalScale(8),
  },

  emptyText: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_600SemiBold",
    color: "#8E9892",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: moderateScale(18),
    padding: moderateScale(14),
    marginBottom: verticalScale(14),
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },

  iconContainer: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(14),
    backgroundColor: "#F5F5F3",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",        // NEW
  },

    iconImage: {                 // NEW
    width: "100%",
    height: "100%",
  },

  icon: {
    fontSize: moderateScale(24),
  },

  info: {
    flex: 1,
    marginLeft: scale(12),
    marginRight: scale(8),
  },

  title: {
    fontSize: moderateScale(14.5),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
    marginBottom: verticalScale(2),
  },

  subtitle: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_400Regular",
    color: "#8E9892",
    marginBottom: verticalScale(2),
  },

  date: {
    fontSize: moderateScale(11.5),
    fontFamily: "Inter_400Regular",
    color: "#B0B6B2",
  },

  rightCol: {
    alignItems: "flex-end",
  },

  points: {
    fontSize: moderateScale(14),
    fontFamily: "Inter_700Bold",
    color: "#D9534F",
    marginBottom: verticalScale(4),
  },

  status: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_700Bold",
  },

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
      android: { elevation: 10 },
    }),
  },

  handleIndicator: {
    backgroundColor: "#E2E4E1",
    width: scale(40),
    height: verticalScale(4),
  },

  scrollContent: {
    paddingBottom: verticalScale(32),
    flexGrow: 1,
  },

  receiptHeader: {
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

  headerIconBox: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.8)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(14),
  },

  headerIcon: {
    fontSize: moderateScale(22),
    color: "#FFF",
    fontFamily: "Inter_700Bold",
  },

  headerEyebrow: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_700Bold",
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 0.5,
    marginBottom: verticalScale(6),
  },

  headerHeading: {
    fontSize: moderateScale(20),
    fontFamily: "Inter_700Bold",
    color: "#FFF",
    textAlign: "center",
  },

  body: {
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(16),
  },

  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(20),
  },

  orderSummaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(12),
  },

  orderSummaryLabel: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_700Bold",
    color: "#8E9892",
  },

  lineRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F3",
    borderRadius: moderateScale(16),
    padding: moderateScale(14),
    marginBottom: verticalScale(12),
  },

  lineTotal: {
    fontSize: moderateScale(14),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
    marginLeft: scale(8),
  },

  rewardIconBox: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: moderateScale(14),
    backgroundColor: "#F5F5F3",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
      overflow: "hidden",   
  },

    rewardIconImage: {            // NEW
    width: "100%",
    height: "100%",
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

  rewardSubtitle: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_400Regular",
    color: "#8E9892",
  },

  statusPill: {
    borderRadius: moderateScale(20),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    marginLeft: scale(8),
  },

  statusPillText: {
    fontSize: moderateScale(11),
    fontFamily: "Inter_700Bold",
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

  actionRow: {
    flexDirection: "row",
    marginBottom: verticalScale(16),
  },

  copyBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F3",
    height: verticalScale(46),
    borderRadius: moderateScale(12),
    marginRight: scale(8),
  },

  copyBtnText: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
  },

  downloadBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#6EA4D7",
    height: verticalScale(46),
    borderRadius: moderateScale(12),
    marginLeft: scale(8),
  },

  downloadBtnText: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_700Bold",
    color: "#FFF",
  },

  receiptBox: {
    width: "100%",
    borderRadius: moderateScale(14),
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F0F1EF",
    marginBottom: verticalScale(16),
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(14),
    backgroundColor: "#FFF",
  },

  summaryLabel: {
    width: scale(110),
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_400Regular",
    color: "#8E9892",
  },

  summaryValue: {
    flex: 1,
    fontSize: moderateScale(14),
    fontFamily: "Inter_700Bold",
    color: "#1D1D1D",
    textAlign: "right",
    flexShrink: 1,
  },

  summaryValueContainer: {
    flex: 1,
    alignItems: "flex-end",
    marginLeft: scale(12),
  },

  divider: {
    height: 1,
    backgroundColor: "#F0F1EF",
    width: "100%",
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
