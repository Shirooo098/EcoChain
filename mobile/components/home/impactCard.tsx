
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  Animated,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import { useReducedMotion } from "react-native-reanimated";
import { typography } from "../../utils/typography";

export interface ImpactCardProps {
  recyclingTransactions?: number;
  wasteDivertedKg?: number;
  materialsRecycled?: number;
}

interface ModalContent {
  title: string;
  description: string;
  icon: "receipt" | "trash" | "recycle";
  color: string;
  backgroundColor: string;
}

interface StatCardProps {
  iconBg: string;
  icon: React.ReactNode;
  value: string;
  unit?: string;
  label: string;
  onPress: () => void;
  accessibilityLabel: string;
  compact: boolean;
  stacked: boolean;
}

function StatCard({
  iconBg,
  icon,
  value,
  unit,
  label,
  onPress,
  accessibilityLabel,
  compact,
  stacked,
}: StatCardProps) {
  const [scaleAnim] = useState(
    () => new Animated.Value(1)
  );

  const reduceMotion = useReducedMotion();

  const animateTo = (toValue: number) => {
    if (reduceMotion) return;

    Animated.spring(scaleAnim, {
      toValue,
      speed: 40,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      style={[
        styles.cardPressable,
        stacked && styles.stackedPressable,
      ]}
      onPress={onPress}
      onPressIn={() => animateTo(0.97)}
      onPressOut={() => animateTo(1)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Opens impact information"
    >
      <Animated.View
        style={[
          styles.card,
          compact && styles.compactCard,
          stacked && styles.stackedCard,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View
          style={[
            styles.iconCircle,
            compact && styles.compactIconCircle,
            { backgroundColor: iconBg },
          ]}
        >
          {icon}
        </View>

        <View style={styles.valueRow}>
          <Text
            style={[
              styles.value,
              compact && styles.compactValue,
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.65}
          >
            {value}
          </Text>

          {unit && (
            <Text style={styles.unit}>
              {unit}
            </Text>
          )}
        </View>

        <Text
          style={[
            styles.label,
            compact && styles.compactLabel,
          ]}
          numberOfLines={3}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export default function ImpactCard({
  recyclingTransactions = 24,
  wasteDivertedKg = 18.6,
  materialsRecycled = 127,
}: ImpactCardProps) {
  const [modalContent, setModalContent] =
    useState<ModalContent | null>(null);

  const { width } = useWindowDimensions();

  const stacked = width < 340;
  const compact = width < 390 && !stacked;

  const iconSize = moderateScale(
    compact ? 25 : 28
  );

  const openModal = (
    title: string,
    description: string,
    icon: ModalContent["icon"],
    color: string,
    backgroundColor: string
  ) => {
    setModalContent({
      title,
      description,
      icon,
      color,
      backgroundColor,
    });
  };

  const closeModal = () => {
    setModalContent(null);
  };

  const renderModalIcon = () => {
    if (!modalContent) return null;

    switch (modalContent.icon) {
      case "receipt":
        return (
          <Ionicons
            name="receipt-outline"
            size={moderateScale(28)}
            color={modalContent.color}
          />
        );

      case "trash":
        return (
          <MaterialCommunityIcons
            name="trash-can-outline"
            size={moderateScale(28)}
            color={modalContent.color}
          />
        );

      case "recycle":
        return (
          <MaterialCommunityIcons
            name="recycle"
            size={moderateScale(28)}
            color={modalContent.color}
          />
        );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Your Impact
      </Text>

      <View
        style={[
          styles.statsRow,
          stacked && styles.stackedRow,
        ]}
      >
        <StatCard
          iconBg="#EDF3FB"
          icon={
            <Ionicons
              name="receipt-outline"
              size={iconSize}
              color="#7A9CC6"
            />
          }
          value={recyclingTransactions.toLocaleString()}
          label={"Recycling\nTransactions"}
          compact={compact}
          stacked={stacked}
          accessibilityLabel={`Recycling transactions: ${recyclingTransactions}`}
          onPress={() =>
            openModal(
              "Recycling Transactions",
              "This shows the total number of recycling transactions you have successfully completed through EcoChain. Each completed deposit of accepted recyclable materials counts as one transaction, helping you track your participation and environmental contribution over time.",
              "receipt",
              "#7A9CC6",
              "#EDF3FB"
            )
          }
        />

        <StatCard
          iconBg="#FFF3E8"
          icon={
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={iconSize}
              color="#E38B2C"
            />
          }
          value={wasteDivertedKg.toLocaleString(
            undefined,
            { maximumFractionDigits: 2 }
          )}
          unit="kg"
          label={"Waste Diverted\nfrom Landfill"}
          compact={compact}
          stacked={stacked}
          accessibilityLabel={`Waste diverted: ${wasteDivertedKg} kilograms`}
          onPress={() =>
            openModal(
              "Waste Diverted from Landfill",
              "This represents the total amount of recyclable waste you prevented from ending up in landfills. Every accepted recyclable material deposited through EcoChain contributes to cleaner communities and reduces landfill waste.",
              "trash",
              "#E38B2C",
              "#FFF3E8"
            )
          }
        />

        <StatCard
          iconBg="#EEF8EF"
          icon={
            <MaterialCommunityIcons
              name="recycle"
              size={iconSize}
              color="#4CAF50"
            />
          }
          value={materialsRecycled.toLocaleString()}
          label={"Materials\nRecycled"}
          compact={compact}
          stacked={stacked}
          accessibilityLabel={`Materials recycled: ${materialsRecycled}`}
          onPress={() =>
            openModal(
              "Materials Recycled",
              "This is the total number of recyclable materials you have successfully deposited through EcoChain, including PET bottles, HDPE bottles, aluminum cans, tin cans, paper cups, plastic cups, and cardboard.",
              "recycle",
              "#4CAF50",
              "#EEF8EF"
            )
          }
        />
      </View>

      <Modal
        visible={modalContent !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        accessibilityViewIsModal
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeModal}
            accessibilityLabel="Close modal"
          />

          <View style={styles.modalCard}>
            <Pressable
              style={styles.modalCloseIcon}
              onPress={closeModal}
              accessibilityRole="button"
              accessibilityLabel="Close impact details"
              hitSlop={10}
            >
              <Ionicons
                name="close"
                size={moderateScale(22)}
                color="#667085"
              />
            </Pressable>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={
                styles.modalScrollContent
              }
            >
              <View
                style={[
                  styles.modalIcon,
                  {
                    backgroundColor:
                      modalContent?.backgroundColor ??
                      "#EDF3FB",
                  },
                ]}
              >
                {renderModalIcon()}
              </View>

              <Text style={styles.modalTitle}>
                {modalContent?.title}
              </Text>

              <Text style={styles.modalText}>
                {modalContent?.description}
              </Text>

              <Pressable
                style={({ pressed }) => [
                  styles.closeButton,
                  pressed && styles.closeButtonPressed,
                ]}
                onPress={closeModal}
                accessibilityRole="button"
              >
                <Text style={styles.closeText}>
                  Got it
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: scale(12),
    width: "100%",
  },

  title: {
    fontSize: moderateScale(20),
    color: "#222",
    fontFamily: "Inter_700Bold",
    marginBottom: verticalScale(14),
  },

  statsRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: scale(8),
  },

  stackedRow: {
    flexDirection: "column",
  },

  cardPressable: {
    flex: 1,
    minWidth: 0,
  },

  stackedPressable: {
    flex: 0,
    width: "100%",
  },

  card: {
    flex: 1,
    minHeight: verticalScale(175),
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: "#E8EDF3",
    paddingHorizontal: scale(5),
    paddingVertical: verticalScale(16),
    alignItems: "center",
    justifyContent: "space-evenly",

    shadowColor: "#24476A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },

  compactCard: {
    minHeight: verticalScale(165),
    paddingHorizontal: scale(4),
    paddingVertical: verticalScale(12),
  },

  stackedCard: {
    flex: 0,
    minHeight: verticalScale(145),
  },

  iconCircle: {
    width: moderateScale(56),
    height: moderateScale(56),
    borderRadius: moderateScale(28),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },

  compactIconCircle: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
  },

  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    width: "100%",
    minWidth: 0,
  },

  value: {
    fontSize: moderateScale(26),
    color: "#222",
    fontFamily: "Inter_800ExtraBold",
    includeFontPadding: false,
    flexShrink: 1,
  },

  compactValue: {
    fontSize: moderateScale(23),
  },

  unit: {
    fontSize: moderateScale(12),
    color: "#8491A1",
    fontFamily: "Inter_600SemiBold",
    marginLeft: scale(3),
  },

  label: {
    marginTop: verticalScale(8),
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
    color: "#738196",
    textAlign: "center",
    fontFamily: "Inter_500Medium",
  },

  compactLabel: {
    fontSize: moderateScale(10),
    lineHeight: moderateScale(15),
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(24),
  },

  modalCard: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "85%",
    backgroundColor: "#FFFFFF",
    borderRadius: moderateScale(20),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    overflow: "hidden",
  },

  modalScrollContent: {
    padding: moderateScale(22),
    paddingTop: verticalScale(42),
  },

  modalCloseIcon: {
    position: "absolute",
    top: moderateScale(8),
    right: moderateScale(8),
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },

  modalIcon: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(20),
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(16),
  },

  modalTitle: {
    fontSize: moderateScale(18),
    color: "#222",
    marginBottom: verticalScale(12),
    textAlign: "center",
    fontFamily: "Inter_700Bold",
  },

  modalText: {
    fontSize: moderateScale(12),
    color: "#6B7A90",
    lineHeight: moderateScale(20),
    textAlign: "left",
    fontFamily: "Inter_400Regular",
  },

  closeButton: {
    marginTop: verticalScale(22),
    backgroundColor: "#2F78B7",
    borderRadius: moderateScale(12),
    paddingVertical: verticalScale(12),
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },

  closeButtonPressed: {
    backgroundColor: "#2467A5",
    opacity: 0.9,
  },

  closeText: {
    color: "#FFFFFF",
    fontSize: moderateScale(13),
    fontFamily: "Inter_700Bold",
  },
});
