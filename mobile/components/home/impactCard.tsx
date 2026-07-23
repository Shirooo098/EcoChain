import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

export default function ImpactCard() {
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalDescription, setModalDescription] = useState("");

  const openModal = (title: string, description: string) => {
    setModalTitle(title);
    setModalDescription(description);
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Impact</Text>

      <View style={styles.cards}>
        {/* Carbon Footprint */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.card}
          onPress={() =>
            openModal(
              "Carbon Footprint Reduced",
              "This shows the estimated amount of greenhouse gas emissions prevented through your recycling activities. Recycling PET bottles, HDPE bottles, aluminum cans, tin cans, paper cups, plastic cups, and cardboard requires less energy than producing new materials, helping reduce your carbon footprint."
            )
          }
        >
          <View
            style={[styles.iconCircle, { backgroundColor: "#EDF3FB" }]}
          >
            <Ionicons
              name="cloud-outline"
              size={moderateScale(26)}
              color="#7A9CC6"
            />
          </View>

          <Text style={styles.value}>
            4.2 <Text style={styles.unit}>kg</Text>
          </Text>

          <Text style={styles.label}>
            Carbon Footprint{"\n"}Reduced
          </Text>
        </TouchableOpacity>

        {/* Waste Diverted */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.card}
          onPress={() =>
            openModal(
              "Waste Diverted from Landfill",
              "This represents the total amount of recyclable waste you prevented from ending up in landfills. Every accepted recyclable material deposited through EcoChain contributes to cleaner communities and reduces landfill waste."
            )
          }
        >
          <View
            style={[styles.iconCircle, { backgroundColor: "#FFF3E8" }]}
          >
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={moderateScale(26)}
              color="#E38B2C"
            />
          </View>

          <Text style={styles.value}>
            18.6 <Text style={styles.unit}>kg</Text>
          </Text>

          <Text style={styles.label}>
            Waste Diverted{"\n"}from Landfill
          </Text>
        </TouchableOpacity>

        {/* Materials Recycled */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.card}
          onPress={() =>
            openModal(
              "Materials Recycled",
              "This is the total number of recyclable materials you have successfully deposited through EcoChain, including PET bottles, HDPE bottles, aluminum cans, tin cans, paper cups, plastic cups, and cardboard."
            )
          }
        >
          <View
            style={[styles.iconCircle, { backgroundColor: "#EEF8EF" }]}
          >
            <MaterialCommunityIcons
              name="recycle"
              size={moderateScale(26)}
              color="#4CAF50"
            />
          </View>

          <Text style={styles.value}>127</Text>

          <Text style={styles.label}>
            Materials{"\n"}Recycled
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{modalTitle}</Text>

            <Text style={styles.modalText}>
              {modalDescription}
            </Text>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeText}>Got it</Text>
            </TouchableOpacity>
          </View>
        </View>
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

  cards: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  card: {
    width: "31%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(22),

    paddingVertical: verticalScale(18),
    paddingHorizontal: scale(6),

    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: moderateScale(8),

    shadowOffset: {
      width: 0,
      height: 3,
    },

    elevation: 4,
  },

  iconCircle: {
    width: moderateScale(54),
    height: moderateScale(54),
    borderRadius: moderateScale(27),

    justifyContent: "center",
    alignItems: "center",

    marginBottom: verticalScale(14),
  },

  value: {
    fontSize: moderateScale(30),
    color: "#222",
    textAlign: "center",
    fontFamily: "Inter_700Bold",
  },

  unit: {
    fontSize: moderateScale(16),
    color: "#888",
    fontFamily: "Inter_500Medium",
  },

  label: {
    marginTop: verticalScale(6),
    fontSize: moderateScale(11),
    color: "#8C8C8C",
    textAlign: "center",
    lineHeight: moderateScale(16),
    fontFamily: "Inter_400Regular",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
  },

  modalCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(24),
    padding: moderateScale(24),
  },

  modalTitle: {
    fontSize: moderateScale(22),
    color: "#222",
    marginBottom: verticalScale(12),
    textAlign: "center",
    fontFamily: "Inter_700Bold",
  },

  modalText: {
    fontSize: moderateScale(16),
    color: "#666",
    lineHeight: moderateScale(24),
    textAlign: "justify",
    fontFamily: "Inter_400Regular",
  },

  closeButton: {
    marginTop: verticalScale(24),
    backgroundColor: "#6FA8DC",
    borderRadius: moderateScale(14),
    paddingVertical: verticalScale(12),
    alignItems: "center",
  },

  closeText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontFamily: "Inter_700Bold",
  },
});