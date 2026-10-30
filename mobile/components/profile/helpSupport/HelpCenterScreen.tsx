import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  LayoutAnimation,
  UIManager,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useReducedMotion } from "react-native-reanimated";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ACCENT = "#2F5D8A";

interface FaqItem {
  key: string;
  question: string;
  answer: string;
}

interface FaqCategory {
  key: string;
  title: string;
  items: FaqItem[];
}

type HelpCenterScreenProps = {
  onBack?: () => void;
  tabBarHeight?: number;
  categories?: FaqCategory[];
  onContactSupport?: () => void;
};

const DEFAULT_CATEGORIES: FaqCategory[] = [
  {
    key: "recycling-deposits",
    title: "RECYCLING & DEPOSITS",
    items: [
      {
        key: "earn-points",
        question: "How do I earn eco points?",
        answer:
          "Deposit recyclables at any EcoLekta smart kiosk or request a home pickup. Points are credited automatically once the AI verifies and weighs your materials.",
      },
      {
        key: "what-items-accepted",
        question: "What items can I deposit at the kiosk?",
        answer:
          "EcoLekta kiosks accept common household recyclables such as plastic and high-density polyethylene bottles, aluminum and tin cans, cardboard, and plastic or paper cups. Check the kiosk screen or app for the full accepted materials list before depositing.",
      },
      {
        key: "how-to-deposit",
        question: "How do I deposit recyclable items?",
        answer:
          "Open the Scan feature in the app, center your item in the frame, and tap to scan. Once the material is identified, follow the on-screen instructions to complete your deposit.",
      },
      {
        key: "how-kiosk-identifies",
        question: "How does the kiosk identify my recyclables?",
        answer:
          "EcoLekta uses an on-device AI model to classify each item by material type from the camera image, then shows you the confidence level and estimated points for that deposit.",
      },
      {
        key: "deposit-rejected",
        question: "Why was my deposit rejected?",
        answer:
          "Deposits are rejected when the material is contaminated, doesn't match an accepted category, or the kiosk's sensors can't confidently classify it. Try rinsing the item or check the accepted materials list before your next drop-off.",
      },
      {
        key: "item-not-accepted",
        question: "Why was my item not accepted?",
        answer:
          "An item may not be accepted if it's heavily soiled, mixed with non-recyclable material, or too damaged for the AI to classify with confidence. Try cleaning the item and scanning it again, or check that it's on the accepted materials list.",
      },
      {
        key: "points-per-deposit",
        question: "How many Eco Points do I earn per deposit?",
        answer:
          "Points depend on the material type and verified weight of your deposit. The app shows the exact points awarded right after each successful scan, before the deposit is confirmed.",
      },
      {
        key: "multiple-items",
        question: "Can I deposit multiple items at once?",
        answer:
          "Yes — you can scan and deposit items one at a time in the same session. Each item is classified and credited individually, so mixed batches of recyclables are fine.",
      },
      {
        key: "what-happens-after",
        question: "What happens to the recyclables after I deposit them?",
        answer:
          "Deposited materials are collected and sorted by CEMO for proper recycling or processing, in line with the city's waste management program.",
      },
      {
        key: "kiosk-stuck-during-deposit",
        question: "What should I do if the kiosk gets stuck during a deposit?",
        answer:
          "Try backing out and restarting the scan. If the issue continues, report it through Report a Problem so our team can check the kiosk, and avoid leaving items unattended at the kiosk.",
      },
    ],
  },
  {
    key: "eco-points",
    title: "ECO POINTS",
    items: [
      {
        key: "see-balance",
        question: "Where can I see my Eco Points balance?",
        answer:
          "Your current balance is shown on the Home and Rewards tabs, right above the redeem options.",
      },
      {
        key: "when-points-added",
        question: "When will my points be added?",
        answer:
          "Points are added automatically as soon as a deposit is verified by the kiosk's AI — you don't need to do anything else after a successful scan.",
      },
      {
        key: "points-not-added",
        question: "Why haven't my points been added?",
        answer:
          "This can happen if the deposit wasn't fully confirmed, the material couldn't be verified, or there was a connection issue during the scan. Check your Wallet History for the deposit's status, and report it if it's missing entirely.",
      },
      {
        key: "points-expire",
        question: "Can my points expire?",
        answer:
          "Yes — Eco Points can expire after a period of account inactivity. Recycling regularly keeps your balance active.",
      },
      {
        key: "balance-incorrect",
        question: "What happens if my points balance is incorrect?",
        answer:
          "If your balance looks wrong, check your Wallet History first to review recent deposits and redemptions. If something still doesn't match up, report it through Report a Problem with the relevant date and details.",
      },
      {
        key: "transfer-points",
        question: "Can I transfer points to another account?",
        answer:
          "Not currently. Eco Points are tied to the account that earned them and can't be transferred between users at this time.",
      },
    ],
  },
  {
    key: "rewards",
    title: "REWARDS",
    items: [
      {
        key: "how-redeem",
        question: "How do I redeem my Eco Points?",
        answer:
          "Go to the Rewards tab, choose an item, and confirm the redemption. You'll get a claim code and QR code to show at the redemption counter to collect your item.",
      },
      {
        key: "what-rewards",
        question: "What rewards can I redeem?",
        answer:
          "Available rewards are listed on the Rewards tab and change based on current stock — everyday goods and supplies offered through the program.",
      },
      {
        key: "cant-redeem",
        question: "Why can't I redeem a reward?",
        answer:
          "This usually means you don't have enough points yet, the item is out of stock, or your account's leaderboard/profile visibility settings are restricting participation. Check the reward's point cost against your current balance first.",
      },
      {
        key: "out-of-stock",
        question: "What happens if a reward is out of stock?",
        answer:
          "Out-of-stock rewards are marked as unavailable and can't be redeemed until restocked. Check back later, or choose another available reward in the meantime.",
      },
      {
        key: "cancel-redemption",
        question: "Can I cancel or reverse a redemption?",
        answer:
          "Once a redemption is confirmed it generally can't be reversed from the app. If it was made in error, contact support as soon as possible — an admin may be able to help before the item is claimed.",
      },
    ],
  },
  {
    key: "account",
    title: "ACCOUNT",
    items: [
      {
        key: "create-account",
        question: "How do I create an EcoLekta account?",
        answer:
          "Open the app and tap Create Account from the sign-in screen. You'll need your name, email, phone number, and a password to get started.",
      },
      {
        key: "change-info",
        question: "How do I change my account information?",
        answer:
          "Go to Profile → Account Settings → Edit Profile to update your name, username, phone number, and address. Your email can't be changed from the app.",
      },
      {
        key: "reset-password",
        question: "How do I reset my password?",
        answer:
          "Use the Forgot Password link on the sign-in screen if you're logged out, or go to Profile → Account Settings → Change Password if you're already signed in.",
      },
      {
        key: "verify-account",
        question: "How do I verify my account?",
        answer:
          "Verification is based on completing your profile details (name and address) and confirming your phone number with the one-time code sent by SMS.",
      },
      {
        key: "cant-login",
        question: "What should I do if I can't log in?",
        answer:
          "Double-check your email and password, and try resetting your password if needed. If you still can't get in, contact support so our team can help recover your account.",
      },
    ],
  },
  {
    key: "kiosk-problems",
    title: "KIOSK PROBLEMS",
    items: [
      {
        key: "kiosk-full",
        question: "What happens if a kiosk is full?",
        answer:
          "If a kiosk's bin is full, the app will flag it as unavailable on the map. Choose a nearby kiosk instead, or request a home pickup if one is available in your barangay.",
      },
      {
        key: "kiosk-offline",
        question: "What should I do if the kiosk is offline?",
        answer:
          "Try a nearby kiosk from the map instead. If a kiosk appears offline for an extended period, please report it so CEMO can look into it.",
      },
      {
        key: "qr-not-recognized",
        question: "What if the kiosk doesn't recognize my QR code?",
        answer:
          "Make sure your screen brightness is turned up and the QR code isn't obstructed or expired. If it still isn't recognized, generate a fresh code from the app and try again, or report the issue if it keeps happening.",
      },
      {
        key: "deposit-recorded-wrong",
        question: "What if my deposit was recorded incorrectly?",
        answer:
          "Check Wallet History for the deposit's details first. If the material, weight, or points look wrong, report it through Report a Problem with the date and what you actually deposited.",
      },
      {
        key: "no-points-received",
        question: "What if the kiosk doesn't give me my points?",
        answer:
          "Check Wallet History to confirm whether the deposit went through on our end. If it shows as missing or incomplete, report the problem so our team can investigate and credit your account if needed.",
      },
      {
        key: "kiosk-unresponsive",
        question: "What should I do if the kiosk doesn't respond?",
        answer:
          "Try restarting the scan from the app. If the kiosk hardware itself seems unresponsive, avoid forcing it and report the issue instead so it can be checked and repaired.",
      },
      {
        key: "report-damaged-kiosk",
        question: "How do I report a damaged kiosk?",
        answer:
          "Go to Profile → Help & Support → Report a Problem, select the kiosk, and describe the damage. Include a photo if you can — it helps our team respond faster.",
      },
    ],
  },
  {
    key: "security-support",
    title: "SECURITY & SUPPORT",
    items: [
      {
        key: "how-protected",
        question: "How is my EcoLekta account protected?",
        answer:
          "Your account is protected by your password, and you can add extra layers like biometric unlock and two-factor authentication from Profile → Privacy & Security. Login alerts can also notify you of sign-ins from new devices.",
      },
      {
        key: "report-suspicious",
        question: "How can I report suspicious activity?",
        answer:
          "Review your Recent Security Activity under Profile → Privacy & Security → Security. If you notice anything you don't recognize, change your password immediately and contact support.",
      },
      {
        key: "someone-accessed",
        question: "What should I do if someone accessed my account?",
        answer:
          "Change your password right away from Account Settings, review your recent security activity, and consider enabling two-factor authentication. Contact support if you need further help securing your account.",
      },
      {
        key: "contact-support",
        question: "How do I contact EcoLekta support?",
        answer:
          "Go to Profile → Help & Support → Contact Support to reach our team by chat, email, or hotline.",
      },
      {
        key: "support-response-time",
        question: "How long does support take to respond?",
        answer:
          "Our team typically responds within one business day. CEMO support hours are Monday to Saturday, 8:00 AM – 5:00 PM.",
      },
    ],
  },
];

// "RECYCLING & DEPOSITS" -> "Recycling & deposits" so the data can stay as-is
const toSentenceCase = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

export default function HelpCenterScreen({
  onBack,
  tabBarHeight = 0,
  categories = DEFAULT_CATEGORIES,
  onContactSupport,
}: HelpCenterScreenProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = insets.bottom + tabBarHeight;
  const reduceMotion = useReducedMotion();

  const firstKey = categories[0]?.items[0]?.key;

  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(
    new Set(firstKey ? [firstKey] : []),
  );

  const [searchQuery, setSearchQuery] = useState("");
  const trimmedQuery = searchQuery.trim().toLowerCase();
  const isSearching = trimmedQuery.length > 0;

  // Filters both question and answer text against the query, then drops
  // any category left with zero matching items — so empty section headers
  // never show up while searching.
  const filteredCategories = useMemo(() => {
    if (!isSearching) return categories;

    return categories
      .map((category) => ({
        ...category,
        items: category.items.filter(
          (item) =>
            item.question.toLowerCase().includes(trimmedQuery) ||
            item.answer.toLowerCase().includes(trimmedQuery),
        ),
      }))
      .filter((category) => category.items.length > 0);
  }, [categories, isSearching, trimmedQuery]);

  const totalMatches = useMemo(
    () => filteredCategories.reduce((sum, c) => sum + c.items.length, 0),
    [filteredCategories],
  );

  const toggleFaq = (key: string) => {
    if (!reduceMotion) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }

    setExpandedKeys((prev) => {
      const next = new Set(prev);

      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }

      return next;
    });
  };

  const handleClearSearch = () => {
    if (!reduceMotion) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }

    setSearchQuery("");
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + verticalScale(6),
          paddingBottom: bottomClearance + verticalScale(48),
        },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.6}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Back to Help and Support"
          accessibilityHint="Returns to the previous screen"
        >
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1A2230" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Help center</Text>
          <Text style={styles.headerSubtitle}>Frequently asked questions</Text>
        </View>
      </View>

      {/* Search bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={moderateScale(18)} color="#8892A2" />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search help topics..."
          placeholderTextColor="#A3ADBB"
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityRole="search"
          accessibilityLabel="Search help topics"
          accessibilityHint="Enter a question or topic to filter frequently asked questions"
        />
        {isSearching && (
          <TouchableOpacity
            onPress={handleClearSearch}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Clear help search"
          >
            <Ionicons name="close-circle" size={moderateScale(18)} color="#B8BEC8" />
          </TouchableOpacity>
        )}
      </View>

      {isSearching && (
        <Text style={styles.resultsCount}>
          {`${totalMatches} ${totalMatches === 1 ? "result" : "results"} for "${searchQuery.trim()}"`}
        </Text>
      )}

      {/* No results state */}
      {isSearching && filteredCategories.length === 0 && (
        <View style={[styles.card, styles.emptyState]}>
          <Ionicons name="search-outline" size={moderateScale(26)} color="#B8BEC8" />
          <Text style={styles.emptyStateTitle}>No results found</Text>
          <Text style={styles.emptyStateBody}>
            Try a different search term, or contact support below.
          </Text>
        </View>
      )}

      {/* Categorized FAQ cards. While searching, every visible item is
          force-expanded (isSearching || expandedKeys.has(key)) so matches
          are readable immediately without an extra tap. */}
      {filteredCategories.map((category) => (
        <View key={category.key} style={styles.categoryWrap}>
          <Text style={styles.sectionLabel}>{toSentenceCase(category.title)}</Text>
          <View style={styles.card}>
            {category.items.map((faq, i) => {
              const isExpanded = isSearching || expandedKeys.has(faq.key);
              const isLast = i === category.items.length - 1;

              return (
                <TouchableOpacity
                  key={faq.key}
                  style={[styles.faqItem, !isLast && styles.faqItemBorder]}
                  activeOpacity={0.6}
                  onPress={() => toggleFaq(faq.key)}
                  disabled={isSearching}
                  accessibilityRole="button"
                  accessibilityLabel={faq.question}
                  accessibilityHint={
                    isSearching
                      ? undefined
                      : `${isExpanded ? "Collapse" : "Expand"} answer`
                  }
                  accessibilityState={{ expanded: isExpanded, disabled: isSearching }}
                >
                  <View style={styles.faqTop}>
                    <Text style={styles.faqQuestion}>{faq.question}</Text>
                    {!isSearching && (
                      <Ionicons
                        name={isExpanded ? "chevron-up" : "chevron-down"}
                        size={moderateScale(16)}
                        color="#B8BEC8"
                      />
                    )}
                  </View>

                  {isExpanded && (
                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}

      {/* Still stuck banner */}
      <TouchableOpacity
        style={[styles.card, styles.banner]}
        onPress={onContactSupport}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Contact support"
        accessibilityHint="Opens support options"
      >
        <View style={styles.bannerIconWrap}>
          <Ionicons name="chatbubble-outline" size={moderateScale(16)} color={ACCENT} />
        </View>
        <View style={styles.bannerTextWrap}>
          <Text style={styles.bannerTitle}>Still stuck?</Text>
          <Text style={styles.bannerBody}>
            Contact support and our team will respond within one business day.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={moderateScale(16)} color="#B8BEC8" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#EAF0F8" },
  content: { paddingHorizontal: scale(16) },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(10),
    marginBottom: verticalScale(6),
  },
  backButton: {
    width: scale(32),
    height: scale(32),
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(8),
  },
  headerTitle: { fontSize: moderateScale(16), fontWeight: "700", color: "#1A2230" },
  headerSubtitle: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(2),
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    overflow: "hidden",
  },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(10),
    marginBottom: verticalScale(4),
    gap: scale(8),
  },
  searchInput: {
    flex: 1,
    fontSize: moderateScale(13),
    color: "#1A2230",
    padding: 0,
  },
  resultsCount: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(8),
    marginLeft: scale(4),
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: verticalScale(28),
    marginTop: verticalScale(16),
  },
  emptyStateTitle: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#1A2230",
    marginTop: verticalScale(10),
  },
  emptyStateBody: {
    fontSize: moderateScale(11),
    color: "#6B7A90",
    marginTop: verticalScale(4),
    textAlign: "center",
    paddingHorizontal: scale(24),
  },

  categoryWrap: { marginTop: verticalScale(16) },
  sectionLabel: {
    fontSize: moderateScale(11),
    fontWeight: "500",
    color: "#6B7A90",
    marginLeft: scale(4),
    marginBottom: verticalScale(6),
  },

faqItem: {
  paddingVertical: verticalScale(16),
  paddingHorizontal: scale(18),
},
  faqItemBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E3E8EF",
  },
  faqTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  faqQuestion: {
    flex: 1,
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#1A2230",
    marginRight: scale(8),
  },
  faqAnswer: {
    fontSize: moderateScale(11.5),
    lineHeight: moderateScale(17),
    color: "#6B7A90",
    marginTop: verticalScale(8),
  },

  banner: {
    flexDirection: "row",
    alignItems: "center",
    padding: scale(14),
    marginTop: verticalScale(20),
    marginBottom: verticalScale(34),
  },
  bannerIconWrap: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(12),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  bannerTextWrap: { flex: 1, paddingRight: scale(8) },
  bannerTitle: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    color: "#1A2230",
    marginBottom: verticalScale(2),
  },
  bannerBody: {
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
    color: "#6B7A90",
  },
});