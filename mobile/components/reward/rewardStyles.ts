import { StyleSheet, Platform } from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

// Single source of truth for the reward-flow visual language.
// RedeemModal and Cart both import from here so a design tweak
// (radius, spacing, color) only ever has to happen in one place.

export const ACCENT = "#6EA4D7";
export const SUCCESS = "#18834d";
export const DANGER = "#C0392B";
export const MUTED = "#8E9892";
export const INK = "#1D1D1D";

export const rewardStyles = StyleSheet.create({
  // Sheet chrome ------------------------------------------------------------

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

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(12),
  },

  // Header --------------------------------------------------------------------

  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: verticalScale(18),
  },

  eyebrow: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_700Bold",
    color: ACCENT,
    letterSpacing: 0.5,
    marginBottom: verticalScale(4),
  },

  heading: {
    fontSize: moderateScale(21),
    fontFamily: "Inter_700Bold",
    color: INK,
  },

  // Reward card -----------------------------------------------------------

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
    overflow: "hidden",          // NEW
  },

    rewardIconImage: {              // NEW
    width: "100%",
    height: "100%",
  },

  rewardIcon: {
    fontSize: moderateScale(26),
  },

  rewardTitle: {
    fontSize: moderateScale(16),
    fontFamily: "Inter_700Bold",
    color: INK,
    marginBottom: verticalScale(2),
  },

  rewardDesc: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_400Regular",
    color: "#7A807C",
    lineHeight: moderateScale(17),
  },

  // Summary box -------------------------------------------------------------

  summaryBox: {
    borderRadius: moderateScale(14),
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F0F1EF",
    marginBottom: verticalScale(14),
  },

  summaryRow: {
    flexDirection: "row",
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
    width: scale(110),
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_400Regular",
    color: MUTED,
  },

  summaryValue: {
    flex: 1,
    fontSize: moderateScale(14.5),
    fontFamily: "Inter_700Bold",
    color: INK,
    textAlign: "right",
    flexShrink: 1,
  },

  summaryLabelHighlight: {
    flex: 1,
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_700Bold",
    color: "#2F7A4C",
    marginRight: scale(8),
  },

  summaryValueHighlight: {
    flexShrink: 0,
    fontSize: moderateScale(14.5),
    fontFamily: "Inter_700Bold",
    color: "#2F7A4C",
    textAlign: "right",
  },

  summaryValueContainer: {
    flex: 1,
    alignItems: "flex-end",
    marginLeft: scale(12),
  },

  textDanger: {
    color: SUCCESS,
  },

  // Info banner -----------------------------------------------------------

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

  // Primary / secondary buttons ---------------------------------------------

  confirmBtn: {
    backgroundColor: ACCENT,
    height: verticalScale(52),
    borderRadius: moderateScale(14),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(10),
    flexDirection: "row",
    gap: scale(8),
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
    color: MUTED,
    fontFamily: "Inter_600SemiBold",
    fontSize: moderateScale(14.5),
  },

  // Secondary button (Add to Cart) — same footprint as confirmBtn,
  // outlined instead of filled so it reads as the lower-priority action.
  secondaryBtn: {
    backgroundColor: "#FFF",
    borderWidth: 1.5,
    borderColor: ACCENT,
    height: verticalScale(52),
    borderRadius: moderateScale(14),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(10),
    flexDirection: "row",
    gap: scale(8),
  },

  secondaryBtnDisabled: {
    borderColor: "#B9C2BC",
  },

  secondaryBtnText: {
    color: ACCENT,
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(16),
  },

  secondaryBtnTextDisabled: {
    color: "#B9C2BC",
  },

  // Processing stage (shared by RedeemModal + Cart) --------------------------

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

  // Success header (shared by RedeemModal + Cart) -----------------------------

  successHeader: {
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

  successBody: {
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(16),
  },

  buttonRow: {
  flexDirection: "row",
  alignItems: "center",
  gap: scale(10),
  marginBottom: verticalScale(10),
},

buttonHalf: {
  flex: 1,
  marginBottom: 0,
},

});

