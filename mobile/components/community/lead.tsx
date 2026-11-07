import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  type ListViewToken,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LeaderboardUser } from "../../types/community";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

const DEFAULT_AVATAR = require("../../assets/images/cemo.png");

export interface LeaderboardProps {
  data?: LeaderboardUser[];
  currentUserId?: string;
  /**
   * Full info for the current user's rank, fetched independently of the
   * paginated `data` list (e.g. via GET /leaderboard/me). Used as a fallback
   * so the pinned "You" row can render even before the user's own page has
   * loaded — the row-visibility check below still only looks at what's
   * actually rendered in the FlatList, so this never causes a duplicate.
   */
  pinnedUser?: LeaderboardUser;
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  onEndReached?: () => void;
  loadingMore?: boolean;
  hasMore?: boolean;
  tabBarHeight?: number;
  bottomBackgroundColor?: string;
}

interface TrendIndicatorProps {
  rank: number;
  previousRank?: number;
}

interface PodiumCardProps {
  user?: LeaderboardUser;
}

interface RankRowProps {
  item: LeaderboardUser;
}

// Fixed row height used by getItemLayout below. Keep in sync with listCard's
// padding (16*2) + smallAvatar height (52) if you resize the row later.
const ROW_HEIGHT = verticalScale(84);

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
const TrendIndicator = ({ rank, previousRank }: TrendIndicatorProps) => {
  if (previousRank == null || previousRank === rank) {
    return <Text className="text-[#8E9892]" style={styles.trendNeutral}>–</Text>;
  }

  const improved = rank < previousRank; // lower rank number = better placement

  return (
    <Text className={improved ? "text-[#18834d]" : "text-[#C0392B]"} style={improved ? styles.trendUp : styles.trendDown}>
      {improved ? "▲" : "▼"}
    </Text>
  );
};

export default function Leaderboard({
  data = [],
  currentUserId,
  pinnedUser,
  loading = false,
  refreshing = false,
  onRefresh,
  onEndReached,
  loadingMore = false,
  hasMore = true,
  tabBarHeight = 0,
  bottomBackgroundColor = "#FFFFFF",
}: LeaderboardProps) {
  const insets = useSafeAreaInsets();
  // Total space to keep clear at the very bottom of the screen: the phone's
  // own safe area (home indicator on iOS, gesture bar on Android) plus your
  // app's bottom tab bar. This is what stops "You" from being covered.
  const bottomClearance = insets.bottom + tabBarHeight;

  // Measured height of the pinned "You" footer, so the scrollable list can
  // reserve exactly that much space at its own bottom and never render
  // underneath the absolutely-positioned footer.
  const [pinnedHeight, setPinnedHeight] = useState(0);

  // Whether the current user's ACTUAL row is presently scrolled into view.
  // Driven purely by FlatList's own viewability tracking below — no manual
  // scroll-offset math, so it stays correct through momentum scrolling,
  // programmatic scrollToIndex, orientation changes, etc.
  const [isYouRowVisible, setIsYouRowVisible] = useState(false);

  // Exclude admin/moderator accounts — the leaderboard should only rank
  // regular users. Filtering happens once here, upstream of topThree/others,
  // so every derived view (podium, list, pinned "You" row) respects it.
  const sorted = useMemo(
    () =>
      [...data]
        .filter((u) => u.role !== "admin" && u.role !== "moderator")
        .sort((a, b) => a.rank - b.rank),
    [data],
  );

  const topThree = sorted.slice(0, 3);

  // The current user's real row STAYS in this list now — it's what the
  // sticky footer is a fallback FOR, not a permanent replacement of.
  const others = sorted.filter((u) => u.rank > 3);

  const currentUser =
      sorted.find((u) => u.isSelf || u.id === currentUserId) ??
    (pinnedUser && pinnedUser.role !== "admin" && pinnedUser.role !== "moderator"
      ? pinnedUser
      : undefined);

  const isOnPodium = !!currentUser && currentUser.rank <= 3;
  const showPinnedYou = !!currentUser && !isOnPodium && !isYouRowVisible;

  // --- Viewability tracking -------------------------------------------
  // Stable refs: FlatList throws/warns if these props change identity
  // between renders, so they're created once and never reassigned.
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 }).current;

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
      const found = viewableItems.some((v) => v.item?.isSelf || (currentUserId && v.item?.id === currentUserId));
      setIsYouRowVisible(found);
    },
  ).current;

  const PodiumCard = ({ user }: PodiumCardProps) => {
    if (!user) return <View style={styles.podiumSlot} />;
    const config = PODIUM_CONFIG[user.rank] ?? PODIUM_CONFIG[3];

    return (
      <View style={styles.podiumSlot}>
        {user.rank === 1 && <Text style={styles.crown}>👑</Text>}

        <View style={styles.avatarWrap}>
          <Image
            source={user.avatar ? { uri: user.avatar } : DEFAULT_AVATAR}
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

  const RankRow = ({ item }: RankRowProps) => {
    const isYou = item.isSelf || item.id === currentUserId;

    return (
      <View style={[styles.listCard, isYou && styles.youCard]}>
        <Text style={[styles.rank, isYou && { color: "#FFF" }]}>{item.rank}</Text>

        <Image
          source={item.avatar ? { uri: item.avatar } : DEFAULT_AVATAR}
          style={styles.smallAvatar}
        />

        <View style={styles.infoContainer}>
          <Text
            style={[styles.listName, isYou && { color: "white" }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {isYou ? "You" : item.name}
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
    <View className="flex-1" style={{ paddingHorizontal: scale(18), paddingTop: verticalScale(8) }}>
      <Text style={styles.title} maxFontSizeMultiplier={1.2}>
        Leaderboard
      </Text>

      {loading ? (
        <View style={styles.centerFill}>
          <ActivityIndicator size="large" color="#111" />
        </View>
      ) : (
        <>
          <View className="flex-row items-end justify-evenly" style={{ marginBottom: verticalScale(26) }}>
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
            onEndReached={hasMore ? onEndReached : undefined}
            onEndReachedThreshold={0.5}
            // --- "You" row visibility tracking ---
            viewabilityConfig={viewabilityConfig}
            onViewableItemsChanged={onViewableItemsChanged}
            ListFooterComponent={
              loadingMore ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color="#999" />
                </View>
              ) : undefined
            }
            // --- Virtualization tuning for 100+ rows ---
            getItemLayout={(_, index) => ({
              length: ROW_HEIGHT,
              offset: ROW_HEIGHT * index,
              index,
            })}
            initialNumToRender={12}
            maxToRenderPerBatch={12}
            windowSize={7}
            removeClippedSubviews
            refreshControl={
              onRefresh ? (
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              ) : undefined
            }
            ListEmptyComponent={
      <View className="flex-1 items-center justify-center">
                <Text style={{ color: "#999" }}>No rankings yet.</Text>
              </View>
            }
          />

          {/* Pinned "you" card — absolutely positioned to the bottom of the
              screen, so it's genuinely locked in place. Only shown when the
              current user's real row is NOT currently scrolled into view. */}
          {showPinnedYou && (
            <View
              style={[styles.pinnedOverlay, { backgroundColor: bottomBackgroundColor }]}
              onLayout={(e) => setPinnedHeight(e.nativeEvent.layout.height)}
            >
              <View style={[styles.pinnedWrap, { paddingBottom: bottomClearance + 10 }]}>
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
    backgroundColor: "#58A6FF",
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
    paddingTop: verticalScale(8),
  },
});
