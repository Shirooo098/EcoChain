
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  Pressable,
} from "react-native";

import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

import Svg, { Circle } from "react-native-svg";

const DATA = [
  { label: "PET Bottles", value: 22, color: "#A7D4FF" },
  { label: "HDPE Bottles", value: 18, color: "#90E6C3" },
  { label: "Tin Cans", value: 15, color: "#F4DD7D" },
  { label: "Aluminum Cans", value: 12, color: "#E1A7F1" },
  { label: "Paper Cups", value: 10, color: "#F2AECF" },
  { label: "Plastic Cups", value: 9, color: "#FFB36B" },
  { label: "Cardboards", value: 14, color: "#C8A97E" },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];



export default function Analytics() {

  const scrollRef = useRef<ScrollView>(null);

const duplicatedData = [...DATA, ...DATA];
  const [modalVisible, setModalVisible] = useState(false);
  const [monthModalVisible, setMonthModalVisible] = useState(false);

  // TODO: Set the current month from Firebase or device date.
  const [selectedMonth, setSelectedMonth] = useState("August");

  const buttonRef = useRef<View>(null);

  const [dropdownPosition, setDropdownPosition] = useState({
    x: 0,
    y: 0,
  });

  const size = moderateScale(280);
  const strokeWidth = moderateScale(28);
  const modalChartSize = moderateScale(130);
  const modalChartStroke = moderateScale(18);

  const renderChart = (chartSize: number, chartStroke: number) => {
  const chartRadius = (chartSize - chartStroke) / 2;
  const chartCircumference = 2 * Math.PI * chartRadius;

  let offset = 0;

  const gap = 10; // gap in pixels

  return (
    <Svg width={chartSize} height={chartSize}>

  
      {DATA.map((item, index) => {
        const fullLength = (item.value / 100) * chartCircumference;
        const visibleLength = Math.max(fullLength - gap, 0);

        const circle = (
          <Circle
            key={index}
            cx={chartSize / 2}
            cy={chartSize / 2}
            r={chartRadius}
            fill="none"
            stroke={item.color}
            strokeWidth={chartStroke }
            strokeLinecap="butt"
            strokeDasharray={`${visibleLength} ${chartCircumference}`}
            strokeDashoffset={-offset}
            rotation="-90"
            origin={`${chartSize / 2}, ${chartSize / 2}`}
          />
        );

        offset += fullLength;

        return circle;
      })}

      <Circle
        cx={chartSize / 2}
        cy={chartSize / 2}
        r={chartRadius - chartStroke / 2}
        fill="transparent"
      />
    </Svg>
  );
};

  const scrollX = useRef(0);

useEffect(() => {
  const interval = setInterval(() => {
    scrollX.current += 1;

    scrollRef.current?.scrollTo({
      x: scrollX.current,
      animated: false,
    });

    if (scrollX.current >= scale(700)) {
      scrollX.current = 0;

      scrollRef.current?.scrollTo({
        x: 0,
        animated: false,
      });
    }
  }, 25);

  return () => clearInterval(interval);
}, []);

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.title}>Analytics</Text>

        {/* Chart */}
        <View style={styles.chartContainer}>
          {renderChart(size, strokeWidth)}

          <View style={styles.center}>
            <View style={styles.dropdownContainer}>
              <Pressable
                ref={buttonRef}
                style={styles.monthButton}
                onPress={() => {
                  buttonRef.current?.measureInWindow((x, y, width, height) => {
                    setDropdownPosition({
                      x,
                      y: y + height + verticalScale(8),
                    });

                    setMonthModalVisible(true);
                  });
                }}
              >
                <Text style={styles.month}>Deposits this {selectedMonth}</Text>
                <Text style={styles.arrow}>▼</Text>
              </Pressable>
            </View>

            {/* TODO: Replace with total deposits count from Firebase */}
            <Text style={styles.count}>42</Text>
          </View>
        </View>

        <View style={styles.legendWrapper}>
  <Pressable onPress={() => setModalVisible(true)}>
    <Text style={styles.seeAll}>See all</Text>
  </Pressable>

<ScrollView
  ref={scrollRef}
  horizontal
  showsHorizontalScrollIndicator={false}
  contentContainerStyle={styles.legendScroll}
  decelerationRate="fast"
>
  {duplicatedData.map((item, index) => (
    <View
      key={index}
      style={[
        styles.legendItem,
        {
          backgroundColor: "#fff", // same color with transparency
          borderColor: item.color,
        },
      ]}
    >
      <View
        style={[
          styles.legendDot,
          {
            backgroundColor: item.color,
          },
        ]}
      />

      <Text style={styles.legendText}>
  {item.label} {item.value}%
</Text>
    </View>
  ))}
</ScrollView>
</View>
      </View>

      {/* Breakdown Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
  <View style={styles.modalOverlay}>
    <View style={styles.modalCard}>
      <Pressable
        style={styles.closeIcon}
        onPress={() => setModalVisible(false)}
      >
        <Text style={styles.closeIconText}>✕</Text>
      </Pressable>
      <Text style={styles.modalTitle}>Analytics Breakdown</Text>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.modalContent}
      >
        {/* Left side */}
        <View style={styles.leftColumn}>
          <View style={{ alignItems: "center" }}>
            {renderChart(modalChartSize, modalChartStroke)}

            <View style={styles.modalCenter}>
              <Text style={styles.modalCount}>42</Text>
            </View>
          </View>
        </View>

        {/* Right side */}
        <View style={styles.rightColumn}>
          {DATA.map((item, index) => (
            <View key={index} style={styles.modalLegend}>
              <View
                style={[styles.legendDot, { backgroundColor: item.color }]}
              />
              <Text style={styles.modalLegendText} numberOfLines={1}>
                {item.label}
              </Text>
              <Text style={styles.modalLegendValue}>{item.value}%</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  </View>
</Modal>

      {/* Month Picker Modal */}
      <Modal visible={monthModalVisible} transparent animationType="fade">
        <Pressable
          style={styles.monthModalOverlay}
          onPress={() => setMonthModalVisible(false)}
        >
          <View
            style={[
              styles.monthModal,
              {
                position: "absolute",
                top: dropdownPosition.y,
                left: dropdownPosition.x,
              },
            ]}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              {MONTHS.map((month) => (
                <Pressable
                  key={month}
                  style={styles.monthItem}
                  onPress={() => {
                    setSelectedMonth(month);
                    // TODO: Fetch analytics from Firebase.
                    setMonthModalVisible(false);
                  }}
                >
                  <Text style={styles.monthItemText}>{month}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: verticalScale(20),
  },

  title: {
    fontSize: moderateScale(24),
    fontFamily: "Inter_700Bold",
    marginBottom: verticalScale(10),
    marginLeft: scale(15),
  },

  chartContainer: {
    alignItems: "center",
    justifyContent: "center",
  },

  center: {
    position: "absolute",
    alignItems: "center",
    zIndex: 1,
  },

  month: {
    fontSize: moderateScale(16),
    color: "#666",
    marginBottom: verticalScale(10),
    fontFamily: "Inter_500Medium",
  },

  count: {
    fontSize: moderateScale(56),
    color: "#333",
    fontFamily: "Inter_300Light",
  },

legendWrapper: {
  marginTop: verticalScale(12),
},

legendScroll: {
  paddingLeft: scale(15),
  paddingRight: scale(15),
  alignItems: "center",
  gap: scale(10),
},

legendItem: {
  flexDirection: "row",
  alignItems: "center",

  paddingHorizontal: scale(14),
  paddingVertical: verticalScale(7),

  borderRadius: moderateScale(50),

  borderWidth: 1,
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
  color: "#080808", // White text
},

  seeAll: {
    alignSelf: "flex-end",
    marginBottom: verticalScale(8),
    marginRight: scale(15),
    color: "#4A90E2",
    fontFamily: "Inter_600SemiBold",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalCard: {
    width: "95%",
    maxHeight: "85%",
    backgroundColor: "white",
    borderRadius: moderateScale(20),
    padding: moderateScale(20),
    overflow: "hidden",
  },

  modalTitle: {
    width: "100%",
    textAlign: "center",
    fontSize: moderateScale(20),
    fontFamily: "Inter_700Bold",
    paddingTop: verticalScale(6),
    paddingBottom: verticalScale(16),
  },

  modalContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexGrow: 1,
  },

  leftColumn: {
    flex: 0.65,
    justifyContent: "center",
    paddingRight: scale(1),
  },

  rightColumn: {
    flex: 0.6,
    justifyContent: "center",
    paddingLeft: scale(20),
  },

  modalLegend: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(12),
    gap: scale(6),
  },

  modalLegendText: {
    flex: 1,
    fontSize: moderateScale(12),
    fontFamily: "Inter_400Regular",
  },

  modalLegendValue: {
    fontSize: moderateScale(12),
    minWidth: scale(28),
    textAlign: "right",
    fontFamily: "Inter_600SemiBold",
  },

  modalCenter: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [
      { translateX: moderateScale(-20) },
      { translateY: moderateScale(-20) },
    ],
  },

  modalCount: {
    fontSize: moderateScale(32),
    fontFamily: "Inter_300Light",
  },

  closeButton: {
    marginTop: verticalScale(20),
    alignSelf: "center",
    backgroundColor: "#4A90E2",
    paddingHorizontal: scale(25),
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(10),
  },

  closeText: {
    color: "white",
    fontFamily: "Inter_600SemiBold",
  },

  monthModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
  },

  monthModal: {
    width: scale(140),
    maxHeight: verticalScale(160),
    backgroundColor: "white",
    borderRadius: moderateScale(12),
    paddingVertical: verticalScale(6),

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: verticalScale(2),
    },
    shadowOpacity: 0.15,
    shadowRadius: moderateScale(6),
    elevation: 8,
  },

  monthItem: {
    paddingVertical: verticalScale(8),
  },

  monthItemText: {
    textAlign: "center",
    fontSize: moderateScale(15),
    fontFamily: "Inter_500Medium",
  },

  dropdownContainer: {
    alignItems: "center",
    position: "relative",
    zIndex: 1000,
  },

  monthButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(4),
  },

  arrow: {
    color: "#666",
    fontSize: moderateScale(14),
    paddingBottom: verticalScale(8),
    fontFamily: "Inter_500Medium",
  },

  closeIcon: {
    position: "absolute",
    top: verticalScale(17),
    left: scale(15),
    zIndex: 1,
    width: moderateScale(36),
    height: verticalScale(36),
    borderRadius: moderateScale(18),
    justifyContent: "center",
    alignItems: "center",
  },

  closeIconText: {
    fontSize: moderateScale(24),
    color: "#666",
    fontFamily: "Inter_600SemiBold",
  },
});