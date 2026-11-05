

import React, { useMemo, useState } from "react";

import {

  View,

  Text,

  StyleSheet,

  TouchableOpacity,

  ActivityIndicator,

  Image,

} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {

  scale,

  verticalScale,

  moderateScale,

} from "react-native-size-matters";

import type {

  RedemptionResult,

  RedemptionStatus,

} from "../../types/rewards";

import { Receipt } from "../reward/walletHistory";

import { typography } from "../../utils/typography";

const NAVY = "#2F5D8A";

const INK = "#1A2230";

const MUTED = "#6B7A90";

const BORDER = "#DDE4EE";

const MAX_ITEMS = 3;

const STATUS: Record<

  RedemptionStatus,

  {

    label: string;

    color: string;

    bg: string;

    icon: keyof typeof Ionicons.glyphMap;

  }

> = {

  pending_pickup: {

    label: "Pending pickup",

    color: NAVY,

    bg: "#E6EFF9",

    icon: "time-outline",

  },

  collected: {

    label: "Completed",

    color: "#287954",

    bg: "#E7F5ED",

    icon: "checkmark-circle-outline",

  },

  expired: {

    label: "Expired",

    color: "#667085",

    bg: "#EEF0F3",

    icon: "hourglass-outline",

  },

  cancelled: {

    label: "Cancelled",

    color: "#B45353",

    bg: "#FBEAEA",

    icon: "close-circle-outline",

  },

};

const formatDate = (iso: string) => {

  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {

    return iso;

  }

  return date.toLocaleDateString(undefined, {

    month: "short",

    day: "numeric",

    year: "numeric",

  });

};

const getRewardTitle = (item: RedemptionResult) => {

  const lines = item.items ?? [];

  if (lines.length > 0) {

    const firstName = lines[0].title

      .replace(/\n/g, " ")

      .trim();

    return lines.length > 1

      ? `${firstName} +${lines.length - 1} more`

      : firstName;

  }

  return item.reward.title

    .replace(/\n/g, " ")

    .trim();

};

const getPoints = (item: RedemptionResult) => {

  const lines = item.items ?? [];

  if (lines.length > 0) {

    return lines.reduce(

      (total, line) =>

        total + line.quantity * line.points,

      0,

    );

  }

  return item.reward.points;

};

interface RecentTransactionProps {

  history?: RedemptionResult[];

  loading?: boolean;

  onViewAll?: () => void;

  onItemPress?: (item: RedemptionResult) => void;

}

export default function RecentTransaction({

  history = [],

  loading = false,

  onViewAll,

  onItemPress,

}: RecentTransactionProps) {

  const [selected, setSelected] =

    useState<RedemptionResult | null>(null);

  const recent = useMemo(() => {

    return [...history]

      .sort(

        (a, b) =>

          new Date(b.redeemedAt).getTime() -

          new Date(a.redeemedAt).getTime(),

      )

      .slice(0, MAX_ITEMS);

  }, [history]);

  // Open receipt without navigating away

  const handleTransactionPress = (

    item: RedemptionResult,

  ) => {

    setSelected(item);

  };

  // Close receipt

  const handleCloseReceipt = () => {

    setSelected(null);

  };

  return (

    <>

      <View style={styles.container}>

        {/* HEADER */}

        <View style={styles.header}>

          <Text style={styles.title}>

           Transaction History

          </Text>

          <TouchableOpacity

            onPress={onViewAll}

            disabled={!onViewAll}

            style={styles.viewAllButton}

            accessibilityRole="button"

            accessibilityLabel="View all transactions"

          >

            <Text style={styles.viewAll}>

              View all

            </Text>

            <Ionicons

              name="chevron-forward"

              size={moderateScale(14)}

              color="#6FA8DC"

            />

          </TouchableOpacity>

        </View>

        {/* LOADING / EMPTY STATE */}

        {loading && recent.length === 0 ? (

          <View style={styles.empty}>

            <ActivityIndicator color={NAVY} />

          </View>

        ) : recent.length === 0 ? (

          <View style={styles.empty}>

            <Ionicons

              name="receipt-outline"

              size={moderateScale(30)}

              color={NAVY}

            />

            <Text style={styles.emptyTitle}>

              No redemptions yet

            </Text>

            <Text style={styles.emptyText}>

              Your redeemed rewards will appear here.

            </Text>

          </View>

        ) : (

          <View style={styles.list}>

            {recent.map((item) => {

              const meta = STATUS[item.status];

              const first =

                item.items?.[0] ?? item.reward;

              const title = getRewardTitle(item);

              const points = getPoints(item);

              return (

                <TouchableOpacity

                  key={item.id}

                  style={[styles.card, item.status === "cancelled" && styles.cancelledCard]}

                  activeOpacity={0.75}

                  onPress={() =>

                    handleTransactionPress(item)

                  }

                  accessibilityRole="button"

                  accessibilityLabel={`View receipt for ${title}, ${meta.label}, ${points} points`}

                >

                  <View style={styles.transactionContent}>
                  {/* REWARD IMAGE */}

                  <View style={styles.imageContainer}>

                    {first.image ? (

                      <Image

                        source={{ uri: first.image }}

                        style={styles.rewardImage}

                        resizeMode="contain"

                      />

                    ) : first.icon ? (

                      <Text style={styles.emoji}>

                        {first.icon}

                      </Text>

                    ) : (

                      <Ionicons

                        name="gift-outline"

                        size={moderateScale(25)}

                        color={NAVY}

                      />

                    )}

                  </View>

                  {/* REWARD INFORMATION */}

                  <View style={styles.middleSection}>

                    <Text

                      style={styles.rewardName}

                      numberOfLines={2}

                      ellipsizeMode="tail"

                    >

                      {title}

                    </Text>

                    <Text style={styles.date}>

                      {formatDate(item.redeemedAt)}

                    </Text>

                    {/* STATUS BADGE */}

                    <View

                      style={[

                        styles.statusBadge,

                        {

                          backgroundColor: meta.bg,

                        },

                      ]}

                    >

                      <Ionicons

                        name={meta.icon}

                        size={moderateScale(11)}

                        color={meta.color}

                      />

                      <Text

                        style={[

                          styles.statusText,

                          {

                            color: meta.color,

                          },

                        ]}

                      >

                        {meta.label}

                      </Text>

                    </View>

                  </View>

                  {/* POINTS AND ARROW */}

                  <View style={styles.rightSection}>

                    <Text

                      style={styles.points}

                      numberOfLines={1}

                    >

                      -{points.toLocaleString()} pts

                    </Text>

                    <Ionicons

                      name="chevron-forward"

                      size={moderateScale(19)}

                      color={NAVY}

                    />

                  </View>

                </View>
                  {item.status === "cancelled" && (
                    <View style={styles.refundSection}>
                      <View style={styles.refundLabel}>
                        <Ionicons name="checkmark-circle-outline" size={moderateScale(15)} color="#287954" />
                        <Text style={styles.refundText}>Points refunded</Text>
                      </View>
                      <Text style={styles.refundAmount}>+{points.toLocaleString()} pts</Text>
                    </View>
                  )}
                </TouchableOpacity>

              );

            })}

          </View>

        )}

      </View>

      {/* TRANSACTION RECEIPT BOTTOM SHEET */}

      <Receipt

        visible={selected !== null}

        result={selected}

        onClose={handleCloseReceipt}

      />

    </>

  );

}

const styles = StyleSheet.create({

  container: {

    marginHorizontal: scale(16),

    marginTop: verticalScale(16),

    marginBottom: verticalScale(50),

  },

  header: {

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    marginBottom: verticalScale(14),

  },

  title: {

    fontSize: moderateScale(20),

    color: INK,

    fontFamily: "Inter_700Bold",

  },

  viewAllButton: {

    flexDirection: "row",

    alignItems: "center",

    gap: scale(3),

    minHeight: 44,

    paddingLeft: scale(8),

  },

  viewAll: {

    fontSize: moderateScale(13),

    color: "#6FA8DC",

    fontFamily: "Inter_500Medium",

  },

  list: {

    gap: verticalScale(10),

  },

  cancelledCard: { flexDirection: "column", alignItems: "stretch" },
  transactionContent: { flexDirection: "row", alignItems: "center", width: "100%" },
  refundSection: {
    width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    marginTop: verticalScale(12), paddingTop: verticalScale(12),
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#DDE4EE",
  },
  refundLabel: { flexDirection: "row", alignItems: "center", gap: scale(6) },
  refundText: { fontFamily: "Inter_600SemiBold", fontSize: moderateScale(11), color: "#287954" },
  refundAmount: { fontFamily: "Inter_700Bold", fontSize: moderateScale(12), color: "#287954" },
  card: {

    flexDirection: "row",

    alignItems: "center",

    backgroundColor: "#FFFFFF",

    borderRadius: moderateScale(12),

    borderWidth: 1,

    borderColor: BORDER,

    paddingHorizontal: scale(12),

    paddingVertical: verticalScale(13),

    shadowColor: "#1A2230",

    shadowOffset: {

      width: 0,

      height: 3,

    },

    shadowOpacity: 0.05,

    shadowRadius: 8,

    elevation: 2,

  },

  imageContainer: {

    width: scale(58),

    height: scale(58),

    borderRadius: moderateScale(12),

backgroundColor: "transparent",

    alignItems: "center",

    justifyContent: "center",

    overflow: "hidden",

    marginRight: scale(11),

  },

  rewardImage: {

    width: "88%",

    height: "88%",

  },

  emoji: {

    fontSize: moderateScale(29),

  },

  middleSection: {

    flex: 1,

    minWidth: 0,

    justifyContent: "center",

  },

  rewardName: {

    fontSize: moderateScale(12),

    lineHeight: moderateScale(17),

    color: INK,

    fontFamily: "Inter_700Bold",

  },

  date: {

    fontSize: moderateScale(10),

    color: MUTED,

    fontFamily: "Inter_400Regular",

    marginTop: verticalScale(4),

  },

  statusBadge: {

    flexDirection: "row",

    alignItems: "center",

    alignSelf: "flex-start",

    gap: scale(4),

    paddingHorizontal: scale(8),

    paddingVertical: verticalScale(4),

    borderRadius: moderateScale(7),

    marginTop: verticalScale(7),

  },

  statusText: {

    fontSize: moderateScale(9),

    fontFamily: "Inter_600SemiBold",

  },

  rightSection: {

    alignItems: "flex-end",

    justifyContent: "space-between",

    alignSelf: "stretch",

    paddingVertical: verticalScale(5),

    marginLeft: scale(8),

    minWidth: scale(56),

  },

  points: {

    fontSize: moderateScale(12),

    color: NAVY,

    fontFamily: "Inter_700Bold",

  },

  empty: {

    backgroundColor: "#FFFFFF",

    borderRadius: moderateScale(12),

    padding: moderateScale(24),

    alignItems: "center",

    borderWidth: 1,

    borderColor: BORDER,

  },

  emptyTitle: {

    marginTop: verticalScale(10),

    fontSize: moderateScale(14),

    color: INK,

    fontFamily: "Inter_700Bold",

  },

  emptyText: {

    marginTop: verticalScale(5),

    fontSize: moderateScale(11),

    color: MUTED,

    fontFamily: "Inter_400Regular",

    textAlign: "center",

  },

});
