import React, {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { SafeAreaView,useSafeAreaInsets  } from "react-native-safe-area-context";
import {
  KioskWithDistance,
  formatDistance,
  formatHours,
} from "../../hooks/useNearbyKiosks";



const PRIMARY = "#6EA4D7";
const PRIMARY_BG = "#EAF3FF";
const SUCCESS = "#64C27B";
const DANGER = "#EF4444";
const INK = "#1D1D1D";
const MUTED = "#8E9892";

export interface KioskSelectModalRef {
  open: () => void;
  close: () => void;
}

export interface KioskSelectModalProps {
  kiosks: KioskWithDistance[];
  selectedKioskId: string | null;
  onSelect: (kiosk: KioskWithDistance) => void;
}

const KioskSelectModal = forwardRef<KioskSelectModalRef, KioskSelectModalProps>(
  ({ kiosks, selectedKioskId, onSelect }, ref) => {
    const sheetRef = useRef<BottomSheetModal>(null);
    const [query, setQuery] = useState("");
    const { height: SCREEN_HEIGHT } = useWindowDimensions();
    const insets = useSafeAreaInsets();

    useImperativeHandle(ref, () => ({
      open: () => sheetRef.current?.present(),
      close: () => sheetRef.current?.dismiss(),
    }));

    const filtered = useMemo(() => {
      const q = query.trim().toLowerCase();

      if (!q) return kiosks;

      // Client-side filter — fine at this scale (currently 1 record). If the
      // kiosk list grows large later, swap this for a `?q=` query param on
      // GET /api/v1/kiosks and filter server-side instead.
      return kiosks.filter(
        (k) =>
          k.name.toLowerCase().includes(q) ||
          k.address.toLowerCase().includes(q),
      );
    }, [kiosks, query]);

    const nearest = filtered[0] ?? null;
    const others = filtered.slice(1);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.45}
        />
      ),
      [],
    );

    const handleSelect = (kiosk: KioskWithDistance) => {
      onSelect(kiosk);
      sheetRef.current?.dismiss();
    };

    return (
      
      <BottomSheetModal
        ref={sheetRef}
        index={0}
        enableDynamicSizing
        maxDynamicContentSize={SCREEN_HEIGHT * 0.95}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={styles.handleIndicator}
        backgroundStyle={styles.sheetBackground}
      >
        <SafeAreaView edges={["bottom"]} style={styles.sheetContent}>
      <View className="flex-row items-center justify-between" style={styles.header}>
        <Text className="text-[#1D1D1D]" style={styles.title}>Select Drop-off Location</Text>
            <Pressable
              onPress={() => sheetRef.current?.dismiss()}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={moderateScale(20)} color={INK} />
            </Pressable>
          </View>

      <View className="flex-row items-center border border-[#E2E4E1] bg-[#F7F8F7]" style={styles.searchBox}>
            <Ionicons name="search" size={moderateScale(18)} color={MUTED} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search kiosk location..."
              placeholderTextColor={MUTED}
              value={query}
              onChangeText={setQuery}
            />
          </View>

           <BottomSheetFlatList
            data={others}
            keyExtractor={(item: KioskWithDistance) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: insets.bottom + verticalScale(125) }}
            ListHeaderComponent={
              nearest ? (
                <>
      <Text className="text-[#8E9892]" style={styles.sectionLabel}>Nearest Drop-off</Text>
                  <KioskRow
                    kiosk={nearest}
                    selected={nearest.id === selectedKioskId}
                    badge="Nearest"
                    highlighted
                    onPress={() => handleSelect(nearest)}
                  />
      <Text className="text-[#8E9892]" style={styles.sectionLabel}>Other Kiosk Locations</Text>
                </>
              ) : (
      <Text className="text-[#8E9892]" style={styles.sectionLabel}>Kiosk Locations</Text>
              )
            }
            renderItem={({ item }: { item: KioskWithDistance }) => (
              <KioskRow
                kiosk={item}
                selected={item.id === selectedKioskId}
                onPress={() => handleSelect(item)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
        <Text className="text-center text-[#8E9892]" style={styles.emptyText}>
                  No other kiosks available yet.
                </Text>
              </View>
            }
            ListFooterComponent={
              <View style={styles.footerNote}>
                <Ionicons
                  name="information-circle-outline"
                  size={moderateScale(14)}
                  color={MUTED}
                />
                <Text style={styles.footerNoteText}>
                  {" "}
                  Distance is from your current location
                </Text>
              </View>
            }
          />
        </SafeAreaView>
      </BottomSheetModal>
    );
  },
);

KioskSelectModal.displayName = "KioskSelectModal";

export default KioskSelectModal;

function KioskRow({
  kiosk,
  selected,
  badge,
  highlighted,
  onPress,
}: {
  kiosk: KioskWithDistance;
  selected: boolean;
  badge?: string;
  highlighted?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.row,
        highlighted && styles.rowHighlighted,
        selected && styles.rowSelected,
      ]}
    >
      <View style={styles.rowTop}>
        <View style={styles.rowIconBox}>
          <Ionicons name="location" size={moderateScale(18)} color={PRIMARY} />
        </View>
        <View className="flex-1">
          <Text style={styles.rowName} numberOfLines={1}>
            {kiosk.name}
          </Text>
          <View style={styles.rowDetails}>
            <Ionicons
              name="navigate-outline"
              size={moderateScale(12)}
              color={MUTED}
            />
            <Text style={styles.rowDetailText}>
              {formatDistance(kiosk.distanceKm)}
            </Text>
            <Text style={styles.rowSeparator}>·</Text>
            <Ionicons
              name="time-outline"
              size={moderateScale(12)}
              color={MUTED}
            />
            <Text style={styles.rowDetailText}>
              {formatHours(kiosk.openTime, kiosk.closeTime)}
            </Text>
          </View>
        </View>

        {badge ? (
          <View style={styles.nearestBadge}>
            <Text style={styles.nearestBadgeText}>{badge}</Text>
          </View>
        ) : (
          <Text
            style={[
              styles.statusText,
              { color: kiosk.isOpen ? SUCCESS : DANGER },
            ]}
          >
            {kiosk.isOpen ? "Open" : "Closed"}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    overflow: "hidden",
  },
  handleIndicator: {
    backgroundColor: "#E2E4E1",
    width: scale(40),
    height: verticalScale(4),
  },
  sheetContent: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(16),
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(6),
    marginBottom: verticalScale(14),
  },
  title: {
    fontSize: moderateScale(19),
    fontFamily: "Inter_700Bold",
    color: INK,
  },
  closeBtn: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    backgroundColor: "#F5F9FC",
    justifyContent: "center",
    alignItems: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: moderateScale(14),
    paddingHorizontal: scale(12),
    height: verticalScale(46),
    marginBottom: verticalScale(16),
    gap: scale(8),
  },
  searchInput: {
    flex: 1,
    fontSize: moderateScale(14),
    fontFamily: "Inter_500Medium",
    color: INK,
  },
  sectionLabel: {
    fontSize: moderateScale(13),
    fontFamily: "Inter_700Bold",
    color: INK,
    marginTop: verticalScale(14),
    marginBottom: verticalScale(8),
  },
  row: {
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#EEF1F4",
    borderRadius: moderateScale(14),
    padding: moderateScale(12),
    marginBottom: verticalScale(10),
  },
  rowHighlighted: {
    backgroundColor: PRIMARY_BG,
    borderColor: PRIMARY,
  },
  rowSelected: {
    borderColor: PRIMARY,
    borderWidth: 1.5,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowIconBox: {
    width: moderateScale(38),
    height: moderateScale(38),
    borderRadius: moderateScale(10),
    backgroundColor: PRIMARY_BG,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(10),
  },
  rowName: {
    fontSize: moderateScale(14.5),
    fontFamily: "Inter_700Bold",
    color: INK,
    marginBottom: verticalScale(2),
  },
  rowDetails: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap", // NEW — long "distance · hours" text wraps instead of overflowing
  },
  rowDetailText: {
    fontSize: moderateScale(11.5),
    fontFamily: "Inter_500Medium",
    color: MUTED,
    marginLeft: scale(3),
    flexShrink: 1,
  },
  rowSeparator: {
    marginHorizontal: scale(6),
    color: "#C0C4CC",
    fontSize: moderateScale(11),
  },
  nearestBadge: {
    backgroundColor: PRIMARY,
    borderRadius: moderateScale(20),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    flexShrink: 0, // NEW — never compress/overlap regardless of sibling content width
    marginLeft: scale(8),
  },
  nearestBadgeText: {
    fontSize: moderateScale(11),
    fontFamily: "Inter_700Bold",
    color: "#FFF",
  },
  statusText: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_700Bold",
    flexShrink: 0, // NEW
    marginLeft: scale(8), // NEW
  },
  emptyBox: {
    paddingVertical: verticalScale(20),
    alignItems: "center",
  },
  emptyText: {
    fontSize: moderateScale(13),
    fontFamily: "Inter_500Medium",
    color: MUTED,
  },
  footerNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: verticalScale(10),
  },
  footerNoteText: {
    fontSize: moderateScale(11.5),
    fontFamily: "Inter_400Regular",
    color: MUTED,
  },
});
