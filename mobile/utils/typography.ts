
import { StyleSheet } from "react-native";
import { moderateScale } from "react-native-size-matters";

export const typography = StyleSheet.create({
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(18),
    lineHeight: moderateScale(25),
    letterSpacing: -0.3,
    color: "#1A2230",
    includeFontPadding: false,
  },
});
