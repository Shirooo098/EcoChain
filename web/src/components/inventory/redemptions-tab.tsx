import { useState } from "react";

import { TableSkeleton } from "@/components/loading/skeletons";
import { RedemptionsDataTable } from "@/components/inventory/redemptions-data-table";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { exportCSV, fetchAdminRedemptions, fetchAllAdminRedemptions, type RedemptionFilters } from "@/lib/redemptions";

const PAGE_SIZE = 10;

export function RedemptionsTab() {
  const [filters, setFilters] = useState<RedemptionFilters>({ search: "", status: "all", startDate: "", endDate: "" });
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const search = useDebouncedValue(filters.search);
  // An inverted range is rejected by the API; wait until the admin finishes correcting it.
  const validRange = !filters.startDate || !filters.endDate || filters.startDate <= filters.endDate;
  const applied = { ...filters, search: search.trim(), ...(validRange ? {} : { endDate: "" }) };

  // Query cache outlives the tab, so switching back shows the previous rows instead of the skeleton.
  const { data, page, setPage, isPending, error } = usePagedQuery({
    key: "admin-redemptions",
    filters: applied,
    pageSize: PAGE_SIZE,
    fetchPage: fetchAdminRedemptions,
  });

  async function handleExport() {
    setExporting(true);
    setExportError(null);

    try {
      exportCSV(await fetchAllAdminRedemptions(applied));
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Failed to export redemption records.");
    } finally {
      setExporting(false);
    }
  }

  const errorMessage = exportError ?? (error ? error.message || "Failed to load redemption records." : null);

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      {isPending ? (
        <TableSkeleton
          label="Loading redemption records"
          columns={["Claim Code", "User", "Rewards", "Qty", "Points", "Status", "Pickup Location", "Redeemed At", "Processed By", "Actions"]}
        />
      ) : (
        // Rendered even after a failed first load so the filters stay editable.
        <RedemptionsDataTable
          data={data ?? { rows: [], total: 0, pendingClaims: 0, totalPoints: 0 }}
          filters={filters}
          onFiltersChange={setFilters}
          page={page}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
          onExport={() => void handleExport()}
          exporting={exporting}
        />
      )}
    </div>
  );
}
