import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Ionicons from "@expo/vector-icons/Ionicons";

import {
  PROBLEM_TYPE_LABELS,
  TICKET_STATUS_LABELS,
  type SupportTicket,
  type TicketStatus,
} from "../../../lib/support";

const ACCENT = "#2F5D8A";

const STATUS_COLORS: Record<TicketStatus, { bg: string; fg: string }> = {
  open: { bg: "#FFF4E0", fg: "#9A6200" },
  in_progress: { bg: "#E6EEF8", fg: ACCENT },
  resolved: { bg: "#E3F5EA", fg: "#1F7A45" },
  closed: { bg: "#EEF0F3", fg: "#5B6472" },
};

function formatDate(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? "Unknown date"
    : date.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
}

// Loads on every focus so status changes made by staff show up when returning.
function useLoad<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setError(null);
      loader()
        .then((result) => active && setData(result))
        .catch((err: unknown) => {
          if (active) setError(err instanceof Error ? err.message : "Something went wrong.");
        });
      return () => {
        active = false;
      };
    }, [loader]),
  );

  return { data, error };
}

function StatusBadge({ status }: { status: TicketStatus }) {
  const colors = STATUS_COLORS[status] ?? STATUS_COLORS.closed;
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.badgeText, { color: colors.fg }]}>
        {TICKET_STATUS_LABELS[status] ?? status}
      </Text>
    </View>
  );
}

function Shell({
  title,
  subtitle,
  onBack,
  children,
}: {
  title: string;
  subtitle: string;
  onBack?: () => void;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + verticalScale(6), paddingBottom: insets.bottom + verticalScale(48) },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.6}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={moderateScale(20)} color="#1A2230" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSubtitle}>{subtitle}</Text>
        </View>
      </View>
      {children}
    </ScrollView>
  );
}

function StateMessage({ error, loading }: { error: string | null; loading: boolean }) {
  if (error) {
    return (
      <Text style={styles.errorText} accessibilityRole="alert">
        {error}
      </Text>
    );
  }
  if (loading) return <ActivityIndicator color={ACCENT} style={styles.loader} />;
  return null;
}

export function SupportTicketsScreen({
  loadTickets,
  onBack,
  onOpenTicket,
}: {
  loadTickets: () => Promise<SupportTicket[]>;
  onBack?: () => void;
  onOpenTicket: (id: string) => void;
}) {
  const { data: tickets, error } = useLoad(loadTickets);

  return (
    <Shell title="My support tickets" subtitle="Tickets you've sent to CEMO support" onBack={onBack}>
      <StateMessage error={error} loading={!tickets} />
      {tickets && tickets.length === 0 && (
        <Text style={styles.emptyText}>You haven't submitted any support tickets yet.</Text>
      )}
      {tickets && tickets.length > 0 && (
        <View style={styles.card}>
          {tickets.map((ticket, i) => (
            <TouchableOpacity
              key={ticket.id}
              style={[styles.row, i < tickets.length - 1 && styles.rowBorder]}
              onPress={() => onOpenTicket(ticket.id)}
              activeOpacity={0.6}
              accessibilityRole="button"
              accessibilityLabel={`${PROBLEM_TYPE_LABELS[ticket.problemType]} ticket, ${TICKET_STATUS_LABELS[ticket.status]}`}
            >
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{PROBLEM_TYPE_LABELS[ticket.problemType] ?? ticket.problemType}</Text>
                <Text style={styles.rowPreview} numberOfLines={1}>
                  {ticket.message}
                </Text>
                <Text style={styles.rowDate}>{formatDate(ticket.createdAt)}</Text>
              </View>
              <StatusBadge status={ticket.status} />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </Shell>
  );
}

export function SupportTicketDetailScreen({
  loadTicket,
  onBack,
}: {
  loadTicket: () => Promise<SupportTicket>;
  onBack?: () => void;
}) {
  const { data: ticket, error } = useLoad(loadTicket);

  return (
    <Shell title="Support ticket" subtitle="Replies are sent to your email" onBack={onBack}>
      <StateMessage error={error} loading={!ticket} />
      {ticket && (
        <View style={[styles.card, styles.detailCard]}>
          <View style={styles.detailHeader}>
            <Text style={styles.rowTitle}>{PROBLEM_TYPE_LABELS[ticket.problemType] ?? ticket.problemType}</Text>
            <StatusBadge status={ticket.status} />
          </View>
          <Text style={styles.rowDate}>Submitted {formatDate(ticket.createdAt)}</Text>
          <Text style={styles.message}>{ticket.message}</Text>
          {ticket.attachmentUrl && (
            <Image
              source={{ uri: ticket.attachmentUrl }}
              style={styles.attachment}
              resizeMode="contain"
              accessibilityLabel="Attached screenshot"
            />
          )}
        </View>
      )}
    </Shell>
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
  headerSubtitle: { fontSize: moderateScale(11), color: "#6B7A90", marginTop: verticalScale(2) },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: scale(14),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE4EE",
    overflow: "hidden",
  },
  row: { flexDirection: "row", alignItems: "center", padding: scale(14), gap: scale(10) },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#E4E9F0" },
  rowText: { flex: 1 },
  rowTitle: { fontSize: moderateScale(13), fontWeight: "600", color: "#1A2230" },
  rowPreview: { fontSize: moderateScale(12), color: "#3C4350", marginTop: verticalScale(2) },
  rowDate: { fontSize: moderateScale(11), color: "#6B7A90", marginTop: verticalScale(4) },
  badge: { borderRadius: scale(10), paddingHorizontal: scale(8), paddingVertical: verticalScale(3) },
  badgeText: { fontSize: moderateScale(11), fontWeight: "600" },
  detailCard: { padding: scale(16) },
  detailHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  message: { fontSize: moderateScale(13), color: "#1A2230", lineHeight: moderateScale(20), marginTop: verticalScale(12) },
  attachment: {
    width: "100%",
    height: verticalScale(220),
    borderRadius: scale(10),
    marginTop: verticalScale(12),
    backgroundColor: "#F2F5F9",
  },
  emptyText: { fontSize: moderateScale(13), color: "#6B7A90", textAlign: "center", marginTop: verticalScale(32) },
  errorText: { fontSize: moderateScale(13), color: "#B42318", textAlign: "center", marginTop: verticalScale(32) },
  loader: { marginTop: verticalScale(32) },
});
