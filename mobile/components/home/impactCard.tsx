import { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  Animated,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { useReducedMotion } from "react-native-reanimated";

export interface ImpactCardProps {
  recyclingTransactions?: number;
  wasteDivertedKg?: number;
  materialsRecycled?: number;
}

interface ModalContent {
  title: string;
  description: string;
}

interface StatCardProps {
  iconBg: string;
  icon: React.ReactNode;
  value: string | number;
  unit?: string;
  label: string;
  onPress: () => void;
  accessibilityLabel: string;
}

function StatCard({
  iconBg,
  icon,
  value,
  unit,
  label,
  onPress,
  accessibilityLabel,
}: StatCardProps) {
  // subtle press-scale feedback instead of the default opacity flash only
  const scaleAnim = useRef(new Animated.Value(1)).current;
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
      onPress={onPress}
      onPressIn={() => animateTo(0.95)}
      onPressOut={() => animateTo(1)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Opens more information about this stat"
    >
      <Animated.View
        className="items-center justify-between border border-[#F1F1F1] bg-white"
        style={[styles.card, { transform: [{ scale: scaleAnim }] }]}
      >
        <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
          {icon}
        </View>

        <Text className="text-[#222] text-center" style={styles.value}>
          {value}
          {unit ? <Text className="text-[#8C8C8C]" style={styles.unit}> {unit}</Text> : null}
        </Text>

        <Text className="text-center text-[#8C8C8C]" style={styles.label}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export default function ImpactCard({
  recyclingTransactions = 24,
  wasteDivertedKg = 18.6,
  materialsRecycled = 127,
}: ImpactCardProps) {
  const [modalContent, setModalContent] = useState<ModalContent | null>(null);

  const openModal = (title: string, description: string) => {
    setModalContent({ title, description });
  };

  const closeModal = () => setModalContent(null);

  return (
    <View style={styles.container}>
      <Text className="text-[#222]" style={styles.title}>Your Impact</Text>

      <View className="flex-row items-center justify-center">
        <StatCard
          iconBg="#EDF3FB"
          icon={
            <Ionicons
              name="receipt-outline"
              size={moderateScale(26)}
              color="#7A9CC6"
            />
          }
          value={recyclingTransactions}
          // or replace with your transactions count variable
          label={"Recycling\nTransactions"}
          accessibilityLabel={`Recycling transactions: ${recyclingTransactions}`}
          onPress={() =>
            openModal(
              "Recycling Transactions",
              "This shows the total number of recycling transactions you have successfully completed through EcoChain. Each completed deposit of accepted recyclable materials counts as one transaction, helping you track your participation and environmental contribution over time.",
            )
          }
        />

        <StatCard
          iconBg="#FFF3E8"
          icon={
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={moderateScale(26)}
              color="#E38B2C"
            />
          }
          value={wasteDivertedKg}
          unit="kg"
          label={"Waste Diverted\nfrom Landfill"}
          accessibilityLabel={`Waste diverted from landfill: ${wasteDivertedKg} kilograms`}
          onPress={() =>
            openModal(
              "Waste Diverted from Landfill",
              "This represents the total amount of recyclable waste you prevented from ending up in landfills. Every accepted recyclable material deposited through EcoChain contributes to cleaner communities and reduces landfill waste.",
            )
          }
        />

        <StatCard
          iconBg="#EEF8EF"
          icon={
            <MaterialCommunityIcons
              name="recycle"
              size={moderateScale(26)}
              color="#4CAF50"
            />
          }
          value={materialsRecycled}
          label={"Materials\nRecycled"}
          accessibilityLabel={`Materials recycled: ${materialsRecycled}`}
          onPress={() =>
            openModal(
              "Materials Recycled",
              "This is the total number of recyclable materials you have successfully deposited through EcoChain, including PET bottles, HDPE bottles, aluminum cans, tin cans, paper cups, plastic cups, and cardboard.",
            )
          }
        />
      </View>

      <Modal
        visible={modalContent !== null}
        transparent
        animationType="fade"
        accessibilityViewIsModal
        onRequestClose={closeModal}
      >
        {/* Tapping the dimmed backdrop dismisses the modal */}
          <Pressable
            className="flex-1 items-center justify-center"
            style={styles.modalOverlay}
            onPress={closeModal}
            accessible={false}
          >
          {/* Stop propagation so tapping the card itself doesn't close it */}
          <Pressable
            className="w-full bg-white"
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
            accessible={false}
          >
            <TouchableOpacity
              style={styles.modalCloseIcon}
              onPress={closeModal}
              accessibilityRole="button"
              accessibilityLabel="Close impact details"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={moderateScale(22)} color="#999" />
            </TouchableOpacity>

            <Text className="text-center text-[#222]" style={styles.modalTitle}>{modalContent?.title}</Text>

            <Text className="text-[#666]" style={styles.modalText}>{modalContent?.description}</Text>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={closeModal}
              accessibilityRole="button"
              accessibilityLabel="Got it"
            >
              <Text className="text-white" style={styles.closeText}>Got it</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: scale(16),
  },

  title: {
    fontSize: moderateScale(24),
    color: "#222",
    marginBottom: verticalScale(14),
    fontFamily: "Inter_700Bold",
  },

  card: {
    width: scale(104),
    height: verticalScale(180), // Fixed height

    marginHorizontal: scale(5),

    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: "#F1F1F1",

    paddingVertical: verticalScale(18),
    paddingHorizontal: scale(6),

    alignItems: "center",
    justifyContent: "space-between",

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: moderateScale(10),
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 3,
  },

  iconCircle: {
    width: moderateScale(56),
    height: moderateScale(56),
    borderRadius: moderateScale(28),

    justifyContent: "center",
    alignItems: "center",

    marginBottom: verticalScale(14),
  },

  value: {
    fontSize: moderateScale(22),
    color: "#222",
    textAlign: "center",
    fontFamily: "Inter_700Bold",
  },

  unit: {
    fontSize: moderateScale(15),
    color: "#8C8C8C",
    fontFamily: "Inter_500Medium",
  },

  label: {
    marginTop: verticalScale(6),
    height: verticalScale(44), // Fixed label area

    fontSize: moderateScale(11),
    color: "#8C8C8C",
    textAlign: "center",
    lineHeight: moderateScale(16),

    fontFamily: "Inter_400Regular",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: scale(20),
  },

  modalCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(24),
    padding: moderateScale(24),
  },

  modalCloseIcon: {
    position: "absolute",
    top: moderateScale(16),
    right: moderateScale(16),
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  modalTitle: {
    fontSize: moderateScale(22),
    color: "#222",
    marginBottom: verticalScale(12),
    marginTop: verticalScale(6),
    textAlign: "center",
    fontFamily: "Inter_700Bold",
  },

  modalText: {
    fontSize: moderateScale(16),
    color: "#666",
    lineHeight: moderateScale(24),
    textAlign: "left",
    fontFamily: "Inter_400Regular",
  },

  closeButton: {
    marginTop: verticalScale(24),
    backgroundColor: "#6FA8DC",
    borderRadius: moderateScale(14),
    paddingVertical: verticalScale(12),
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },

  closeText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontFamily: "Inter_700Bold",
  },
});
