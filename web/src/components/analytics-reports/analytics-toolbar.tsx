import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AnalyticsToolbarProps {
  period: string;
  onPeriodChange: (value: string) => void;
  barangay: string;
  onBarangayChange: (value: string) => void;
  barangayOptions: string[];
  onExport: () => void;
}

export function AnalyticsToolbar({
  period,
  onPeriodChange,
  barangay,
  onBarangayChange,
  barangayOptions,
  onExport,
}: AnalyticsToolbarProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Select value={period} onValueChange={(value) => onPeriodChange(value ?? period)}>
          <SelectTrigger className="w-40" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="last-30-days">Last 30 Days</SelectItem>
            <SelectItem value="last-3-months">Last 3 Months</SelectItem>
            <SelectItem value="last-6-months">Last 6 Months</SelectItem>
            <SelectItem value="last-12-months">Last 12 Months</SelectItem>
          </SelectContent>
        </Select>

        <Select value={barangay} onValueChange={(value) => onBarangayChange(value ?? barangay)}>
          <SelectTrigger className="w-48" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Barangays</SelectItem>
            {barangayOptions.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button variant="outline" size="sm" onClick={onExport} className="gap-2">
        <Download className="size-4" />
        Export CSV
      </Button>
    </div>
  );
}