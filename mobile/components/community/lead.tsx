import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LeaderboardUser } from "./ranks";

import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
// NOTE: add `previousRank?: number` to LeaderboardUser in ./ranks.ts.
// It's what drives the up/down trend arrow on each row. When your backend
// is ready, just have the API return each user's rank from the prior period
// alongside their current rank — no other change needed here.

export type TimeframeTab = "week" | "month" | "all";

type Props = {
  data?: LeaderboardUser[];
  currentUserId?: string; // used to highlight "You" instead of matching by name
  loading?: boolean; // show a spinner while data is being fetched
  refreshing?: boolean; // pull-to-refresh spinner state
  onRefresh?: () => void; // called on pull-to-refresh
  selectedTab?: TimeframeTab; // controlled tab (optional)
  onTabChange?: (tab: TimeframeTab) => void; // called when user switches tabs
  onEndReached?: () => void; // fetch the next page of ranks (rank 6, 7, 8...100+)
  loadingMore?: boolean; // spinner shown at the bottom while the next page loads
  hasMore?: boolean; // false once the backend says there are no more ranks
  tabBarHeight?: number; // height of your bottom tab bar, so "You" clears it (default 0)
  bottomBackgroundColor?: string; // solid color behind the pinned footer + clearance, so list items can't peek through underneath
};

// Fixed row height used by getItemLayout below. Keep in sync with listCard's
// padding (16*2) + smallAvatar height (52) if you resize the row later.
const ROW_HEIGHT = verticalScale(84);

const mockData: LeaderboardUser[] = [
  { id: "1", name: "Lorenz", barangay: "San Isidro", avatar: "", points: 15420, rank: 1, previousRank: 1 },
  { id: "2", name: "Carl", barangay: "Rosario", avatar: "", points: 14890, rank: 2, previousRank: 2 },
  { id: "3", name: "Mark", barangay: "Malanday", avatar: "", points: 13200, rank: 3, previousRank: 3 },
  { id: "4", name: "Chrome Madonan", barangay: "San Isidro", avatar: "", points: 12150, rank: 4, previousRank: 3 },
  { id: "5", name: "Owen Oriel", barangay: "Rosario", avatar: "", points: 11800, rank: 5, previousRank: 6 },
  { id: "6", name: "Lorenz", barangay: "San Isidro", avatar: "", points: 15420, rank: 6, previousRank: 1 },
  { id: "7", name: "Mark", barangay: "Malanday", avatar: "", points: 13200, rank: 7, previousRank: 3 },
  { id: "42", name: "You", barangay: "Brgy. Malanday", avatar: "", points: 2450, rank: 42, previousRank: 45 },
];

const TABS: { key: TimeframeTab; label: string }[] = [
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "all", label: "All Time" },
];

// Podium styling per rank — bar height, badge color, ring color
const PODIUM_CONFIG: Record<
  number,
  {
    barHeight: number;
    badgeColor: string;
    ringColor: string;
    barColor: string;
  }
> = {
  1: {
    barHeight: verticalScale(130),
    badgeColor: "#F5C542",
    ringColor: "#F5C542",
    barColor: "#FDF3D0",
  },
  2: {
    barHeight: verticalScale(95),
    badgeColor: "#A9B4C0",
    ringColor: "#A9B4C0",
    barColor: "#EDEFF2",
  },
  3: {
    barHeight: verticalScale(75),
    badgeColor: "#E0954E",
    ringColor: "#E0954E",
    barColor: "#FBE6D2",
  },
};
// ---------------------------------------------------------------------------
// Trend arrow — compares rank to previousRank. Fully derived, so once real
// previousRank values come from the API, arrows update automatically.
// ---------------------------------------------------------------------------
const TrendIndicator = ({ rank, previousRank }: { rank: number; previousRank?: number }) => {
  if (previousRank == null || previousRank === rank) {
    return <Text style={styles.trendNeutral}>–</Text>;
  }
  const improved = rank < previousRank; // lower rank number = better placement
  return (
    <Text style={improved ? styles.trendUp : styles.trendDown}>
      {improved ? "▲" : "▼"}
    </Text>
  );
};

export default function Leaderboard({
  data = mockData,
  currentUserId = "42",
  loading = false,
  refreshing = false,
  onRefresh,
  selectedTab: controlledTab,
  onTabChange,
  onEndReached,
  loadingMore = false,
  hasMore = true,
  tabBarHeight = 0,
  bottomBackgroundColor = "#FFFFFF",
}: Props) {
  const insets = useSafeAreaInsets();
  // Total space to keep clear at the very bottom of the screen: the phone's
  // own safe area (home indicator on iOS, gesture bar on Android) plus your
  // app's bottom tab bar. This is what stops "You" from being covered.
  const bottomClearance = insets.bottom + tabBarHeight;

  // Measured height of the pinned "You" footer, so the scrollable list can
  // reserve exactly that much space at its own bottom and never render
  // underneath the absolutely-positioned footer.
  const [pinnedHeight, setPinnedHeight] = useState(0);

  const [internalTab, setInternalTab] = useState<TimeframeTab>("week");
  const selectedTab = controlledTab ?? internalTab;

  const handleTabPress = (tab: TimeframeTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  const sorted = useMemo(
    () => [...data].sort((a, b) => a.rank - b.rank),
    [data]
  );

  const topThree = sorted.slice(0, 3);

  // Everyone below the podium, minus the current user (pinned separately below).
  const others = sorted.filter((u) => u.rank > 3 && u.id !== currentUserId);

  // Only pin a footer if the current user exists and isn't already on the podium.
  const currentUser = sorted.find((u) => u.id === currentUserId);
  const showPinnedYou = !!currentUser && currentUser.rank > 3;



  const showGapDots = false;

  const PodiumCard = ({ user }: { user?: LeaderboardUser }) => {
    if (!user) return <View style={styles.podiumSlot} />;
    const config = PODIUM_CONFIG[user.rank] ?? PODIUM_CONFIG[3];

    return (
      <View style={styles.podiumSlot}>
        {user.rank === 1 && <Text style={styles.crown}>👑</Text>}

        <View style={styles.avatarWrap}>
          <Image
            source={{ uri: user.avatar }}
            style={[styles.avatar, { borderColor: config.ringColor }]}
          />
          <View style={[styles.rankCircle, { backgroundColor: config.badgeColor }]}>
            <Text style={styles.rankText}>{user.rank}</Text>
          </View>
        </View>

        <View
          style={[
            styles.podiumBar,
            { height: config.barHeight, backgroundColor: config.barColor },
          ]}
        >
          <Text numberOfLines={1} style={styles.name}>
            {user.name}
          </Text>
          <Text style={styles.points}>{user.points.toLocaleString()}</Text>
        </View>
      </View>
    );
  };

  const RankRow = ({ item }: { item: LeaderboardUser }) => {
    const isYou = item.id === currentUserId;
    return (
      <View style={[styles.listCard, isYou && styles.youCard]}>
        <Text style={[styles.rank, isYou && { color: "#58A6FF" }]}>{item.rank}</Text>

        <Image source={{ uri: item.avatar }} style={styles.smallAvatar} />

        <View style={styles.infoContainer}>
<Text
  style={[styles.listName, isYou && { color: "white" }]}
  numberOfLines={1}
  ellipsizeMode="tail"
>
  {item.name}
</Text>

  <Text
    style={[styles.barangay, isYou && { color: "#bbb" }]}
    numberOfLines={1}
  >
    {item.barangay}
  </Text>
</View>

        <Text style={[styles.listPoints, isYou && { color: "#58A6FF" }]}>
          {item.points.toLocaleString()}
        </Text>

        <View style={styles.trendWrap}>
          <TrendIndicator rank={item.rank} previousRank={item.previousRank} />
        </View>
      </View>
    );
  };

  const renderItem = ({ item }: { item: LeaderboardUser }) => <RankRow item={item} />;

  return (
    <View style={styles.container}>
      <Text
    style={styles.title}
    maxFontSizeMultiplier={1.2}
>Leaderboard</Text>

      <View style={styles.tabs}>
        {TABS.map(({ key, label }) => (
          <TouchableOpacity
            key={key}
            onPress={() => handleTabPress(key)}
            style={[styles.tab, selectedTab === key && styles.activeTab]}
          >
            <Text
  style={[
    styles.tabText,
    selectedTab === key && styles.activeTabText,
  ]}
  maxFontSizeMultiplier={1.3}
>
  {label}
</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.centerFill}>
          <ActivityIndicator size="large" color="#111" />
        </View>
      ) : (
        <>
          <View style={styles.podium}>
            <PodiumCard user={topThree[1]} />
            <PodiumCard user={topThree[0]} />
            <PodiumCard user={topThree[2]} />
          </View>

          <FlatList
            data={others}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            style={styles.list}
            contentContainerStyle={[
              styles.listContent,
              // Reserve exactly the pinned footer's own height at the bottom
              // of the scroll content, so the last real row never renders
              // underneath the absolutely-positioned "You" card.
              { paddingBottom: pinnedHeight || 24 },
            ]}
            // --- Pagination: ask for more once the user nears the bottom ---
            // Fires onEndReached before scrolling all the way to the last
            // pixel. Don't call onEndReached if there's nothing left to load.
            onEndReached={hasMore ? onEndReached : undefined}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              loadingMore ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color="#999" />
                </View>
              ) : null
            }
            // --- Virtualization tuning for 100+ rows ---
            // getItemLayout lets FlatList skip measuring every row, so it can
            // jump straight to any offset (fast initial render + fast scroll).
            getItemLayout={(_, index) => ({
              length: ROW_HEIGHT,
              offset: ROW_HEIGHT * index,
              index,
            })}
            initialNumToRender={12} // enough to fill one screen
            maxToRenderPerBatch={12} // rows rendered per scroll batch
            windowSize={7} // screens kept mounted above/below viewport
            removeClippedSubviews // unmounts off-screen rows on Android
            refreshControl={
              onRefresh ? (
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              ) : undefined
            }
            ListEmptyComponent={
              <View style={styles.centerFill}>
                <Text style={{ color: "#999" }}>No rankings yet.</Text>
              </View>
            }
          />

          {/* Pinned "you" card — absolutely positioned to the bottom of the
              screen, so it's genuinely locked in place: it can't be pushed
              off-screen or scrolled away by anything else on the page,
              including a misbehaving parent ScrollView. bottomBackgroundColor
              covers this whole block (including the clearance padding),
              so the scrollable list behind it can never peek through. */}
          {showPinnedYou && (
            <View
              style={[styles.pinnedOverlay, { backgroundColor: bottomBackgroundColor }]}
              onLayout={(e) => setPinnedHeight(e.nativeEvent.layout.height)}
            >
              <View style={[styles.pinnedWrap, { paddingBottom: bottomClearance + 10 }]}>
                {showGapDots && <Text style={styles.gapDots}>···</Text>}
                <RankRow item={currentUser!} />
              </View>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(18),
    paddingTop: verticalScale(8),

  },

  title: {
    fontSize: moderateScale(30),
    fontWeight: "700",
    marginBottom: verticalScale(18),
    color: "#111",
  },

  tabs: {
    flexDirection: "row",
    marginBottom: verticalScale(24),
  },

  tab: {
    paddingHorizontal: scale(18),
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(30),
    backgroundColor: "#FFFFFF",
    marginRight: scale(10),

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  activeTab: {
    backgroundColor: "#111",
  },

  tabText: {
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#777",
  },

  activeTabText: {
    color: "#FFF",
  },

  podium: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "flex-end",
    marginBottom: verticalScale(26),
  },

  podiumSlot: {
    flex: 1,
    alignItems: "center",
  },

  crown: {
    fontSize: moderateScale(22),
    marginBottom: verticalScale(2),
  },

  avatarWrap: {
    marginBottom: -verticalScale(18),
    zIndex: 2,
  },

  avatar: {
    width: moderateScale(64),
    height: moderateScale(64),
    borderRadius: moderateScale(32),
    borderWidth: moderateScale(3),
    backgroundColor: "#EEE",
  },

  rankCircle: {
    position: "absolute",
    right: -scale(4),
    bottom: -verticalScale(4),

    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),

    justifyContent: "center",
    alignItems: "center",

    borderWidth: moderateScale(2),
    borderColor: "#FFF",
  },

  rankText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: moderateScale(11),
  },

  podiumBar: {
    width: "90%",
    borderTopLeftRadius: moderateScale(18),
    borderTopRightRadius: moderateScale(18),

    paddingTop: verticalScale(24),

    alignItems: "center",
  },

  name: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    maxWidth: "90%",
  },

  points: {
    fontSize: moderateScale(12),
    color: "#F5A623",
    fontWeight: "700",
    marginTop: verticalScale(3),
  },

  list: {
    flex: 1,
  },

  listContent: {
    paddingBottom: verticalScale(20),
  },

  listCard: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#FFF",

    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(14),

    borderRadius: moderateScale(16),

    marginBottom: verticalScale(10),

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 6,

    elevation: 2,
  },

  youCard: {
    backgroundColor: "#111",
  },

  rank: {
    width: scale(34),
    fontSize: moderateScale(21),
    fontWeight: "700",
    color: "#999",
  },

  smallAvatar: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),

    marginHorizontal: scale(10),
    backgroundColor: "#EEE",
  },

  infoContainer: {
    flex: 1,
    minWidth: 0,
    marginRight: scale(8),
  },

  listName: {
    fontSize: moderateScale(14),
    fontWeight: "700",
  },

  barangay: {
    fontSize: moderateScale(12),
    color: "#888",
    marginTop: verticalScale(2),
  },

  listPoints: {
    width: scale(70),
    textAlign: "right",

    fontWeight: "700",
    fontSize: moderateScale(14),
  },

  trendWrap: {
    width: scale(24),
    marginLeft: scale(6),
    alignItems: "center",
  },

  trendUp: {
    color: "#2ECC71",
    fontSize: moderateScale(14),
    fontWeight: "700",
  },

  trendDown: {
    color: "#E74C3C",
    fontSize: moderateScale(14),
    fontWeight: "700",
  },

  trendNeutral: {
    color: "#BBB",
    fontSize: moderateScale(14),
    fontWeight: "700",
  },

  centerFill: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: verticalScale(40),
  },

  footerLoader: {
    paddingVertical: verticalScale(20),
    alignItems: "center",
  },

  pinnedOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: scale(16),
  },

  pinnedWrap: {
    paddingTop: verticalScale(10),
  },

  gapDots: {
    textAlign: "center",
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: "#BBB",
    letterSpacing: 2,
  },
});