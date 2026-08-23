import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageSourcePropType,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

const ACCENT = "#6EA4D7";
const ACCENT_DARK = "#4F82B3";
const TEXT_DARK = "#1D2A22";

interface Step {
  key: string;
  number: string;
  title: string;
  subtitle: string;
}

const STEPS: Step[] = [
  {
    key: "deposit",
    number: "1",
    title: "Scan & deposit",
    subtitle: "Bring recyclables to any EcoChain kiosk",
  },
  {
    key: "earn",
    number: "2",
    title: "Earn eco points",
    subtitle: "AI verifies your materials and credits you instantly",
  },
  {
    key: "redeem",
    number: "3",
    title: "Redeem rewards",
    subtitle: "Trade points for goods with local partners",
  },
];

type WelcomeScreenProps = {
  onSignIn?: () => void;
  onCreateAccount?: () => void;
  heroImageSource?: ImageSourcePropType;
  neighboursCount?: string;
  cityName?: string;
};

export default function WelcomeScreen({
  onSignIn,
  onCreateAccount,
  heroImageSource,
  neighboursCount = "12,400",
  cityName = "Marikina",
}: WelcomeScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      {/* Hero — fixed proportion of the screen, not a scroll item */}
      <View style={styles.hero}>
        {heroImageSource ? (
          <Image source={heroImageSource} style={styles.heroImage} />
        ) : (
          <View style={styles.heroFallback}>
            <FontAwesome5
              name="recycle"
              size={moderateScale(100)}
              color="rgba(255,255,255,0.15)"
              style={styles.heroWatermark}
            />
          </View>
        )}

        <SafeAreaView edges={["top"]} style={styles.heroTopBar}>
          <View style={styles.brandPill}>
            <FontAwesome5 name="leaf" size={moderateScale(12)} color={ACCENT_DARK} />
            <Text style={styles.brandPillText}>EcoChain</Text>
          </View>

          <TouchableOpacity onPress={onSignIn} activeOpacity={0.7}>
            <Text style={styles.signInText}>Sign in</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>

      {/* Card fills all remaining space below the hero — no scrolling,
          content and button both live inside this single fixed area. */}
      <View style={[styles.card, { paddingBottom: insets.bottom + verticalScale(16) }]}>
        <View style={styles.cardTop}>
          <Text style={styles.headline}>
            Turn waste into{"\n"}
            <Text style={styles.headlineAccent}>real rewards.</Text>
          </Text>

          <Text style={styles.bodyText}>
            EcoChain connects your recycling to verified smart kiosks across
            Marikina City, so every item you drop off earns you real value.
          </Text>

          <View style={styles.stepsList}>
            {STEPS.map((step, i) => (
              <View
                key={step.key}
                style={[styles.stepRow, i !== STEPS.length - 1 && styles.stepRowBorder]}
              >
                <Text style={styles.stepNumber}>{step.number}</Text>
                <View style={styles.stepTextWrap}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepSubtitle}>{step.subtitle}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* <Text style={styles.trustLine}>
            Backed by the{" "}
            <Text style={styles.trustLineBold}>
              City Environmental Management Office
            </Text>
          </Text> */}
        </View>

        {/* marginTop: "auto" pushes this block to the bottom of the card's
            remaining space on taller screens, while sitting naturally
            right after the steps list on shorter ones — either way it
            never needs a scroll to reach. */}
        <View style={styles.bottomBlock}>
       

          <TouchableOpacity
            style={styles.ctaButton}
            onPress={onCreateAccount}
            activeOpacity={0.85}
          >
            <Text style={styles.ctaButtonText}>Create your account</Text>
            <Ionicons name="arrow-forward" size={moderateScale(18)} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onSignIn}
            activeOpacity={0.7}
            style={styles.secondaryLink}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.secondaryLinkText}>I already have an account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#fff",
  },

  hero: {
    height: verticalScale(270),
    backgroundColor: ACCENT,
    overflow: "hidden",
  },

  heroImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },

  heroFallback: {
    flex: 1,
    alignItems: "flex-end",
    justifyContent: "flex-end",
  },

  heroWatermark: {
    marginRight: -scale(10),
    marginBottom: -verticalScale(10),
  },

  heroTopBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(12),
  },

  brandPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(20),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(8),
    gap: scale(6),
  },

  brandPillText: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: ACCENT_DARK,
  },

  signInText: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    color: "#fff",
  },

  // flex: 1 so this fills whatever vertical space is left below the fixed
  // hero, and its own children are arranged with space-between so the
  // bottom block naturally lands at the bottom without needing a footer
  // or scroll.
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: scale(32),
    borderTopRightRadius: scale(32),
    marginTop: -verticalScale(24),
    paddingTop: verticalScale(28),
    paddingHorizontal: scale(24),
    justifyContent: "space-between",
  },

  cardTop: {
    flexShrink: 1,
  },

  headline: {
    fontSize: moderateScale(26),
    fontWeight: "800",
    color: TEXT_DARK,
    lineHeight: moderateScale(31),
  },

  headlineAccent: {
    color: ACCENT_DARK,
  },

  bodyText: {
    fontSize: moderateScale(13.5),
    color: "#6B7280",
    lineHeight: moderateScale(19),
    marginTop: verticalScale(10),
  },

  stepsList: {
    marginTop: verticalScale(16),
  },

  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: verticalScale(10),
  },

  stepRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F2F4",
  },

  stepNumber: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    color: ACCENT_DARK,
    width: scale(20),
  },

  stepTextWrap: {
    flex: 1,
  },

  stepTitle: {
    fontSize: moderateScale(14.5),
    fontWeight: "700",
    color: TEXT_DARK,
  },

  stepSubtitle: {
    fontSize: moderateScale(12),
    color: "#9CA3AF",
    marginTop: verticalScale(2),
  },

  trustLine: {
    fontSize: moderateScale(12),
    color: "#9CA3AF",
    marginTop: verticalScale(14),
  },

  trustLineBold: {
    fontWeight: "700",
    color: TEXT_DARK,
  },

  bottomBlock: {
    marginTop: verticalScale(16),
  },

  socialProofText: {
    fontSize: moderateScale(12.5),
    color: "#9CA3AF",
    textAlign: "center",
    marginBottom: verticalScale(12),
  },

  socialProofBold: {
    fontWeight: "700",
    color: TEXT_DARK,
  },

  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ACCENT,
    borderRadius: scale(12),
    paddingVertical: verticalScale(15),
    gap: scale(8),
  },

  ctaButtonText: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#fff",
  },

secondaryLink: {
  alignItems: "center",
  justifyContent: "center",
  paddingTop: verticalScale(8),   // ← increase/decrease this
},

  secondaryLinkText: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: "#6B7280",
  },
});