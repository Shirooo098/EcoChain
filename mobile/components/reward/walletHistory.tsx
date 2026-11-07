import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type ViewInstance,
  type ViewStyle,
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import QRCode from "react-native-qrcode-svg";
import * as Clipboard from "expo-clipboard";
import { captureRef } from "react-native-view-shot";
import * as MediaLibrary from "expo-media-library/legacy";
import type { RedemptionResult, RedemptionStatus } from "../../types/rewards";

const NAVY = "#2F5D8A";
const INK = "#1A2230";
const MUTED = "#6B7A90";
const BORDER = "#DDE4EE";

type FilterKey =
  | "all"
  | "pending_pickup"
  | "collected"
  | "expired"
  | "cancelled";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All activity" },
  { key: "pending_pickup", label: "Pending" },
  { key: "collected", label: "Completed" },
  { key: "expired", label: "Expired" },
  { key: "cancelled", label: "Cancelled" },
];

const STATUS: Record<
  RedemptionStatus,
  {
    label: string;
    color: string;
    bg: string;
    icon: keyof typeof Ionicons.glyphMap;
  }
> = {
  pending_pickup: {
    label: "Pending pickup",
    color: NAVY,
    bg: "#E6EFF9",
    icon: "time-outline",
  },
  collected: {
    label: "Completed",
    color: "#287954",
    bg: "#E7F5ED",
    icon: "checkmark-circle-outline",
  },
  expired: {
    label: "Expired",
    color: "#667085",
    bg: "#EEF0F3",
    icon: "hourglass-outline",
  },
  cancelled: {
    label: "Cancelled",
    color: "#B45353",
    bg: "#FBEAEA",
    icon: "close-circle-outline",
  },
};

const formatDate = (iso: string) => {
  const d = new Date(iso);

  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

const formatTimestamp = (iso: string) => {
  const d = new Date(iso);

  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
};

export function Receipt({
  visible,
  result,
  onClose,
}: {
  visible: boolean;
  result: RedemptionResult | null;
  onClose: () => void;
}) {
  const sheet = useRef<BottomSheetModal>(null);
  const qrRef = useRef<ViewInstance>(null);
  const snapPoints = useMemo(() => ["85%"], []);
  const [now, setNow] = useState(() => Date.now());
  const isPending = result?.status === "pending_pickup";
  const DAY_MS = 24 * 60 * 60 * 1000;

  const redeemedAtMs = result?.redeemedAt
    ? new Date(result.redeemedAt).getTime()
    : NaN;

  const expiresAtMs = result?.expiresAt
    ? new Date(result.expiresAt).getTime()
    : NaN;

  // Always enforce a maximum deadline of 24 hours after redemption.
  const deadline = Number.isFinite(redeemedAtMs)
    ? Math.min(
        redeemedAtMs + DAY_MS,
        Number.isFinite(expiresAtMs) ? expiresAtMs : Infinity,
      )
    : expiresAtMs;

  const secondsLeft = Number.isFinite(deadline)
    ? Math.max(0, Math.ceil((deadline - now) / 1000))
    : null;

  const canShowCode = isPending && secondsLeft !== null && secondsLeft > 0;


  useEffect(() => {
    if (!visible || !isPending) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);

    return () => clearInterval(interval);
  }, [visible, isPending, result?.id]);

  const countdownText = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [hours, minutes, secs]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
  };

  useEffect(() => {
    if (visible && result) sheet.current?.present();
    else sheet.current?.dismiss();
  }, [visible, result?.id]);

  const backdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.45}
      />
    ),
    [],
  );

  const copyCode = async () => {
    if (!result) return;

    try {
      await Clipboard.setStringAsync(result.claimCode);
      Alert.alert("Copied", "Claim code copied.");
    } catch {
      Alert.alert("Error", "Unable to copy claim code.");
    }
  };

  const saveQR = async () => {
    try {
      if (!qrRef.current) return;
      const permission = await MediaLibrary.requestPermissionsAsync();

      if (permission.status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Allow photo access to save your QR code.",
        );

        return;
      }

      const uri = await captureRef(qrRef.current, {
        format: "png",
        quality: 1,
      });

      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert("Saved", "QR code saved to your gallery.");
    } catch {
      Alert.alert("Error", "Unable to save the QR code.");
    }
  };

  if (!result) return null;

  const hasExpired =
    result.status === "pending_pickup" &&
    secondsLeft !== null &&
    secondsLeft <= 0;

  const displayStatus = hasExpired ? "expired" : result.status;

  const meta = STATUS[displayStatus];
  const lines = result.items ?? [];
  const bulk = lines.length > 0;

  return (
    <BottomSheetModal
      ref={sheet}
      index={0}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      enablePanDownToClose
      onDismiss={onClose}
      backdropComponent={backdrop}
      backgroundStyle={s.sheet}
      handleIndicatorStyle={s.handle}
    >
      <BottomSheetScrollView
        contentContainerStyle={s.receiptContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.receiptTop}>
          <View
            style={[
              s.receiptStatusIcon,
              isPending && s.receiptTimerBox,
              { backgroundColor: meta.bg },
            ]}
          >
            {isPending && secondsLeft !== null ? (
              <>
                <Ionicons
                  name="timer-outline"
                  size={moderateScale(22)}
                  color={meta.color}
                />
                <Text
                  style={s.iconCountdown}
                  adjustsFontSizeToFit
                  numberOfLines={1}
                >
                  {countdownText(secondsLeft)}
                </Text>
              </>
            ) : (
              <Ionicons
                name={meta.icon}
                size={moderateScale(26)}
                color={meta.color}
              />
            )}
          </View>
          <Text style={s.receiptHeading}>
            {displayStatus === "collected"
              ? "Reward collected"
              : displayStatus === "pending_pickup"
                ? "Ready for claim"
                : displayStatus === "expired"
                  ? "Redemption expired"
                  : "Redemption cancelled"}
          </Text>
          <Text style={s.receiptSubheading}>
            {bulk
              ? `${lines.length} rewards in this redemption`
              : "Your reward redemption receipt"}
          </Text>
          <View style={[s.pill, { backgroundColor: meta.bg }]}>
            <Text style={[s.pillText, { color: meta.color }]}>
              {meta.label}
            </Text>
          </View>
        </View>
        <View style={s.receiptItems}>
          {(bulk ? lines : [result.reward]).map((line, i) => (
            <View key={bulk ? lines[i].id : result.id} style={s.receiptItem}>
              <View style={s.receiptImageWrap}>
                {line.image ? (
                  <Image
                    source={{ uri: line.image }}
                    style={s.image}
                    resizeMode="contain"
                  />
                ) : (
                  <Text style={s.emoji}>{line.icon}</Text>
                )}
              </View>
              <View style={s.flex}>
                <Text style={s.itemName} numberOfLines={2}>
                  {line.title.replace(/\n/g, " ")}
                </Text>
                <Text style={s.itemDetail}>
                  {bulk
                    ? `${lines[i].quantity} × ${line.points.toLocaleString()} pts`
                    : `${line.points.toLocaleString()} pts`}
                </Text>
              </View>
              {bulk && (
                <Text style={s.itemTotal}>
                  {(lines[i].quantity * line.points).toLocaleString()}
                </Text>
              )}
            </View>
          ))}
        </View>
        {displayStatus !== "pending_pickup" && (
          <View style={[s.statusMessage, { backgroundColor: meta.bg }]}>
            <Ionicons
              name={meta.icon}
              size={moderateScale(22)}
              color={meta.color}
            />
            <View style={s.flex}>
              <Text style={[s.statusMessageTitle, { color: meta.color }]}>
                {result.status === "collected"
                  ? "Reward collected"
                  : result.status === "cancelled"
                    ? "Redemption cancelled"
                    : "Redemption expired"}
              </Text>
              <Text style={s.statusMessageBody}>
                {result.status === "collected"
                  ? "Your reward has been collected. The pickup code is no longer active."
                  : result.status === "cancelled"
                    ? "Your redemption was cancelled. The pickup code is no longer valid. Check your Eco-Points balance for your refund."
                    : "The pickup deadline has passed. The pickup code is no longer valid."}
              </Text>
            </View>
          </View>
        )}
        {canShowCode && (
          <>
            <View style={s.qrPanel}>
              <Text style={s.sectionEyebrow}>PICKUP QR CODE</Text>
              <View ref={qrRef} collapsable={false} style={s.qrFrame}>
                <QRCode value={result.qrValue} size={moderateScale(164)} />
              </View>
              <Text style={s.codeLabel}>CLAIM CODE</Text>
              <Text style={s.claimCode} selectable>
                {result.claimCode}
              </Text>
              <Text style={s.qrHint}>
                Present this QR code or claim code at the redemption counter.
              </Text>
            </View>
            <View style={s.actions}>
              <TouchableOpacity
                style={s.secondaryButton}
                onPress={() => void copyCode()}
              >
                <Ionicons
                  name="copy-outline"
                  size={moderateScale(16)}
                  color={NAVY}
                />
                <Text style={s.secondaryButtonText}>Copy code</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={s.primaryButton}
                onPress={() => void saveQR()}
              >
                <Ionicons
                  name="download-outline"
                  size={moderateScale(16)}
                  color="#FFFFFF"
                />
                <Text style={s.primaryButtonText}>Save QR</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
        <View style={s.detailsCard}>
          <Detail label="Redemption ID" value={result.id} horizontalScroll />
          <Detail
            label="Redeemed on"
            value={formatTimestamp(result.redeemedAt)}
          />
          {isPending && result.expiresAt && (
            <Detail
              label="Claim before"
              value={formatTimestamp(result.expiresAt)}
            />
          )}
          {isPending && result.pickupLocation && (
            <Detail label="Pickup location" value={result.pickupLocation} />
          )}
          <Detail
            label="Total points"
            value={`${(lines.length
              ? lines.reduce(
                  (sum, item) => sum + item.quantity * item.points,
                  0,
                )
              : result.reward.points
            ).toLocaleString()} pts`}
          />
          <Detail label="Status" value={meta.label} />
        </View>
        <TouchableOpacity
          style={s.doneButton}
          onPress={() => sheet.current?.dismiss()}
        >
          <Text style={s.primaryButtonText}>Done</Text>
        </TouchableOpacity>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

function Detail({
  label,
  value,
  horizontalScroll = false,
}: {
  label: string;
  value: string;
  horizontalScroll?: boolean;
}) {
  return (
    <View style={s.detailRow}>
      <Text style={s.detailLabel}>{label}</Text>
      {horizontalScroll ? (
        <View style={s.scrollableDetailWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            nestedScrollEnabled
          >
            <Text style={s.detailValueSingleLine} selectable numberOfLines={1}>
              {value}
            </Text>
          </ScrollView>
        </View>
      ) : (
        <Text style={s.detailValue} selectable>
          {value}
        </Text>
      )}
    </View>
  );
}

export interface WalletHistoryProps {
  history: RedemptionResult[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  ListHeaderComponent?: React.ReactElement | null;
  refreshing?: boolean;
  onRefresh?: () => void;
  listContentContainerStyle?: StyleProp<ViewStyle>;
}

export default function WalletHistory({
  history,
  loading = false,
  error = null,
  onRetry,
  ListHeaderComponent,
  refreshing = false,
  onRefresh,
  listContentContainerStyle,
}: WalletHistoryProps) {
  const [selected, setSelected] = useState<RedemptionResult | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<ViewInstance>(null);
  const [anchor, setAnchor] = useState({ top: 0, right: 0 });

  const filtered = useMemo(
    () =>
      activeFilter === "all"
        ? history
        : history.filter((r) => r.status === activeFilter),
    [history, activeFilter],
  );

  const currentFilter =
    FILTERS.find((f) => f.key === activeFilter)?.label ?? "All activity";

  const openFilter = () =>
    filterRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({
        top: y + height + 6,
        right: Math.max(8, Dimensions.get("window").width - x - width),
      });
      setFilterOpen(true);
    });

  const header = (
    <>
      {ListHeaderComponent ? (
        <View style={s.externalHeader}>{ListHeaderComponent}</View>
      ) : null}
      {error && history.length > 0 && (
        <View style={s.errorBanner}>
          <Text style={s.errorText}>{error}</Text>
          {onRetry && (
            <TouchableOpacity onPress={onRetry}>
              <Text style={s.retryLink}>Retry</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      <View style={s.header}>
        <View>
          <Text style={s.heading}>Redemption History</Text>
          <Text style={s.headingSub}>Your redemption activity</Text>
        </View>
        <TouchableOpacity
          ref={filterRef}
          style={s.filterButton}
          onPress={openFilter}
          accessibilityRole="button"
          accessibilityLabel={`Filter ${currentFilter}`}
        >
          <Ionicons
            name="options-outline"
            size={moderateScale(15)}
            color={NAVY}
          />
          <Text style={s.filterText}>{currentFilter}</Text>
          <Ionicons name="chevron-down" size={moderateScale(13)} color={NAVY} />
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <>
      <Modal
        visible={filterOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterOpen(false)}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setFilterOpen(false)}
        >
          <View style={[s.dropdown, anchor]}>
            {FILTERS.map((f) => (
              <TouchableOpacity
                key={f.key}
                style={s.dropdownRow}
                onPress={() => {
                  setActiveFilter(f.key);
                  setFilterOpen(false);
                }}
              >
                <Text
                  style={[
                    s.dropdownText,
                    activeFilter === f.key && s.dropdownActive,
                  ]}
                >
                  {f.label}
                </Text>
                {activeFilter === f.key && (
                  <Ionicons
                    name="checkmark"
                    size={moderateScale(16)}
                    color={NAVY}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
      <FlatList
        data={filtered}
        keyExtractor={(r) => r.id}
        ListHeaderComponent={header}
        refreshing={refreshing}
        onRefresh={onRefresh}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.list, listContentContainerStyle]}
        ListEmptyComponent={
          <View style={s.empty}>
            {loading ? (
              <ActivityIndicator color={NAVY} size="large" />
            ) : (
              <Ionicons
                name={error ? "alert-circle-outline" : "receipt-outline"}
                size={moderateScale(36)}
                color={NAVY}
              />
            )}
            <Text style={s.emptyTitle}>
              {loading
                ? "Loading history..."
                : error
                  ? "Unable to load history"
                  : "No redemptions yet"}
            </Text>
            <Text style={s.emptyMessage}>
              {error ||
                (activeFilter === "all"
                  ? "Your redeemed rewards will appear here."
                  : `No ${currentFilter.toLowerCase()} redemptions found.`)}
            </Text>
            {error && onRetry && (
              <TouchableOpacity style={s.retryButton} onPress={onRetry}>
                <Text style={s.primaryButtonText}>Try again</Text>
              </TouchableOpacity>
            )}
          </View>
        }
        renderItem={({ item }) => {
          const lines = item.items ?? [];
          const bulk = lines.length > 0;
          const first = bulk ? lines[0] : item.reward;

          const title = bulk
            ? `${lines.length} rewards redeemed`
            : item.reward.title.replace(/\n/g, " ");

          const meta = STATUS[item.status];

          return (
            <TouchableOpacity
              style={s.card}
              activeOpacity={0.75}
              onPress={() => setSelected(item)}
              accessibilityRole="button"
              accessibilityLabel={`View receipt for ${title}`}
            >
              <View style={s.cardImageWrap}>
                {first.image ? (
                  <Image
                    source={{ uri: first.image }}
                    style={s.image}
                    resizeMode="contain"
                  />
                ) : (
                  <Text style={s.emoji}>{first.icon}</Text>
                )}
              </View>
              <View style={s.cardMiddle}>
                <Text style={s.cardTitle} numberOfLines={1}>
                  {title}
                </Text>
                <Text style={s.cardDate} numberOfLines={1}>
                  {formatDate(item.redeemedAt)}
                </Text>
                <View style={[s.statusBadge, { backgroundColor: meta.bg }]}>
                  <Text style={[s.statusText, { color: meta.color }]}>
                    {meta.label}
                  </Text>
                </View>
              </View>
              <View style={s.cardRight}>
                <Text style={s.cardPoints} numberOfLines={1}>
                  -{item.reward.points.toLocaleString()} pts
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={moderateScale(18)}
                  color={NAVY}
                />
              </View>
            </TouchableOpacity>
          );
        }}
      />
      <Receipt
        visible={selected !== null}
        result={selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}

const s = StyleSheet.create({
  countdownContainer: {
    alignItems: "center",
    marginTop: verticalScale(14),
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(20),
    backgroundColor: "#F0F5FB",
    borderRadius: scale(12),
  },
  countdownLabel: {
    fontSize: moderateScale(10),
    fontWeight: "700",
    color: MUTED,
    letterSpacing: 0.7,
  },
  countdownTime: {
    fontSize: moderateScale(27),
    fontWeight: "800",
    color: NAVY,
    marginTop: verticalScale(5),
    fontVariant: ["tabular-nums"],
  },
  countdownHint: {
    fontSize: moderateScale(10),
    color: MUTED,
    marginTop: verticalScale(5),
    textAlign: "center",
  },
  statusMessage: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: scale(12),
    borderRadius: scale(12),
    padding: scale(15),
    marginBottom: verticalScale(16),
  },
  statusMessageTitle: { fontSize: moderateScale(13), fontWeight: "700" },
  statusMessageBody: {
    fontSize: moderateScale(11),
    lineHeight: moderateScale(17),
    color: MUTED,
    marginTop: verticalScale(5),
  },
  flex: { flex: 1 },
  list: { paddingHorizontal: scale(16), paddingBottom: verticalScale(30) },
  externalHeader: { marginHorizontal: -scale(16) },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: verticalScale(18),
    marginBottom: verticalScale(14),
  },
  heading: { color: INK, fontSize: moderateScale(17), fontWeight: "700" },
  headingSub: {
    color: MUTED,
    fontSize: moderateScale(11),
    marginTop: verticalScale(3),
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(5),
    backgroundColor: "#FFFFFF",
    borderColor: BORDER,
    borderWidth: 1,
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(9),
    borderRadius: scale(10),
  },
  filterText: { fontSize: moderateScale(11), fontWeight: "600", color: NAVY },
  dropdown: {
    position: "absolute",
    minWidth: scale(160),
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    paddingVertical: verticalScale(5),
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },
  dropdownRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(14),
    gap: scale(10),
  },
  dropdownText: { color: MUTED, fontSize: moderateScale(12) },
  dropdownActive: { color: NAVY, fontWeight: "700" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: BORDER,
    borderWidth: 1,
    borderRadius: scale(14),
    padding: scale(11),
    marginBottom: verticalScale(10),
  },
  cardImageWrap: {
    width: scale(54),
    height: scale(54),
    borderRadius: scale(10),
    backgroundColor: "#F4F6F9",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  image: { width: "100%", height: "100%" },
  emoji: { fontSize: moderateScale(27) },
  cardMiddle: { flex: 1, minWidth: 0, marginLeft: scale(10) },
  cardTitle: { color: INK, fontSize: moderateScale(12), fontWeight: "700" },
  cardDate: {
    color: MUTED,
    fontSize: moderateScale(10),
    marginTop: verticalScale(4),
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: scale(7),
    paddingVertical: verticalScale(3),
    borderRadius: scale(6),
    marginTop: verticalScale(6),
  },
  statusText: { fontSize: moderateScale(9), fontWeight: "600" },
  cardRight: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    alignSelf: "stretch",
    paddingVertical: verticalScale(5),
    marginLeft: scale(6),
  },
  cardPoints: { fontSize: moderateScale(12), fontWeight: "700", color: NAVY },
  empty: {
    backgroundColor: "#FFFFFF",
    borderColor: BORDER,
    borderWidth: 1,
    borderRadius: scale(14),
    padding: scale(25),
    alignItems: "center",
    marginTop: verticalScale(10),
  },
  emptyTitle: {
    color: INK,
    fontWeight: "700",
    fontSize: moderateScale(14),
    marginTop: verticalScale(12),
  },
  emptyMessage: {
    color: MUTED,
    fontSize: moderateScale(12),
    textAlign: "center",
    marginTop: verticalScale(6),
    lineHeight: moderateScale(19),
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(10),
    backgroundColor: "#FFFFFF",
    borderRadius: scale(10),
    padding: scale(12),
    marginTop: verticalScale(10),
  },
  errorText: { flex: 1, color: "#B45353", fontSize: moderateScale(11) },
  retryLink: { color: NAVY, fontWeight: "700" },
  retryButton: {
    backgroundColor: NAVY,
    borderRadius: scale(10),
    paddingHorizontal: scale(18),
    paddingVertical: verticalScale(11),
    marginTop: verticalScale(15),
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
  },
  handle: { backgroundColor: BORDER, width: scale(42) },
  receiptContent: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(40),
  },
  receiptTop: {
    alignItems: "center",
    paddingTop: verticalScale(18),
    paddingBottom: verticalScale(18),
  },
  receiptTimerBox: {
    width: scale(116),
    height: verticalScale(76),
    paddingHorizontal: scale(8),
    gap: verticalScale(3),
  },
  iconCountdown: {
    color: NAVY,
    fontSize: moderateScale(18),
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  receiptStatusIcon: {
    width: scale(52),
    height: scale(52),
    borderRadius: scale(14),
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(10),
  },
  receiptHeading: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: INK,
    textAlign: "center",
  },
  receiptSubheading: {
    fontSize: moderateScale(11),
    color: MUTED,
    marginTop: verticalScale(5),
    textAlign: "center",
  },
  pill: {
    borderRadius: scale(20),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(5),
    marginTop: verticalScale(10),
  },
  pillText: { fontSize: moderateScale(10), fontWeight: "700" },
  receiptItems: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: scale(12),
    paddingHorizontal: scale(12),
    marginBottom: verticalScale(14),
  },
  receiptItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(10),
    gap: scale(10),
  },
  receiptImageWrap: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(9),
    backgroundColor: "#F4F6F9",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  itemName: { color: INK, fontWeight: "700", fontSize: moderateScale(12) },
  itemDetail: {
    color: MUTED,
    fontSize: moderateScale(11),
    marginTop: verticalScale(4),
  },
  itemTotal: { color: NAVY, fontWeight: "700", fontSize: moderateScale(12) },
  qrPanel: {
    backgroundColor: "#F5F8FC",
    borderRadius: scale(14),
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
    padding: scale(18),
  },
  sectionEyebrow: {
    color: MUTED,
    fontSize: moderateScale(10),
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: verticalScale(12),
  },
  qrFrame: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    padding: scale(13),
  },
  codeLabel: {
    color: MUTED,
    fontSize: moderateScale(10),
    fontWeight: "700",
    letterSpacing: 0.6,
    marginTop: verticalScale(14),
  },
  claimCode: {
    color: INK,
    fontWeight: "700",
    fontSize: moderateScale(20),
    letterSpacing: 1.2,
    textAlign: "center",
    marginTop: verticalScale(5),
  },
  qrHint: {
    color: MUTED,
    fontSize: moderateScale(11),
    textAlign: "center",
    lineHeight: moderateScale(17),
    marginTop: verticalScale(10),
  },
  actions: {
    flexDirection: "row",
    gap: scale(10),
    marginTop: verticalScale(14),
    marginBottom: verticalScale(14),
  },
  secondaryButton: {
    flex: 1,
    flexDirection: "row",
    gap: scale(6),
    alignItems: "center",
    justifyContent: "center",
    height: verticalScale(44),
    borderRadius: scale(11),
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: "#FFFFFF",
  },
  secondaryButtonText: {
    color: NAVY,
    fontWeight: "700",
    fontSize: moderateScale(12),
  },
  primaryButton: {
    flex: 1,
    flexDirection: "row",
    gap: scale(6),
    alignItems: "center",
    justifyContent: "center",
    height: verticalScale(44),
    borderRadius: scale(11),
    backgroundColor: NAVY,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: moderateScale(12),
  },
  detailsCard: {
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: scale(12),
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: verticalScale(12),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: BORDER,
    gap: scale(10),
  },
  detailLabel: { width: scale(105), fontSize: moderateScale(11), color: MUTED },
  scrollableDetailWrap: {
    flex: 1,
    minWidth: 0,
    alignItems: "flex-end",
  },
  detailValueSingleLine: {
    color: INK,
    fontWeight: "600",
    fontSize: moderateScale(11),
    paddingBottom: verticalScale(3),
  },
  detailValue: {
    flex: 1,
    textAlign: "right",
    color: INK,
    fontWeight: "600",
    fontSize: moderateScale(11),
  },
  doneButton: {
    marginTop: verticalScale(16),
    backgroundColor: NAVY,
    height: verticalScale(46),
    borderRadius: scale(11),
    alignItems: "center",
    justifyContent: "center",
  },
});
