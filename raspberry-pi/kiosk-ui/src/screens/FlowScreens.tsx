import { useState } from "react";
import { KioskButton, ScreenShell, prettyMaterialName } from "../components/ui";

export interface PendingItem {
  materialType: string;
  qualityState: "good" | "bad";
  measuredWeightGrams?: number;
}

interface WeighScreenProps {
  item: PendingItem;
  onWeighed: (grams: number) => void;
  onCancel: () => void;
}

/** Mock weighing step — the live load cell integration lands in a later ticket. */
export function WeighScreen({ item, onWeighed, onCancel }: WeighScreenProps) {
  const [grams, setGrams] = useState<number | null>(null);

  return (
    <ScreenShell
      title="Place Item on the Scale"
      subtitle={prettyMaterialName(item.materialType)}
    >
      <div className="flex h-56 w-full max-w-md flex-col items-center justify-center rounded-3xl bg-white shadow-sm">
        {grams != null ? (
          <span className="text-6xl font-black text-sky-600">{grams}g</span>
        ) : (
          <span className="text-2xl text-slate-400">Waiting for weight...</span>
        )}
      </div>
      {grams == null ? (
        <KioskButton variant="secondary" onClick={() => setGrams(25)}>
          Mock Weigh 25g (dev)
        </KioskButton>
      ) : (
        <KioskButton onClick={() => onWeighed(grams)}>Continue</KioskButton>
      )}
      <KioskButton variant="ghost" onClick={onCancel}>
        Cancel item
      </KioskButton>
    </ScreenShell>
  );
}

interface ReviewScreenProps {
  items: PendingItem[];
  submitting: boolean;
  onAddMore: () => void;
  onSubmit: () => void;
  onCancel: () => void;
}

/** Running list of scanned items with the Finish & Submit action. */
export function ReviewScreen({
  items,
  submitting,
  onAddMore,
  onSubmit,
  onCancel,
}: ReviewScreenProps) {
  const totalGrams = items.reduce(
    (sum, item) => sum + (item.measuredWeightGrams ?? 0),
    0,
  );

  return (
    <ScreenShell
      title="Review Your Items"
      subtitle={`${items.length} item${items.length === 1 ? "" : "s"} · ${totalGrams}g total`}
    >
      <ul className="flex max-h-[45vh] w-full max-w-xl flex-col gap-2 overflow-y-auto">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex items-center justify-between rounded-2xl bg-white px-6 py-4 shadow-sm"
          >
            <span className="text-lg font-semibold text-slate-800">
              {prettyMaterialName(item.materialType)}
            </span>
            <span className="text-lg text-slate-500">
              {item.measuredWeightGrams}g
            </span>
          </li>
        ))}
      </ul>
      <div className="flex gap-4">
        <KioskButton variant="secondary" onClick={onAddMore}>
          Add Another Item
        </KioskButton>
        <KioskButton onClick={onSubmit} disabled={submitting}>
          {submitting ? "Submitting..." : "Finish & Submit"}
        </KioskButton>
      </div>
      <KioskButton variant="ghost" onClick={onCancel}>
        Cancel session
      </KioskButton>
    </ScreenShell>
  );
}

/** The item is moving from the Chamber to its Sorting Bin; input is blocked until it lands. */
export function SortingScreen() {
  return (
    <ScreenShell
      title="Sorting…"
      subtitle="Please wait while your item moves to its bin."
    >
      <div className="text-8xl" aria-hidden="true">
        ♻️
      </div>
    </ScreenShell>
  );
}

/** Sorting hardware faulted; the Kiosk stays locked until staff restart the service. */
export function OutOfServiceScreen({ takeBack }: { takeBack: boolean }) {
  return (
    <ScreenShell
      title="Out of Service"
      subtitle="This kiosk is out of service. Please contact staff."
    >
      {takeBack ? (
        <div className="rounded-3xl bg-white px-10 py-6 text-center text-lg text-slate-600 shadow-sm">
          Please take your item back from the chamber.
        </div>
      ) : null}
    </ScreenShell>
  );
}

interface ThankYouScreenProps {
  queued: boolean;
  points?: number;
  onDone: () => void;
}

export function ThankYouScreen({
  queued,
  points,
  onDone,
}: ThankYouScreenProps) {
  return (
    <ScreenShell
      title={queued ? "Almost There!" : "Thank You!"}
      subtitle={
        queued
          ? "You're offline — your Eco-Points will be awarded automatically once the connection is restored."
          : `Your submission was recorded${points != null ? ` and ${points} Eco-Points were added to your wallet` : ""}.`
      }
    >
      <div className="text-8xl">{queued ? "📡" : "🌱"}</div>
      <KioskButton onClick={onDone}>Done</KioskButton>
    </ScreenShell>
  );
}

interface RejectedScreenProps {
  onRetry: () => void;
  onCancel: () => void;
}

/** Unrecognized Item Rejection — the Scan Window expired with no valid detection. */
export function RejectedScreen({ onRetry, onCancel }: RejectedScreenProps) {
  return (
    <ScreenShell
      title="Item Not Recognized"
      subtitle="We couldn't identify that as a recyclable material. Please try again with a supported item."
    >
      <div className="rounded-3xl bg-white px-10 py-6 text-center text-lg text-slate-600 shadow-sm">
        Accepted items: PET bottles · HDPE containers · aluminum & tin cans ·
        plastic and paper cups
      </div>
      <div className="flex gap-4">
        <KioskButton onClick={onRetry}>Try Again</KioskButton>
        <KioskButton variant="ghost" onClick={onCancel}>
          Cancel
        </KioskButton>
      </div>
    </ScreenShell>
  );
}
