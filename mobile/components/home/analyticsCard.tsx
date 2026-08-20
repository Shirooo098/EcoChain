import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  Pressable,
  Dimensions, 
} from "react-native";


import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Svg, { Circle } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { SafeAreaView } from "react-native-safe-area-context";

// ---------------------------------------------------------------------------
// Palette — mirrors the naming convention used in reward/rewardStyles.ts so
// the analytics card visually matches the rest of the app's blue theme.
// ---------------------------------------------------------------------------
const ACCENT = "#2F6FAE";
const ACCENT_SOFT_BG = "#EAF2FC";
const SUCCESS = "#2F7A4C";
const SUCCESS_BG = "#EAF7EE";
const INK = "#1D1D1D";
const MUTED = "#8E9892";

// Darkest → lightest blue, one segment per material — both on the main card's
// ring and the modal's progress bars, so the two visually match up.
const BAR_SHADES = [
  "#1D4E89",
  "#2F6FAE",
  "#4A8FD1",
  "#6EA4D7",
  "#8FBCE3",
  "#B0D3EE",
  "#D0E8F7",
];

// TODO: Replace with real per-material stats from Firebase. Values below are
// consistent with the "42 deposits / 30.6kg / 7 materials" summary.
const DATA = [
  { label: "PET Bottles", value: 22, count: 9, kg: 8.4, points: 180 },
  { label: "HDPE Bottles", value: 18, count: 8, kg: 6.9, points: 148 },
  { label: "Tin Cans", value: 15, count: 6, kg: 3.6, points: 96 },
  { label: "Cardboards", value: 14, count: 6, kg: 7.2, points: 92 },
  { label: "Aluminum Cans", value: 12, count: 5, kg: 2.4, points: 78 },
  { label: "Paper Cups", value: 10, count: 4, kg: 1.2, points: 44 },
  { label: "Plastic Cups", value: 9, count: 4, kg: 0.9, points: 38 },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");



export default function Analytics() {
  const scrollRef = useRef<ScrollView>(null);
  const duplicatedData = [...DATA, ...DATA];

  const [monthModalVisible, setMonthModalVisible] = useState(false);

  // TODO: Set the current month from Firebase or device date.
  const [selectedMonth, setSelectedMonth] = useState("August");

  const buttonRef = useRef<View>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ x: 0, y: 0 });

  const size = moderateScale(200);
  const strokeWidth = moderateScale(16);

  const totalDeposits = useMemo(() => DATA.reduce((sum, d) => sum + d.count, 0), []);
  const totalKg = useMemo(() => DATA.reduce((sum, d) => sum + d.kg, 0), []);
  // TODO: Replace with real month-over-month comparison from Firebase.
  const vsLastMonthPercent = 24;

  // Multi-segment ring — one arc per material, sized by its share of 100%,
  // colored darkest → lightest to match the modal's progress bars below.
  const renderMaterialsRing = (chartSize: number, chartStroke: number) => {
    const radius = (chartSize - chartStroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const gap = 10; // was 6 — wider gap makes segment boundaries actually readable

    let offset = 0;

    return (
      <Svg width={chartSize} height={chartSize}>
        {DATA.map((item, index) => {
          const fullLength = (item.value / 100) * circumference;
          const visibleLength = Math.max(fullLength - gap, 0);

          const circle = (
            <Circle
              key={item.label}
              cx={chartSize / 2}
              cy={chartSize / 2}
              r={radius}
              fill="none"
              stroke={BAR_SHADES[index % BAR_SHADES.length]}
              strokeWidth={chartStroke}
              strokeLinecap="butt"
              strokeDasharray={`${visibleLength} ${circumference}`}
              strokeDashoffset={-offset}
              rotation="-90"
              origin={`${chartSize / 2}, ${chartSize / 2}`}
            />
          );

          offset += fullLength;
          return circle;
        })}
      </Svg>
    );
  };

  // ---- Auto-scrolling legend carousel (unchanged mechanics) ----
  const scrollX = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      scrollX.current += 1;

      scrollRef.current?.scrollTo({ x: scrollX.current, animated: false });

      if (scrollX.current >= scale(700)) {
        scrollX.current = 0;
        scrollRef.current?.scrollTo({ x: 0, animated: false });
      }
    }, 25);

    return () => clearInterval(interval);
  }, []);

  // ---- Breakdown bottom sheet ----
  // Presenting/dismissing is driven directly through the ref (no
  // visible-state indirection) so the very first tap always works.
  const sheetRef = useRef<BottomSheetModal>(null);

  const handleSeeAllPress = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const handleSheetDismiss = useCallback(() => {
    // no-op — nothing else needs to react to the sheet closing right now
  }, []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.45} />
    ),
    [],
  );

  return (
    <>
      <View style={styles.container}>
        {/* Header row — title/subtitle left, month pill right */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Analytics</Text>
            <Text style={styles.subtitle}>
              {totalKg.toFixed(1)}kg recycled this month
            </Text>
          </View>

          <Pressable
            ref={buttonRef}
            style={styles.monthPill}
            onPress={() => {
              buttonRef.current?.measureInWindow((x, y, width, height) => {
                const popoverWidth = scale(220);
                // Anchor to the button's right edge, then clamp within screen bounds.
                let left = x + width - popoverWidth;
                left = Math.max(scale(12), Math.min(left, SCREEN_WIDTH - popoverWidth - scale(12)));

                setDropdownPosition({ x: left, y: y + height + verticalScale(8) });
                setMonthModalVisible(true);
              });
            }}
          >
            <Text style={styles.monthPillText}>{selectedMonth}</Text>
            <Ionicons name="chevron-down" size={moderateScale(14)} color={MUTED} />
          </Pressable>
        </View>

        {/* Chart */}
        <View style={styles.chartContainer}>
          {renderMaterialsRing(size, strokeWidth)}

          <View style={styles.center}>
            <Text style={styles.count}>{totalDeposits}</Text>
            <Text style={styles.countLabel}>deposits</Text>

            <View style={styles.trendPill}>
              <Ionicons name="trending-up" size={moderateScale(12)} color={SUCCESS} />
              <Text style={styles.trendPillText}>
                {" "}
                +{vsLastMonthPercent}% vs {MONTHS[(MONTHS.indexOf(selectedMonth) + 11) % 12]}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.legendHeaderRow}>
          <Text style={styles.swipeHint}>Swipe to explore materials</Text>
          <Pressable onPress={handleSeeAllPress}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.legendScroll}
          decelerationRate="fast"
        >
          {duplicatedData.map((item, index) => (
            <View key={index} style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: BAR_SHADES[index % DATA.length % BAR_SHADES.length] },
                ]}
              />
              <Text style={styles.legendText}>
                {item.label} {item.value}%
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Breakdown Modal — bottom sheet, mirrors RedeemModal's chrome */}
      <BottomSheetModal
        ref={sheetRef}
        index={0}
        enableDynamicSizing
        maxDynamicContentSize={SCREEN_HEIGHT * 0.65}
        enablePanDownToClose
        onDismiss={handleSheetDismiss}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={styles.handleIndicator}
        backgroundStyle={styles.sheetBackground}
      >
        <BottomSheetScrollView
          contentContainerStyle={styles.sheetContent}
          showsVerticalScrollIndicator={false}
        >
          <SafeAreaView edges={["bottom"]}>
           <View style={styles.sheetHeader}>
              <View style={{ flex: 1, paddingRight: scale(12) }}>
                <Text style={styles.sheetEyebrow}>ANALYTICS</Text>
                <Text style={styles.sheetTitle} numberOfLines={1} ellipsizeMode="tail">
                  Analytics Breakdown
                </Text>
              </View>

              <Pressable
                style={styles.sheetCloseBtn}
                onPress={() => sheetRef.current?.dismiss()}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Ionicons name="close" size={moderateScale(22)} color={INK} />
              </Pressable>
            </View>

            <View style={styles.statRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{totalDeposits}</Text>
                <Text style={styles.statLabel}>deposits</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{totalKg.toFixed(1)}</Text>
                <Text style={styles.statLabel}>kg total</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{DATA.length}</Text>
                <Text style={styles.statLabel}>materials</Text>
              </View>
            </View>

            {DATA.map((item, index) => (
              <View key={item.label} style={styles.materialRow}>
                <View style={styles.materialTopRow}>
                  <View style={styles.materialNameRow}>
                    <View
                      style={[
                        styles.legendDot,
                        { backgroundColor: BAR_SHADES[index % BAR_SHADES.length] },
                      ]}
                    />
                    <Text style={styles.materialName}>{item.label}</Text>
                  </View>
                  <Text style={styles.materialPercent}>{item.value}%</Text>
                </View>

                <Text style={styles.materialSubtext}>
                  {item.count} · {item.kg.toFixed(1)}kg
                </Text>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${item.value}%`,
                        backgroundColor: BAR_SHADES[index % BAR_SHADES.length],
                      },
                    ]}
                  />
                </View>

                <Text style={styles.pointsEarned}>+{item.points} points earned</Text>
              </View>
            ))}
          </SafeAreaView>
        </BottomSheetScrollView>
      </BottomSheetModal>

      {/* Month Picker Modal — unchanged */}
      {/* Month Picker Modal */}
      {/* Month Picker Modal */}
      <Modal visible={monthModalVisible} transparent animationType="fade">
        <Pressable
          style={styles.monthModalOverlay}
          onPress={() => setMonthModalVisible(false)}
        >
          <View
            style={[
              styles.monthModal,
              { position: "absolute", top: dropdownPosition.y, left: dropdownPosition.x },
            ]}
          >
            <View style={styles.monthModalHeader}>
              <Text style={styles.monthModalTitle}>Select Month</Text>
              <Pressable
                onPress={() => setMonthModalVisible(false)}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Ionicons name="close" size={moderateScale(16)} color={MUTED} />
              </Pressable>
            </View>

            <View style={styles.monthGrid}>
              {MONTHS.map((month) => {
                const isSelected = month === selectedMonth;
                return (
                  <Pressable
                    key={month}
                    style={[styles.monthChip, isSelected && styles.monthChipSelected]}
                    onPress={() => {
                      setSelectedMonth(month);
                      // TODO: Fetch analytics from Firebase.
                      setMonthModalVisible(false);
                    }}
                  >
                    <Text
                      style={[styles.monthChipText, isSelected && styles.monthChipTextSelected]}
                      numberOfLines={1}
                    >
                      {month.slice(0, 3)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: scale(16),
    marginVertical: verticalScale(10),
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(12),
    padding: moderateScale(18),

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: moderateScale(10),
    elevation: 3,
  },

  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: verticalScale(16),
  },

  title: {
    fontSize: moderateScale(20),
    fontFamily: "Inter_700Bold",
    color: INK,
  },

  subtitle: {
    fontSize: moderateScale(13),
    fontFamily: "Inter_400Regular",
    color: MUTED,
    marginTop: verticalScale(2),
  },

  monthPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F3F5",
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(7),
    gap: scale(4),
  },

  monthPillText: {
    fontSize: moderateScale(13),
    fontFamily: "Inter_600SemiBold",
    color: INK,
  },

  chartContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: verticalScale(8),
  },

  center: {
    position: "absolute",
    alignItems: "center",
  },

  count: {
    fontSize: moderateScale(36),
    fontFamily: "Inter_700Bold",
    color: INK,
  },

  countLabel: {
    fontSize: moderateScale(13),
    fontFamily: "Inter_500Medium",
    color: MUTED,
    marginBottom: verticalScale(8),
  },

  trendPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: SUCCESS_BG,
    borderRadius: moderateScale(20),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
  },

  trendPillText: {
    fontSize: moderateScale(11.5),
    fontFamily: "Inter_700Bold",
    color: SUCCESS,
  },

  legendHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(20),
    marginBottom: verticalScale(10),
  },

  swipeHint: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_400Regular",
    color: MUTED,
  },

  seeAll: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_700Bold",
    color: ACCENT,
    textDecorationLine: "underline",
  },

  legendScroll: {
    alignItems: "center",
    gap: scale(10),
    paddingRight: scale(4),
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: ACCENT_SOFT_BG,
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(7),
    borderRadius: moderateScale(50),
  },

  legendDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: scale(6),
  },

  legendText: {
    fontSize: moderateScale(13),
    fontFamily: "Inter_600SemiBold",
    color: INK,
  },

  // ---- Bottom sheet ----

  sheetBackground: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    overflow: "hidden",
  },

  handleIndicator: {
    backgroundColor: "#E2E4E1",
    width: scale(40),
    height: verticalScale(4),
  },

  sheetContent: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(24),
  },

sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: verticalScale(18),
  },

  sheetEyebrow: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_700Bold",
    color: ACCENT,
    letterSpacing: 0.5,
    marginBottom: verticalScale(4),
  },

  sheetTitle: {
    fontSize: moderateScale(21),
    fontFamily: "Inter_700Bold",
    color: INK,
  },

  sheetCloseBtn: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(18),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F9FC",
    marginTop: verticalScale(14),
    marginLeft: scale(12),
  },


  statRow: {
    flexDirection: "row",
    gap: scale(10),
    marginBottom: verticalScale(20),
  },

  statBox: {
    flex: 1,
    backgroundColor: ACCENT_SOFT_BG,
    borderRadius: moderateScale(14),
    paddingVertical: verticalScale(14),
    alignItems: "center",
  },

  statValue: {
    fontSize: moderateScale(20),
    fontFamily: "Inter_700Bold",
    color: INK,
  },

  statLabel: {
    fontSize: moderateScale(11.5),
    fontFamily: "Inter_500Medium",
    color: MUTED,
    marginTop: verticalScale(2),
  },

  materialRow: {
    marginBottom: verticalScale(16),
  },

  materialTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(2),
  },

  materialNameRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  materialName: {
    fontSize: moderateScale(14.5),
    fontFamily: "Inter_700Bold",
    color: INK,
  },

  materialPercent: {
    fontSize: moderateScale(14),
    fontFamily: "Inter_700Bold",
    color: INK,
  },

  materialSubtext: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_400Regular",
    color: MUTED,
    marginBottom: verticalScale(6),
  },

  progressTrack: {
    height: verticalScale(6),
    borderRadius: moderateScale(3),
    backgroundColor: "#EEF1F4",
    overflow: "hidden",
    marginBottom: verticalScale(4),
  },

  progressFill: {
    height: "100%",
    borderRadius: moderateScale(3),
  },

  

  pointsEarned: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_600SemiBold",
    color: ACCENT,
  },

  // ---- Month picker (unchanged) ----
// ---- Month picker ----

  monthModalOverlay: {
    flex: 1,
    backgroundColor: "transparent",
  },

  monthModal: {
    width: scale(220),
    backgroundColor: "#FFF",
    borderRadius: moderateScale(18),
    padding: moderateScale(14),

    shadowColor: "#000",
    shadowOffset: { width: 0, height: verticalScale(8) },
    shadowOpacity: 0.16,
    shadowRadius: moderateScale(20),
    elevation: 12,

    borderWidth: 1,
    borderColor: "#EEF1F4",
  },

  monthModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(12),
    paddingHorizontal: scale(2),
  },

  monthModalTitle: {
    fontSize: moderateScale(13),
    fontFamily: "Inter_700Bold",
    color: INK,
  },

  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: scale(8),
  },

  monthChip: {
    width: scale(58),
    paddingVertical: verticalScale(9),
    borderRadius: moderateScale(10),
    backgroundColor: "#F5F7F9",
    alignItems: "center",
  },

  monthChipSelected: {
    backgroundColor: ACCENT,
  },

  monthChipText: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_600SemiBold",
    color: INK,
  },

  monthChipTextSelected: {
    color: "#FFF",
    fontFamily: "Inter_700Bold",
  },
});