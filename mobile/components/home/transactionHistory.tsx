import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

import { Receipt } from "../reward/walletHistory";
import type { RedemptionResult, RedemptionStatus } from "../../types/rewards";

// TYPES
type TransactionTab = "deposit" | "reward";

type StatusFilter = "all" | RedemptionStatus;

type DateFilter = "30" | "90" | "all";

interface TransactionHistoryProps {
  history: RedemptionResult[];
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

type HistoryRow =
  | {
      type: "month";
      id: string;
      month: string;
      total: number;
    }
  | {
      type: "item";
      id: string;
      transaction: RedemptionResult;
    };

// COLORS
const NAVY = "#2F5D8A";
const INK = "#1A2230";
const MUTED = "#6B7A90";
const BORDER = "#DDE4EE";
const BACKGROUND = "#EAF0F8";
const WHITE = "#FFFFFF";

// FILTER OPTIONS
const statusOptions: {
  label: string;
  value: StatusFilter;
}[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending_pickup" },
  { label: "Completed", value: "collected" },
  { label: "Expired", value: "expired" },
  { label: "Cancelled", value: "cancelled" },
];

const dateOptions: {
  label: string;
  value: DateFilter;
}[] = [
  { label: "Last 30 days", value: "30" },
  { label: "Last 90 days", value: "90" },
  { label: "All time", value: "all" },
];

// HELPERS
function getPoints(item: RedemptionResult): number {
  if (item.items?.length) {
    return item.items.reduce(
      (sum, line) => sum + line.quantity * line.points,
      0,
    );
  }

  return item.reward.points;
}

function formatDate(date: string): string {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return date;
  }

  return value.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatMonth(date: string): string {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Unknown date";
  }

  return value.toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

function getRewardTitle(transaction: RedemptionResult): string {
  if (transaction.items?.length) {
    const first = transaction.items[0];
    const title = first.title.replace(/\n/g, " ");

    if (transaction.items.length > 1) {
      return `${title} +${transaction.items.length - 1} more`;
    }

    return title;
  }

  return transaction.reward.title.replace(/\n/g, " ");
}

function getStatusLabel(status: RedemptionStatus): string {
  switch (status) {
    case "pending_pickup":
      return "Pending Pickup";
    case "collected":
      return "Completed";
    case "expired":
      return "Expired";
    case "cancelled":
      return "Cancelled";
    default:
      return String(status).replace(/_/g, " ");
  }
}

// MAIN COMPONENT
export default function TransactionHistory({
  history,
  loading = false,
  refreshing = false,
  onRefresh,
}: TransactionHistoryProps) {
  // All hooks must be inside the component.
  const [activeTab, setActiveTab] = useState<TransactionTab>("reward");

  const [selected, setSelected] = useState<RedemptionResult | null>(null);

  const [dateFilter, setDateFilter] = useState<DateFilter>("30");

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [activeMenu, setActiveMenu] = useState<"date" | "status" | null>(null);

  const handleTabChange = (tab: TransactionTab) => {
    setActiveTab(tab);
    setActiveMenu(null);
  };

  const handleDateFilterChange = (value: DateFilter) => {
    setDateFilter(value);
    setActiveMenu(null);
  };

  const handleStatusFilterChange = (value: StatusFilter) => {
    setStatusFilter(value);
    setActiveMenu(null);
  };

  // REWARD TRANSACTION FILTERING
  // Uses the latest transaction as the reference date.
  // When a current timestamp is supplied by the API or
  // route screen, this can become a true rolling date filter.
  const filtered = useMemo(() => {
    const timestamps = history
      .map((item) => new Date(item.redeemedAt).getTime())
      .filter(Number.isFinite);

    const latestTimestamp =
      timestamps.length > 0 ? Math.max(...timestamps) : null;

    return [...history]
      .filter((item) => {
        if (statusFilter !== "all" && item.status !== statusFilter) {
          return false;
        }

        if (dateFilter !== "all") {
          const timestamp = new Date(item.redeemedAt).getTime();

          if (!Number.isFinite(timestamp) || latestTimestamp === null) {
            return false;
          }

          const cutoff =
            latestTimestamp - Number(dateFilter) * 24 * 60 * 60 * 1000;

          if (timestamp < cutoff || timestamp > latestTimestamp) {
            return false;
          }
        }

        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.redeemedAt).getTime() - new Date(a.redeemedAt).getTime(),
      );
  }, [history, dateFilter, statusFilter]);

  // MONTHLY GROUPING
  const rows = useMemo(() => {
    const output: HistoryRow[] = [];
    let previousMonth = "";

    for (const transaction of filtered) {
      const month = formatMonth(transaction.redeemedAt);

      if (month !== previousMonth) {
        previousMonth = month;

        const total = filtered
          .filter((item) => formatMonth(item.redeemedAt) === month)
          .reduce((sum, item) => sum + getPoints(item), 0);

        output.push({
          type: "month",
          id: `month-${month}`,
          month,
          total,
        });
      }

      output.push({
        type: "item",
        id: `transaction-${transaction.id}`,
        transaction,
      });
    }

    return output;
  }, [filtered]);

  const currentDateLabel =
    dateOptions.find((option) => option.value === dateFilter)?.label ??
    "Last 30 days";

  const currentStatusLabel =
    statusOptions.find((option) => option.value === statusFilter)?.label ??
    "Status";

  const isDeposit = activeTab === "deposit";

  return (
    <View style={styles.container}>
      {/* TRANSACTION TABS */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={styles.tab}
          activeOpacity={0.8}
          onPress={() => handleTabChange("deposit")}
        >
          <Text style={[styles.tabText, isDeposit && styles.activeTabText]}>
            Deposit Transaction
          </Text>

          {isDeposit && <View style={styles.activeIndicator} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tab}
          activeOpacity={0.8}
          onPress={() => handleTabChange("reward")}
        >
          <Text style={[styles.tabText, !isDeposit && styles.activeTabText]}>
            Reward Transaction
          </Text>

          {!isDeposit && <View style={styles.activeIndicator} />}
        </TouchableOpacity>
      </View>

      {/* FILTER BAR WITH ATTACHED DROPDOWNS */}
      <View style={styles.filterContainer}>
        <View style={styles.filters}>
          {/* DATE FILTER */}
          <View style={styles.filterColumn}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                activeMenu === "date" && styles.activeFilterButton,
              ]}
              activeOpacity={0.7}
              onPress={() =>
                setActiveMenu(activeMenu === "date" ? null : "date")
              }
            >
              <Text style={styles.filterText}>{currentDateLabel}</Text>

              <Ionicons
                name={activeMenu === "date" ? "chevron-up" : "chevron-down"}
                size={moderateScale(15)}
                color={INK}
              />
            </TouchableOpacity>

            {activeMenu === "date" && (
              <View style={styles.dateDropdown}>
                {dateOptions.map((option, index) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.menuItem,
                      index !== dateOptions.length - 1 && styles.menuItemBorder,
                    ]}
                    onPress={() => handleDateFilterChange(option.value)}
                  >
                    <Text style={styles.menuText}>{option.label}</Text>

                    {dateFilter === option.value && (
                      <Ionicons
                        name="checkmark"
                        size={moderateScale(17)}
                        color={NAVY}
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.divider} />

          {/* STATUS FILTER */}
          <View style={styles.filterColumn}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                activeMenu === "status" && styles.activeFilterButton,
                isDeposit && styles.disabledFilter,
              ]}
              disabled={isDeposit}
              activeOpacity={0.7}
              onPress={() =>
                setActiveMenu(activeMenu === "status" ? null : "status")
              }
            >
              <Text style={styles.filterText}>
                {isDeposit ? "Status" : currentStatusLabel}
              </Text>

              <Ionicons
                name={activeMenu === "status" ? "chevron-up" : "chevron-down"}
                size={moderateScale(15)}
                color={INK}
              />
            </TouchableOpacity>

            {activeMenu === "status" && (
              <View style={styles.statusDropdown}>
                {statusOptions.map((option, index) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.menuItem,
                      index !== statusOptions.length - 1 &&
                        styles.menuItemBorder,
                    ]}
                    onPress={() => handleStatusFilterChange(option.value)}
                  >
                    <Text style={styles.menuText}>{option.label}</Text>

                    {statusFilter === option.value && (
                      <Ionicons
                        name="checkmark"
                        size={moderateScale(17)}
                        color={NAVY}
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>
      </View>

      {/* TRANSACTION LIST */}
      <FlatList
        data={isDeposit ? [] : rows}
        keyExtractor={(row) => row.id}
        refreshing={isDeposit ? false : refreshing}
        onRefresh={isDeposit ? undefined : onRefresh}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIconBox}>
              <Ionicons
                name={isDeposit ? "leaf-outline" : "receipt-outline"}
                size={moderateScale(36)}
                color={NAVY}
              />
            </View>

            <Text style={styles.emptyTitle}>
              {isDeposit
                ? "No deposit history yet"
                : loading
                  ? "Loading transactions..."
                  : "No reward transactions found"}
            </Text>

            <Text style={styles.emptySubtitle}>
              {isDeposit
                ? "Your recycling deposits and earned Eco Points will appear here once deposit tracking is available."
                : "Your redeemed rewards will appear here."}
            </Text>
          </View>
        }
        renderItem={({ item: row }) => {
          // MONTH HEADER
          if (row.type === "month") {
            return (
              <View style={styles.monthHeader}>
                <Text style={styles.monthTitle}>{row.month}</Text>

                <View style={styles.monthSummary}>
                  <Text style={styles.summaryLabel} numberOfLines={1}>
                    Outgoing:{" "}
                    <Text style={styles.monthTotal}>
                      {row.total.toLocaleString()} pts
                    </Text>
                  </Text>
                </View>
              </View>
            );
          }

          // REWARD TRANSACTION
          const transaction = row.transaction;

          const first = transaction.items?.[0] ?? transaction.reward;

          const points = getPoints(transaction);

          const title = getRewardTitle(transaction);

          return (
            <TouchableOpacity
              style={styles.transaction}
              activeOpacity={0.75}
              onPress={() => setSelected(transaction)}
            >
              {/* REWARD IMAGE */}
              <View style={styles.imageBox}>
                {first.image ? (
                  <Image
                    source={{
                      uri: first.image,
                    }}
                    style={styles.image}
                    resizeMode="contain"
                  />
                ) : first.icon ? (
                  <Text style={styles.emoji}>{first.icon}</Text>
                ) : (
                  <Ionicons
                    name="gift-outline"
                    size={moderateScale(24)}
                    color={NAVY}
                  />
                )}
              </View>

              {/* DETAILS */}
              <View style={styles.info}>
                <Text style={styles.itemTitle} numberOfLines={2}>
                  {title}
                </Text>

                <Text style={styles.itemStatus}>
                  {getStatusLabel(transaction.status)}
                </Text>

                <Text style={styles.date}>
                  {formatDate(transaction.redeemedAt)}
                </Text>
              </View>

              {/* POINTS */}
              <Text style={styles.points}>-{points.toLocaleString()} pts</Text>
            </TouchableOpacity>
          );
        }}
      />

      {/* RECEIPT MODAL */}
      <Receipt
        visible={selected !== null}
        result={selected}
        onClose={() => setSelected(null)}
      />
    </View>
  );
}

// STYLES

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  // TRANSACTION TABS
  tabs: {
    flexDirection: "row",
    backgroundColor: WHITE,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: BORDER,
    paddingHorizontal: scale(12),
  },

  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: verticalScale(17),
    paddingBottom: verticalScale(15),
    position: "relative",
  },

  tabText: {
    fontFamily: "Inter_500Medium",
    fontSize: moderateScale(12),
    color: MUTED,
    textAlign: "center",
  },

  activeTabText: {
    fontFamily: "Inter_700Bold",
    color: NAVY,
  },

  activeIndicator: {
    position: "absolute",
    bottom: 0,
    left: "14%",
    right: "14%",
    height: verticalScale(3),
    backgroundColor: NAVY,
    borderTopLeftRadius: scale(4),
    borderTopRightRadius: scale(4),
  },

  // FILTER SECTION
  filterContainer: {
    position: "relative",
    zIndex: 100,
    elevation: 100,
    backgroundColor: WHITE,
  },

  filters: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: WHITE,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: BORDER,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(10),
  },

  filterColumn: {
    flex: 1,
    position: "relative",
  },

  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: scale(8),
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(5),
  },

  activeFilterButton: {
    backgroundColor: "#F0F5FB",
    borderTopLeftRadius: scale(8),
    borderTopRightRadius: scale(8),
  },

  disabledFilter: {
    opacity: 0.45,
  },

  filterText: {
    fontFamily: "Inter_500Medium",
    fontSize: moderateScale(12),
    color: INK,
  },

  divider: {
    height: verticalScale(23),
    width: StyleSheet.hairlineWidth,
    backgroundColor: BORDER,
  },

  dateDropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: WHITE,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: BORDER,
    borderTopWidth: 0,
    borderBottomLeftRadius: scale(10),
    borderBottomRightRadius: scale(10),
    paddingHorizontal: scale(10),
    zIndex: 200,
    elevation: 12,
  },

  statusDropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: WHITE,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: BORDER,
    borderTopWidth: 0,
    borderBottomLeftRadius: scale(10),
    borderBottomRightRadius: scale(10),
    paddingHorizontal: scale(10),
    zIndex: 200,
    elevation: 12,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: verticalScale(43),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(5),
  },

  menuItemBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E3E8EF",
  },

  menuText: {
    flexShrink: 1,
    fontFamily: "Inter_500Medium",
    fontSize: moderateScale(11),
    color: INK,
  },
  // LIST
  list: {
    flexGrow: 1,
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(40),
  },

  // MONTH HEADER
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(16),

    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(14),

    marginTop: 0,
    minHeight: 0,
  },

  monthTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(13),
    color: INK,
  },

  monthSummary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    flexShrink: 1,
  },

  summaryLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: moderateScale(11),
    color: MUTED,
  },

  monthTotal: {
    fontFamily: "Inter_600SemiBold",
    fontSize: moderateScale(11),
    color: NAVY,
  },
  // TRANSACTION CARDS
  transaction: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#FFFFFF",

    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16),

    gap: scale(12),

    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E3E8EF",

    // No individual card borders
    borderRadius: 0,
    marginBottom: 0,
  },

  // REWARD IMAGE
  imageBox: {
    width: scale(46),
    height: scale(46),
    borderRadius: scale(23),

    backgroundColor: "#F0F4F9",

    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  emoji: {
    fontSize: moderateScale(25),
  },

  // TRANSACTION DETAILS
  info: {
    flex: 1,
    minWidth: 0,
  },

  itemTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: moderateScale(12),
    color: INK,
  },

  itemStatus: {
    fontFamily: "Inter_500Medium",
    fontSize: moderateScale(10),
    color: NAVY,
    marginTop: verticalScale(5),
  },

  date: {
    fontFamily: "Inter_400Regular",
    fontSize: moderateScale(10),
    color: MUTED,
    marginTop: verticalScale(5),
  },

  points: {
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(12),
    color: INK,
    textAlign: "right",
  },

  // EMPTY STATE
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: WHITE,
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: BORDER,
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(45),
    marginTop: verticalScale(12),
  },

  emptyIconBox: {
    width: scale(76),
    height: scale(76),
    borderRadius: scale(38),
    backgroundColor: "#DCE6F4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(16),
  },

  emptyTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: moderateScale(15),
    color: INK,
    textAlign: "center",
  },

  emptySubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: moderateScale(11),
    color: MUTED,
    textAlign: "center",
    lineHeight: moderateScale(18),
    marginTop: verticalScale(8),
  },
});
