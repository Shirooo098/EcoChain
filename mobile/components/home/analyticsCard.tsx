import React, { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import Svg, { Circle } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { SafeAreaView } from "react-native-safe-area-context";

const INK = "#1D1D1D";
const SHADES = [
  "#1D4E89",
  "#2F6FAE",
  "#4A8FD1",
  "#6EA4D7",
  "#8FBCE3",
  "#B0D3EE",
  "#D0E8F7",
];

type Period = "Today" | "Week" | "Month";
type Material = { label: string; count: number; kg: number; points: number };
type PeriodData = {
  kg: number;
  points: number;
  outgoingPoints: number | null;
  materials: Material[];
};

const PERIODS: Record<Period, PeriodData> = {
  Today: {
    kg: 2.1,
    points: 45,
    outgoingPoints: null,
    materials: [
      { label: "PET Bottles", count: 1, kg: 0.8, points: 18 },
      { label: "Tin Cans", count: 1, kg: 0.5, points: 12 },
      { label: "Cardboards", count: 1, kg: 0.8, points: 15 },
    ],
  },
  Week: {
    kg: 8.7,
    points: 205,
    outgoingPoints: null,
    materials: [
      { label: "PET Bottles", count: 4, kg: 2.8, points: 72 },
      { label: "HDPE Bottles", count: 3, kg: 2.1, points: 51 },
      { label: "Tin Cans", count: 2, kg: 1.1, points: 30 },
      { label: "Cardboards", count: 2, kg: 1.8, points: 36 },
      { label: "Paper Cups", count: 1, kg: 0.9, points: 16 },
    ],
  },
  Month: {
    kg: 30.6,
    points: 676,
    outgoingPoints: null,
    materials: [
      { label: "PET Bottles", count: 9, kg: 8.4, points: 180 },
      { label: "HDPE Bottles", count: 8, kg: 6.9, points: 148 },
      { label: "Tin Cans", count: 6, kg: 3.6, points: 96 },
      { label: "Cardboards", count: 6, kg: 7.2, points: 92 },
      { label: "Aluminum Cans", count: 5, kg: 2.4, points: 78 },
      { label: "Paper Cups", count: 4, kg: 1.2, points: 44 },
      { label: "Plastic Cups", count: 4, kg: 0.9, points: 38 },
    ],
  },
};

function assertPeriodTotals(period: Period, data: PeriodData) {
  if (!__DEV__) return;
  const totals = data.materials.reduce(
    (summary, item) => ({
      kg: summary.kg + item.kg,
      points: summary.points + item.points,
    }),
    { kg: 0, points: 0 },
  );
  console.assert(
    Math.abs(totals.kg - data.kg) < 0.0001 && totals.points === data.points,
    `${period} analytics totals do not match its material breakdown`,
  );
}

export default function Analytics() {
  const { height: SCREEN_HEIGHT } = useWindowDimensions();
  const [period, setPeriod] = useState<Period>("Week");
  const data = PERIODS[period];
  const sheetRef = useRef<BottomSheetModal>(null);
  const total = useMemo(
    () => data.materials.reduce((sum, item) => sum + item.count, 0),
    [data],
  );
  assertPeriodTotals(period, data);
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
  const ring = () => {
    const size = moderateScale(112);
    const stroke = moderateScale(12);
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const origin = `${size / 2},${size / 2}`;
    let offset = 0;
    return (
      <Svg width={size} height={size}>
        {data.materials.map((item, index) => {
          const length = total ? (item.count / total) * circumference : 0;
          const visibleLength = Math.max(length - 3, 0);
          const node = (
            <Circle
              key={item.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={SHADES[index % SHADES.length]}
              strokeWidth={stroke}
              strokeDasharray={`${visibleLength} ${circumference}`}
              strokeDashoffset={-offset}
              rotation="-90"
              origin={origin}
            />
          );
          offset += length;
          return node;
        })}
      </Svg>
    );
  };

  return (
    <>
      <View className="bg-white" style={styles.card}>
          <View className="flex-row items-baseline justify-between">
          <Text className="text-[#1D1D1D]" style={styles.title}>Analytics</Text>
        </View>
        <View className="flex-row justify-between w-full bg-[#F1F3F5]" style={styles.segmented} accessibilityRole="tablist">
          {(["Today", "Week", "Month"] as Period[]).map((item) => (
            <Pressable
              key={item}
              onPress={() => setPeriod(item)}
              className={`flex-1 items-center justify-center  ${period === item ? "bg-[#2F6FAE]" : undefined}`}
              style={styles.segment}
              accessibilityRole="tab"
              accessibilityState={{ selected: period === item }}
              accessibilityLabel={`${item} analytics`}
            >
              <Text
                className={`flex justify-center align-middle  ${period === item ? "text-white" : "text-[#8E9892]"}`}
                style={styles.segmentText}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-col items-center sm:flex-row" style={styles.body}>
          <View className="w-full items-center justify-center sm:w-[55%]">
            <View className="items-center justify-center" style={styles.ringWrap}>
              {ring()}
              <View className="absolute items-center">
                <Text className="text-[#1D1D1D]" style={styles.total}>{total}</Text>
                <Text className="text-[#8E9892]" style={styles.label}>materials</Text>
                <Text className="text-[#8E9892]" style={styles.kgCaption}>{data.kg.toFixed(1)}kg</Text>
              </View>
            </View>
            <Pressable
              onPress={() => sheetRef.current?.present()}
              className="justify-center"
              style={styles.seeAll}
              accessibilityRole="button"
              accessibilityLabel="See all material details"
            >
              <Text className="text-[#2F6FAE] underline">See all</Text>
            </Pressable>
          </View>
          <View className="w-full flex-row gap-2 sm:w-[45%]" accessibilityLabel={`${period} points summary`}>
            <View
              className="flex-1 rounded-xl bg-[#F5F9FC] p-2"
              accessible
              accessibilityRole="summary"
              accessibilityLabel={`${data.points} incoming points earned for ${period}`}
            >
              <Text className="text-[#8E9892]" style={styles.incomingTitle}>Incoming</Text>
              <Text className="text-[#1D1D1D]" style={styles.points}>{data.points}</Text>
              <Text className="text-[#8E9892]" style={styles.pointsLabel}>points earned</Text>
              <Text className="text-[#2F6FAE]" style={styles.period}>{period}</Text>
            </View>
            <View
              className="flex-1 rounded-xl bg-[#F8F8F8] p-2"
              accessible
              accessibilityRole="summary"
              accessibilityLabel={`${period} outgoing points are not available yet`}
            >
              <Text className="text-[#8E9892]" style={styles.incomingTitle}>Outgoing</Text>
              <Text className="text-[#1D1D1D]" style={styles.points}>{data.outgoingPoints ?? "—"}</Text>
              <Text className="text-[#8E9892]" style={styles.pointsLabel}>Not available yet</Text>
            </View>
          </View>
        </View>
      </View>
      <BottomSheetModal
        ref={sheetRef}
        index={0}
        enableDynamicSizing
        maxDynamicContentSize={SCREEN_HEIGHT * 0.65}
        enablePanDownToClose
        backdropComponent={backdrop}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.sheet}
      >
        <BottomSheetScrollView contentContainerStyle={styles.sheetContent}>
          <SafeAreaView edges={["bottom"]}>
            <View className="flex-row justify-between" style={styles.sheetHeader}>
              <View>
                <Text className="text-[#2F6FAE]" style={styles.eyebrow}>
                  ANALYTICS - {period.toUpperCase()}
                </Text>
                <Text className="text-[#1D1D1D]" style={styles.sheetTitle}>Analytics Breakdown</Text>
              </View>
              <Pressable
                className="items-center justify-center bg-[#F5F9FC]"
                style={styles.close}
                onPress={() => sheetRef.current?.dismiss()}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Ionicons name="close" size={moderateScale(22)} color={INK} />
              </Pressable>
            </View>
            <View className="mb-5 flex-row gap-2.5">
              <Stat value={String(total)} label="materials" />
              <Stat value={`${data.kg.toFixed(1)}kg`} label="total" />
              <Stat value={String(data.points)} label="points" />
            </View>
            {data.materials.map((item, index) => {
              const percentage = total ? (item.count / total) * 100 : 0;
              return (
                <View key={item.label} style={styles.material}>
                  <View className="flex-row justify-between">
                    <View className="flex-row items-center">
                      <View
                        style={[
                          styles.dot,
                          { backgroundColor: SHADES[index % SHADES.length] },
                        ]}
                      />
                      <Text>{item.label}</Text>
                    </View>
                    <Text>{Math.round(percentage)}%</Text>
                  </View>
                  <Text style={styles.subtext}>
                    {item.count} - {item.kg.toFixed(1)}kg - +{item.points}{" "}
                    points
                  </Text>
                  <View className="overflow-hidden rounded-[3px] bg-[#EEF1F4]" style={styles.track}>
                    <View
                      className="h-full rounded-[3px]"
                      style={[
                        {
                          width: `${percentage}%`,
                          backgroundColor: SHADES[index % SHADES.length],
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </SafeAreaView>
        </BottomSheetScrollView>
      </BottomSheetModal>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-1 items-center bg-[#EAF2FC]" style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: scale(16),
    marginVertical: verticalScale(10),
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    elevation: 3,
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: "Inter_700Bold",
  },
  segmented: {
    borderRadius: moderateScale(9),
    marginTop: verticalScale(12),
    padding: scale(3),
  },
  segment: {
    minHeight: moderateScale(35),
    borderRadius: moderateScale(7),
  },
  segmentText: {
    fontSize: moderateScale(12),
  },
  body: {
    marginTop: verticalScale(16),
  },
  ringWrap: {
    width: moderateScale(112),
    height: moderateScale(112),
  },
  total: {
    fontSize: moderateScale(25),
    fontFamily: "Inter_700Bold",
  },
  label: {
    fontSize: moderateScale(10),
  },
  kgCaption: {
    fontSize: moderateScale(11),
  },
  seeAll: {
    minHeight: moderateScale(44),
  },
  incomingTitle: {
    fontSize: moderateScale(13),
  },
  points: {
    fontSize: moderateScale(30),
    fontFamily: "Inter_700Bold",
  },
  pointsLabel: {
    fontSize: moderateScale(11),
  },
  period: {
    marginTop: verticalScale(14),
  },
  sheet: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
  },
  handle: {
    backgroundColor: "#E2E4E1",
    width: scale(40),
  },
  sheetContent: {
    padding: scale(20),
    paddingBottom: verticalScale(24),
  },
  sheetHeader: {
    marginBottom: verticalScale(18),
  },
  eyebrow: {
    fontSize: moderateScale(11),
  },
  sheetTitle: {
    fontSize: moderateScale(20),
    fontFamily: "Inter_700Bold",
  },
  close: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(18),
  },
  stat: {
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(12),
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(18),
  },
  statLabel: {
    fontSize: moderateScale(11),
  },
  material: {
    marginBottom: verticalScale(15),
  },
  dot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: scale(6),
  },
  subtext: {
    fontSize: moderateScale(12),
    marginVertical: verticalScale(4),
  },
  track: {
    height: verticalScale(6),
  },
});
