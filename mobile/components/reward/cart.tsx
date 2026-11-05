import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  useWindowDimensions,
  Image, // NEW
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetFooter,
  BottomSheetBackdropProps,
  BottomSheetFooterProps,
} from "@gorhom/bottom-sheet";
import { Ionicons } from "@expo/vector-icons";
import QRCode from "react-native-qrcode-svg";
import { getStockMeta } from "./stockMeta";
import {
  rewardStyles,
  ACCENT,
  SUCCESS,
  DANGER,
  INK,
} from "./rewardStyles";
import type { RedemptionResult, CartItem } from "../../types/rewards";

export type { CartItem };

// ---------------------------------------------------------------------------
// Types & Interfaces
// ---------------------------------------------------------------------------
export interface CartRef {
  open: () => void;
  close: () => void;
}

type Stage = "cart" | "loadingConfirm" | "confirm" | "processing" | "success";

export interface CartItemActions {
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
}

export interface CartProps extends CartItemActions {
  items: CartItem[];
  currentBalance: number;
  /**
   * Redeems only the items the user checked. Resolve with ONE combined
   * RedemptionResult for the whole order (single claim code / QR covering
   * every line item) — Cart owns the confirm -> processing -> success
   * sequencing around this call.
   */
  onRedeemAll: (items: CartItem[]) => Promise<RedemptionResult>;
  /** Called right before the sheet closes on a successful redemption, e.g. to switch to the Wallet History tab. */
  onRedeemComplete?: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
const Cart = forwardRef<CartRef, CartProps>(
  (
    {
      items,
      currentBalance,
      onIncrement,
      onDecrement,
      onRemove,
      onRedeemAll,
      onRedeemComplete,
    },
    ref,
  ) => {
    const { height: SCREEN_HEIGHT } = useWindowDimensions();
    const sheetRef = useRef<BottomSheetModal>(null);
    const [stage, setStage] = useState<Stage>("cart");
    const [result, setResult] = useState<RedemptionResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [footerHeight, setFooterHeight] = useState(0); // ← moved in
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const knownIdsRef = useRef<Set<string>>(new Set());
    useEffect(() => {
      let cancelled = false;

      const syncSelection = async () => {
        await Promise.resolve();

        if (cancelled) return;
        setSelectedIds((prev) => {
          const currentIds = new Set(items.map((item) => item.id));
          const next = new Set<string>();
          prev.forEach((id) => {
            if (currentIds.has(id)) next.add(id);
          });
          items.forEach((item) => {
            if (!knownIdsRef.current.has(item.id)) next.add(item.id);
          });
          knownIdsRef.current = currentIds;

          return next;
        });
      };

      void syncSelection();

      return () => { cancelled = true; };
    }, [items]);
    useImperativeHandle(ref, () => ({
      open() {
        setStage("cart");
        setResult(null);
        setError(null);
        sheetRef.current?.present();
      },
      close() {
        sheetRef.current?.dismiss();
      },
    }));

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={stage === "success" ? 0.5 : 0.45}
          pressBehavior={
            stage === "processing" || stage === "loadingConfirm"
              ? "none"
              : "close"
          }
        />
      ),
      [stage],
    );

    const toggleItem = useCallback((id: string) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);

        if (next.has(id)) next.delete(id);
        else next.add(id);

        return next;
      });
    }, []);

    const allSelected =
      items.length > 0 && items.every((i) => selectedIds.has(i.id));

    const toggleSelectAll = useCallback(() => {
      setSelectedIds(allSelected ? new Set() : new Set(items.map((i) => i.id)));
    }, [allSelected, items]);

    const selectedItems = useMemo(
      () => items.filter((i) => selectedIds.has(i.id)),
      [items, selectedIds],
    );

    const selectedCount = useMemo(
      () => selectedItems.reduce((sum, item) => sum + item.quantity, 0),
      [selectedItems],
    );

    const selectedPoints = useMemo(
      () =>
        selectedItems.reduce(
          (sum, item) => sum + item.points * item.quantity,
          0,
        ),
      [selectedItems],
    );

    const balanceAfter = currentBalance - selectedPoints;
    const canAfford = selectedItems.length > 0 && balanceAfter >= 0;

    const handleCheckout = useCallback(() => {
      if (!canAfford) return;
      setError(null);
      setStage("confirm");
    }, [canAfford]);

    const handleConfirmRedeem = useCallback(async () => {
      if (!canAfford || stage === "processing") return;
      setError(null);
      setStage("processing");

      try {
        const response = await onRedeemAll(selectedItems);
        setResult(response);
        setStage("success");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
        );
        setStage("confirm");
      }
    }, [canAfford, stage, selectedItems, onRedeemAll]);

    const handleDone = useCallback(() => {
      onRedeemComplete?.();
      sheetRef.current?.dismiss();
    }, [onRedeemComplete]);

    // ← renderFooter now lives here, inside the component, after handleCheckout
    const renderFooter = useCallback(
      (props: BottomSheetFooterProps) => {
        if (stage === "processing" || stage === "loadingConfirm") {
          return null;
        }

        if (stage === "cart") {
          if (items.length === 0) return null;
          const hasSelection = selectedCount > 0;

          return (
            <BottomSheetFooter {...props}>
              <SafeAreaView
                edges={["bottom"]}
                style={styles.stickyFooter}
                onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}
              >
                {hasSelection ? (
                  <>
                    <View style={styles.plainRow}>
                      <Text
                        style={styles.plainLabel}
                        maxFontSizeMultiplier={1.5}
                      >
                        Cart total
                      </Text>
                      <Text
                        style={styles.plainValue}
                        maxFontSizeMultiplier={1.5}
                      >
                        {selectedPoints.toLocaleString()} pts
                      </Text>
                    </View>
                    <View style={styles.plainRow}>
                      <Text
                        style={[
                          styles.plainLabel,
                          !canAfford && rewardStyles.textDanger,
                        ]}
                        maxFontSizeMultiplier={1.5}
                      >
                        Balance after checkout
                      </Text>
                      <Text
                        style={[
                          styles.plainValueGreen,
                          !canAfford && rewardStyles.textDanger,
                        ]}
                        maxFontSizeMultiplier={1.5}
                      >
                        {balanceAfter.toLocaleString()} pts
                      </Text>
                    </View>
                  </>
                ) : (
                  <Text style={styles.hintText} maxFontSizeMultiplier={1.6}>
                    Check off the rewards you want to redeem, then tap Checkout.
                  </Text>
                )}
                {hasSelection && !canAfford && (
                  <Text
                    style={[styles.hintText, rewardStyles.textDanger]}
                    maxFontSizeMultiplier={1.6}
                  >
                    You dont have enough points to redeem the selected items.
                  </Text>
                )}
                <TouchableOpacity
                  style={[
                    rewardStyles.confirmBtn,
                    !canAfford && rewardStyles.confirmBtnDisabled,
                  ]}
                  onPress={handleCheckout}
                  disabled={!canAfford}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !canAfford }}
                  accessibilityLabel={`Checkout, ${selectedPoints} points`}
                >
                  <Text
                    style={rewardStyles.confirmBtnText}
                    maxFontSizeMultiplier={1.3}
                  >
                    Checkout · {selectedPoints.toLocaleString()} pts
                  </Text>
                </TouchableOpacity>
              </SafeAreaView>
            </BottomSheetFooter>
          );
        }

        if (stage === "confirm") {
          return (
            <BottomSheetFooter {...props}>
              <SafeAreaView
                edges={["bottom"]}
                style={styles.stickyFooter}
                onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}
              >
                {error && (
                  <Text
                    style={[styles.hintText, rewardStyles.textDanger]}
                    maxFontSizeMultiplier={1.6}
                  >
                    {error}
                  </Text>
                )}
                <TouchableOpacity
                  style={[
                    rewardStyles.confirmBtn,
                    !canAfford && rewardStyles.confirmBtnDisabled,
                  ]}
                  onPress={handleConfirmRedeem}
                  disabled={!canAfford}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !canAfford }}
                  accessibilityLabel={`Confirm redemption for ${selectedPoints} points`}
                >
                  <Text
                    style={rewardStyles.confirmBtnText}
                    maxFontSizeMultiplier={1.3}
                  >
                    Confirm · {selectedPoints.toLocaleString()} pts
                  </Text>
                </TouchableOpacity>
              </SafeAreaView>
            </BottomSheetFooter>
          );
        }

        if (stage === "success") {
          return (
            <BottomSheetFooter {...props}>
              <SafeAreaView
                edges={["bottom"]}
                style={styles.stickyFooter}
                onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}
              >
                <TouchableOpacity
                  style={rewardStyles.confirmBtn}
                  onPress={handleDone}
                  accessibilityRole="button"
                  accessibilityLabel="Done, view wallet history"
                >
                  <Text
                    style={rewardStyles.confirmBtnText}
                    maxFontSizeMultiplier={1.3}
                  >
                    Done · View Wallet History
                  </Text>
                </TouchableOpacity>
              </SafeAreaView>
            </BottomSheetFooter>
          );
        }

        return null;
      },
      [
        stage,
        items.length,
        selectedCount,
        selectedPoints,
        balanceAfter,
        canAfford,
        handleCheckout,
        error,
        handleConfirmRedeem,
        handleDone,
      ],
    );

    const successSnapPoints = useMemo(() => ["80%"], []);
    const cartSnapPoints = useMemo(() => ["85%"], []);
    const emptyCartSnapPoints = useMemo(() => ["45%"], []);
    const confirmSnapPoints = useMemo(() => ["85%"], []);
    const isEmptyCart = stage === "cart" && items.length === 0;

    const sheetSizingProps =
      stage === "success" || stage === "cart" || stage === "confirm"
        ? {
            snapPoints: isEmptyCart
              ? emptyCartSnapPoints
              : stage === "success"
                ? successSnapPoints
                : stage === "cart"
                  ? cartSnapPoints
                  : confirmSnapPoints,
            enableDynamicSizing: false as const,
          }
        : {
            enableDynamicSizing: true as const,
            maxDynamicContentSize: SCREEN_HEIGHT * 0.85,
          };

    return (
      <BottomSheetModal
        ref={sheetRef}
        index={0}
        {...sheetSizingProps}
        footerComponent={renderFooter}
        enablePanDownToClose={
          stage !== "processing" && stage !== "loadingConfirm"
        }
        enableHandlePanningGesture
        backdropComponent={renderBackdrop}
        handleComponent={stage === "processing" ? () => null : undefined}
        handleIndicatorStyle={rewardStyles.handleIndicator}
        backgroundStyle={rewardStyles.sheetBackground}
      >
        {stage === "cart" && (
          <CartListStage
            key="cart"
            items={items}
            selectedIds={selectedIds}
            allSelected={allSelected}
            selectedCount={selectedCount}
            onToggleItem={toggleItem}
            onToggleSelectAll={toggleSelectAll}
            onIncrement={onIncrement}
            onDecrement={onDecrement}
            onRemove={onRemove}
            footerHeight={footerHeight}
          />
        )}
        {stage === "confirm" && (
          <ConfirmOrderStage
            key="confirm"
            items={selectedItems}
            currentBalance={currentBalance}
            selectedPoints={selectedPoints}
            balanceAfter={balanceAfter}
            canAfford={canAfford}
            footerHeight={footerHeight}
            onBack={() => setStage("cart")}
          />
        )}
        {stage === "processing" && <ProcessingStage key="processing" />}
        {stage === "success" && (
          <SuccessStage
            key="success"
            result={result}
            footerHeight={footerHeight}
          />
        )}
        {stage === "loadingConfirm" && (
          <LoadingConfirmStage key="loadingConfirm" />
        )}
      </BottomSheetModal>
    );
  },
);

Cart.displayName = "Cart";

export default Cart;

// ---------------------------------------------------------------------------
// Stage 1 — Cart list with Shopee-style checkboxes + select all
// ---------------------------------------------------------------------------
function CartListStage({
  items,
  selectedIds,
  allSelected,
  selectedCount,
  onToggleItem,
  onToggleSelectAll,
  onIncrement,
  onDecrement,
  onRemove,
  footerHeight,
}: {
  items: CartItem[];
  selectedIds: Set<string>;
  allSelected: boolean;
  selectedCount: number;
  onToggleItem: (id: string) => void;
  onToggleSelectAll: () => void;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
  footerHeight: number;
}) {
  return (
    <View style={styles.cartRoot}>
      <View style={styles.cartHeader}>
        <View style={styles.cartHeaderIcon}>
          <Ionicons name="bag-handle-outline" size={moderateScale(19)} color={ACCENT} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cartHeading}>Your Cart</Text>
          <Text style={styles.cartSubtitle}>Review your selected rewards</Text>
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countPillText}>{items.length} items</Text>
        </View>
      </View>
      {items.length === 0 ? (
        <EmptyCart />
      ) : (
        <BottomSheetScrollView
          style={styles.scrollableList}
          contentContainerStyle={[
            styles.scrollableListContent,
            { paddingBottom: footerHeight + verticalScale(16) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.selectAllRow}
            onPress={onToggleSelectAll}
            accessibilityRole="button"
            accessibilityLabel={
              allSelected ? "Deselect all items" : "Select all items"
            }
          >
            <Ionicons
              name={allSelected ? "checkbox" : "square-outline"}
              size={moderateScale(20)}
              color={allSelected ? ACCENT : "#C7CCC9"}
            />
            <Text style={styles.selectAllText}>
              Select All ({items.length})
            </Text>
            <Text style={styles.selectedCountText}>
              {selectedCount} selected
            </Text>
          </TouchableOpacity>
          {items.map((item) => (
            <CartItemCard
              key={item.id}
              item={item}
              selected={selectedIds.has(item.id)}
              onToggle={() => onToggleItem(item.id)}
              onIncrement={() => onIncrement(item.id)}
              onDecrement={() => onDecrement(item.id)}
              onRemove={() => onRemove(item.id)}
            />
          ))}
        </BottomSheetScrollView>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Stage 2 — Confirm order (mirrors RedeemModal's confirm layout)
// ---------------------------------------------------------------------------
function ConfirmOrderStage({
  items,
  currentBalance,
  selectedPoints,
  balanceAfter,
  canAfford,
  footerHeight,
  onBack,
}: {
  items: CartItem[];
  currentBalance: number;
  selectedPoints: number;
  balanceAfter: number;
  canAfford: boolean;
  footerHeight: number;
  onBack: () => void;
}) {
  return (
    <View style={styles.cartRoot}>
      <View style={styles.confirmHeader}>
        <View className="flex-1">
          <Text style={rewardStyles.eyebrow} maxFontSizeMultiplier={1.3}>
            CONFIRM REDEMPTION
          </Text>
          <Text style={rewardStyles.heading} maxFontSizeMultiplier={1.4}>
            Review your redemption
          </Text>
        </View>
        <TouchableOpacity
          onPress={onBack}
          style={styles.closeButton}
          accessibilityRole="button"
          accessibilityLabel="Back to cart"
          accessibilityHint="Returns to your selected cart items"
        >
          <Ionicons name="close" size={moderateScale(22)} color={INK} />
        </TouchableOpacity>
      </View>
      <BottomSheetScrollView
        style={styles.scrollableList}
        contentContainerStyle={[
          styles.scrollableListContent,
          { paddingBottom: footerHeight + verticalScale(16) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {items.map((item) => (
          <OrderLineItemRow key={item.id} item={item} />
        ))}
        <View style={rewardStyles.summaryBox}>
          <View style={rewardStyles.summaryRow}>
            <Text style={rewardStyles.summaryLabel} maxFontSizeMultiplier={1.5}>
              Redemption total
            </Text>
            <Text style={rewardStyles.summaryValue} maxFontSizeMultiplier={1.5}>
              -{selectedPoints.toLocaleString()} pts
            </Text>
          </View>
          <View style={rewardStyles.divider} />
          <View style={rewardStyles.summaryRow}>
            <Text style={rewardStyles.summaryLabel} maxFontSizeMultiplier={1.5}>
              Current balance
            </Text>
            <Text style={rewardStyles.summaryValue} maxFontSizeMultiplier={1.5}>
              {currentBalance.toLocaleString()} pts
            </Text>
          </View>
          <View style={rewardStyles.divider} />
          <View
            style={[
              rewardStyles.summaryRow,
              rewardStyles.summaryRowHighlight,
              !canAfford && rewardStyles.summaryRowDanger,
            ]}
          >
            <Text
              style={[
                rewardStyles.summaryLabelHighlight,
                !canAfford && rewardStyles.textDanger,
              ]}
              maxFontSizeMultiplier={1.5}
            >
              Remaining points
            </Text>
            <Text
              style={[
                rewardStyles.summaryValueHighlight,
                !canAfford && rewardStyles.textDanger,
              ]}
              maxFontSizeMultiplier={1.5}
            >
              {balanceAfter.toLocaleString()} pts
            </Text>
          </View>
        </View>
        <View
          style={[
            rewardStyles.infoBanner,
            !canAfford && rewardStyles.infoBannerDanger,
          ]}
        >
          <Text style={rewardStyles.infoIcon}>{canAfford ? "✨" : "⚠️"}</Text>
          <Text
            style={[
              rewardStyles.infoText,
              !canAfford && rewardStyles.textDanger,
            ]}
            maxFontSizeMultiplier={1.6}
          >
            {canAfford
              ? "You'll get one QR code for these rewards to show at the redemption counter. It'll also be saved to Wallet History."
              : "You don't have enough points for these rewards anymore. Go back and adjust your selection."}
          </Text>
        </View>
      </BottomSheetScrollView>
    </View>
  );
}

function LoadingConfirmStage() {
  return (
    <BottomSheetView>
      <SafeAreaView edges={["bottom"]} style={rewardStyles.processingWrap}>
        <View style={rewardStyles.spinnerBox}>
          <ActivityIndicator size="large" color={ACCENT} />
        </View>
        <Text style={rewardStyles.processingTitle} maxFontSizeMultiplier={1.4}>
          Preparing your claim code
        </Text>
        <Text
          style={rewardStyles.processingSubtitle}
          maxFontSizeMultiplier={1.6}
        >
          Please wait while we review your selected rewards...
        </Text>
      </SafeAreaView>
    </BottomSheetView>
  );
}

// ---------------------------------------------------------------------------
// Stage 3 — Processing (same visual language as RedeemModal's)
// ---------------------------------------------------------------------------
function ProcessingStage() {
  return (
    <BottomSheetView>
      <SafeAreaView edges={["bottom"]} style={rewardStyles.processingWrap}>
        <View style={rewardStyles.spinnerBox}>
          <ActivityIndicator size="large" color={SUCCESS} />
        </View>
        <Text style={rewardStyles.processingTitle} maxFontSizeMultiplier={1.4}>
          Processing redemption
        </Text>
        <Text
          style={rewardStyles.processingSubtitle}
          maxFontSizeMultiplier={1.6}
        >
          Securing your rewards and generating your pickup code...
        </Text>
      </SafeAreaView>
    </BottomSheetView>
  );
}

// ---------------------------------------------------------------------------
// Stage 4 — Success: ONE combined QR/claim code for the whole order
// ---------------------------------------------------------------------------
function SuccessStage({
  result,
  footerHeight,
}: {
  result: RedemptionResult | null;
  footerHeight: number;
}) {
  const lineItems = result?.items ?? [];
  const itemCount = lineItems.length;

  return (
    <BottomSheetScrollView
      className="flex-1"
      contentContainerStyle={{
        paddingBottom: footerHeight + verticalScale(24),
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[rewardStyles.successHeader, { backgroundColor: ACCENT }]}>
        <View style={rewardStyles.decorCircle} />
        <View style={rewardStyles.successIconBox}>
          <Text style={rewardStyles.successIcon}>✓</Text>
        </View>
        <Text style={rewardStyles.successEyebrow}>REWARDS REDEEMED</Text>
        <Text style={rewardStyles.successHeading}>
          {itemCount} {itemCount === 1 ? "reward" : "rewards"} ready for pickup
        </Text>
      </View>
      <View style={rewardStyles.successBody}>
        {lineItems.map((item) => (
          <View key={item.id} style={rewardStyles.rewardCard}>
            <View style={styles.compactImageBox}>
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.compactImage} resizeMode="contain" />
              ) : (
                <Text style={styles.fallbackIcon}>{item.icon}</Text>
              )}
            </View>
            <View className="flex-1">
              <Text
                style={rewardStyles.rewardTitle}
                maxFontSizeMultiplier={1.4}
                numberOfLines={2}
              >
                {item.title.replace(/\n/g, " ")}
              </Text>
              <Text style={rewardStyles.rewardDesc} maxFontSizeMultiplier={1.6}>
                {item.quantity} x {item.points.toLocaleString()} pts
              </Text>
            </View>
          </View>
        ))}
        <View style={styles.qrCard}>
          <View style={styles.qrBox}>
            <QRCode
              value={result?.qrValue ?? result?.claimCode ?? ""}
              size={moderateScale(150)}
            />
          </View>
          <Text style={styles.claimCodeLabel}>CLAIM CODE</Text>
          <Text style={styles.claimCode}>{result?.claimCode ?? "------"}</Text>
          <Text style={styles.qrHint}>
            Show this one QR code—or provide the claim code—to the redemption
            counter to claim every reward in this redemption.
          </Text>
        </View>
        <View style={rewardStyles.summaryBox}>
          <View style={rewardStyles.summaryRow}>
            <Text style={rewardStyles.summaryLabel}>Redemption ID</Text>
            <Text style={rewardStyles.summaryValue} selectable>
              {result?.id ?? "-"}
            </Text>
          </View>
        </View>
        <View style={rewardStyles.infoBanner}>
          <Text style={rewardStyles.infoIcon}>ℹ️</Text>
          <Text style={rewardStyles.infoText}>
            This redemption is saved as one entry in Wallet History — tap it there
            anytime to see the full breakdown and this QR code again.
          </Text>
        </View>
      </View>
    </BottomSheetScrollView>
  );
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------
function EmptyCart() {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconBox}>
        <Ionicons
          name="bag-handle-outline"
          size={moderateScale(40)}
          color={ACCENT}
        />
      </View>
      <Text style={styles.emptyTitle} maxFontSizeMultiplier={1.4}>
        No rewards added yet
      </Text>
      <Text style={styles.emptySubtitle} maxFontSizeMultiplier={1.6}>
        Browse rewards and tap Add to Cart.
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Order line row — compact icon/title/qty/amount row used in Confirm + Success
// ---------------------------------------------------------------------------
function OrderLineItemRow({ item }: { item: CartItem }) {
  const cleanTitle = item.title.replace(/\n/g, " ");
  const lineTotal = item.points * item.quantity;

  return (
    <View style={rewardStyles.rewardCard}>
      <View style={rewardStyles.rewardIconBox}>
        {item.image ? (
          <Image
            source={{ uri: item.image }}
            style={rewardStyles.rewardIconImage}
          />
        ) : (
          <Text style={rewardStyles.rewardIcon}>{item.icon}</Text>
        )}
      </View>
      <View className="flex-1">
        <Text
          style={rewardStyles.rewardTitle}
          maxFontSizeMultiplier={1.4}
          numberOfLines={2}
        >
          {cleanTitle}
        </Text>
        <Text style={rewardStyles.rewardDesc} maxFontSizeMultiplier={1.6}>
          {item.quantity} x {item.points.toLocaleString()} pts
        </Text>
      </View>
      <Text style={styles.lineTotal}>{lineTotal.toLocaleString()}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Cart item card — checkbox + icon/title/points, qty stepper + delete below
// ---------------------------------------------------------------------------
function CartItemCard({
  item,
  selected,
  onToggle,
  onIncrement,
  onDecrement,
  onRemove,
}: {
  item: CartItem;
  selected: boolean;
  onToggle: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
}) {
  const cleanTitle = item.title.replace(/\n/g, " ");
  const stockMeta = getStockMeta(item.stock, item.stockStatus);
  const atMax = typeof item.stock === "number" && item.quantity >= item.stock;

  return (
    <View style={[rewardStyles.rewardCard, styles.cartCard]}>
      <TouchableOpacity
        onPress={onToggle}
        style={styles.checkboxTouch}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={`${selected ? "Deselect" : "Select"} ${cleanTitle}`}
      >
        <Ionicons
          name={selected ? "checkbox" : "square-outline"}
          size={moderateScale(22)}
          color={selected ? ACCENT : "#C7CCC9"}
        />
      </TouchableOpacity>
      <View className="flex-1">
        <View style={styles.itemTopRow}>
          <View style={styles.compactImageBox}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.compactImage} resizeMode="contain" />
            ) : (
              <Text style={styles.fallbackIcon}>{item.icon}</Text>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.nameStockRow}>
              <Text style={styles.itemName} numberOfLines={1}>{cleanTitle}</Text>
              <Text style={[styles.stockBadgeText, { color: stockMeta.color }]} numberOfLines={1}>
                {typeof item.stock === "number"
                  ? item.stock <= 0 ? "Out of stock" : item.stock <= 5 ? `${item.stock} left` : `${item.stock} available`
                  : stockMeta.label}
              </Text>
            </View>
            <Text style={styles.itemPoints}>{item.points.toLocaleString()} pts each</Text>
          </View>
        </View>
        <View style={styles.itemFooterRow}>
          <Text style={styles.itemTotal}>{(item.points * item.quantity).toLocaleString()} pts</Text>
          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={onDecrement}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel={`Decrease quantity of ${cleanTitle}`}
            >
              <Ionicons name="remove" size={moderateScale(16)} color={INK} />
            </TouchableOpacity>
            <Text style={styles.qtyText} maxFontSizeMultiplier={1.3}>
              {item.quantity}
            </Text>
            <TouchableOpacity
              style={[styles.qtyBtn, atMax && styles.qtyBtnDisabled]}
              onPress={onIncrement}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              disabled={atMax}
              accessibilityRole="button"
              accessibilityLabel={`Increase quantity of ${cleanTitle}`}
              accessibilityState={{ disabled: atMax }}
            >
              <Ionicons name="add" size={moderateScale(16)} color={atMax ? "#C7CCC9" : INK} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={onRemove}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${cleanTitle} from cart`}
          >
            <Ionicons
              name="trash-outline"
              size={moderateScale(18)}
              color={DANGER}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Cart-only styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  cartHeader: { flexDirection: "row", alignItems: "center", marginTop: verticalScale(8), marginBottom: verticalScale(18), gap: scale(10) },
  cartHeaderIcon: { width: scale(38), height: scale(38), borderRadius: scale(11), backgroundColor: "#DCE6F4", alignItems: "center", justifyContent: "center" },
  cartHeading: { fontSize: moderateScale(17), fontWeight: "700", color: "#1A2230" },
  cartSubtitle: { fontSize: moderateScale(11), color: "#6B7A90", marginTop: verticalScale(2) },
  countPill: { backgroundColor: "#EAF0F8", paddingHorizontal: scale(9), paddingVertical: verticalScale(5), borderRadius: scale(20) },
  countPillText: { fontSize: moderateScale(10), color: ACCENT, fontWeight: "700" },
  nameStockRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  itemName: { flex: 1, fontSize: moderateScale(12.5), fontWeight: "700", color: "#1A2230" },
  itemPoints: { fontSize: moderateScale(11), color: "#6B7A90", marginTop: verticalScale(5) },
  itemTotal: { marginRight: "auto", fontSize: moderateScale(12), color: ACCENT, fontWeight: "700" },
  compactImageBox: { width: scale(48), height: scale(48), backgroundColor: "#F4F6F9", borderRadius: scale(10), marginRight: scale(10), alignItems: "center", justifyContent: "center", overflow: "hidden" },
  compactImage: { width: "100%", height: "100%" },
  fallbackIcon: { fontSize: moderateScale(23) },
  selectAllRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(12),
    paddingHorizontal: scale(2),
  },
  selectAllText: {
    marginLeft: scale(8),
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_700Bold",
    color: INK,
    flex: 1,
  },
  stockBadgeText: {
    fontSize: moderateScale(9),
    fontWeight: "600",
    marginLeft: scale(6),
    flexShrink: 0,
  },
  qtyBtnDisabled: {
    opacity: 0.4,
  },
  selectedCountText: {
    fontSize: moderateScale(12),
    fontFamily: "Inter_600SemiBold",
    color: "#4A5568",
  },
  cartCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#DDE4EE",
    borderWidth: 1,
    borderRadius: scale(14),
    padding: scale(12),
    marginBottom: verticalScale(10),
  },
  checkboxTouch: {
    alignSelf: "center",
    paddingTop: moderateScale(2),
    marginRight: scale(10),
  },
  stickyFooter: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(8),
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(28),
    paddingBottom: verticalScale(30),
  },
  emptyIconBox: {
    width: moderateScale(76),
    height: moderateScale(76),
    borderRadius: moderateScale(12),
    backgroundColor: "#F5F9FC",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: verticalScale(18),
  },
  emptyTitle: {
    fontSize: moderateScale(17),
    fontFamily: "Inter_700Bold",
    color: INK,
    marginBottom: verticalScale(6),
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_400Regular",
    color: "#4A5568",
    textAlign: "center",
    lineHeight: moderateScale(19),
  },
  itemTopRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(9),
  },
  itemFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: scale(10),
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: "#E7E9E6",
    paddingHorizontal: scale(4),
  },
  qtyBtn: {
    width: moderateScale(28),
    height: moderateScale(28),
    justifyContent: "center",
    alignItems: "center",
  },
  qtyText: {
    minWidth: scale(24),
    textAlign: "center",
    fontSize: moderateScale(14),
    fontFamily: "Inter_700Bold",
    color: INK,
  },
  deleteBtn: {
    width: moderateScale(34),
    height: moderateScale(34),
    borderRadius: moderateScale(12),
    backgroundColor: "#FDEDEC",
    justifyContent: "center",
    alignItems: "center",
  },
  lineTotal: {
    fontSize: moderateScale(14.5),
    fontFamily: "Inter_700Bold",
    color: INK,
    marginLeft: scale(8),
  },
  qrCard: {
    width: "100%",
    alignItems: "center",
    backgroundColor: "#F5F9FC",
    borderRadius: moderateScale(12),
    borderWidth: 1.5,
    borderColor: ACCENT,
    borderStyle: "dashed",
    padding: moderateScale(20),
    marginTop: verticalScale(4),
    marginBottom: verticalScale(16),
  },
  qrBox: {
    backgroundColor: "#FFF",
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(14),
  },
  claimCodeLabel: {
    fontSize: moderateScale(11),
    fontFamily: "Inter_700Bold",
    color: "#4A5568",
    letterSpacing: 1,
    marginBottom: verticalScale(4),
  },
  claimCode: {
    fontSize: moderateScale(24),
    fontFamily: "Inter_700Bold",
    color: INK,
    letterSpacing: 4,
    marginBottom: verticalScale(12),
  },
  qrHint: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_400Regular",
    color: "#374151",
    textAlign: "center",
    lineHeight: moderateScale(18),
  },
  cartRoot: {
    flex: 1,
    paddingHorizontal: scale(20),
  },
  scrollableList: {
    flex: 1,
  },
  scrollableListContent: {
    paddingBottom: verticalScale(12),
  },
  plainRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: verticalScale(4),
  },
  plainLabel: {
    fontSize: moderateScale(13.5),
    fontFamily: "Inter_400Regular",
    color: "#4A5568",
  },
  plainValue: {
    fontSize: moderateScale(14),
    fontFamily: "Inter_700Bold",
    color: INK,
  },
  plainValueGreen: {
    fontSize: moderateScale(14),
    fontFamily: "Inter_700Bold",
    color: SUCCESS,
  },
  hintText: {
    fontSize: moderateScale(12.5),
    fontFamily: "Inter_400Regular",
    color: "#4A5568",
    marginBottom: verticalScale(8),
  },
  confirmHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(18),
  },
  closeButton: {
    width: 48,
    height: 48,
    borderRadius: moderateScale(12),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F9FC",
    marginTop: verticalScale(18),
  },
});
