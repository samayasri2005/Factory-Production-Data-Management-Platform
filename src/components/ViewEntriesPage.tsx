import React, { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Download,
  Calendar,
  Search,
  Eye,
  Edit,
  AlertTriangle,
  Archive,
  ArchiveRestore,
  Grid,
  Table,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calculator,
} from "lucide-react";
import { useProductionData } from "@/hooks/useProductionData";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format, parseISO } from "date-fns";
import { FormLayoutPDFGenerator } from "./FormLayoutPDFGenerator";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BackupRecoveryPage } from "./BackupRecoveryPage";

interface ViewEntriesPageProps {
  onViewDetails?: (entryId: string) => void;
  onEdit?: (entryId: string) => void;
}

type ViewMode = "entries" | "backup";
type DisplayMode = "cards" | "sectional";

export const ViewEntriesPage = ({
  onViewDetails,
  onEdit,
}: ViewEntriesPageProps) => {
  const { entries, saveEntry } = useProductionData();
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [searchDate, setSearchDate] = useState<string>("");
  const [viewMode, setViewMode] = useState<ViewMode>("entries");
  const [displayMode, setDisplayMode] = useState<DisplayMode>("cards");
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const { user } = useAuth();

  const [showArchived, setShowArchived] = useState(false);
  const [showPlantOff, setShowPlantOff] = useState(true); // Show plant off days by default

  // Section definitions for sectional view (removed entry_details as requested)
  const sections = [
    {
      id: "position_levels",
      title: "Position Levels",
      fields: [
        { key: "cv1", label: "CV-1 (m)", type: "number" },
        { key: "cv2", label: "CV-2 (m)", type: "number" },
        { key: "cv3", label: "CV-3 (m)", type: "number" },
        { key: "pf1", label: "PF-1 (m)", type: "number" },
        { key: "pf2", label: "PF-2 (m)", type: "number" },
        { key: "pf3", label: "PF-3 (m)", type: "number" },
        { key: "f1", label: "F-1 (m)", type: "number" },
        { key: "f2", label: "F-2 (m)", type: "number" },
        { key: "f3", label: "F-3 (m)", type: "number" },
        { key: "f4", label: "F-4 (m)", type: "number" },
        { key: "f5", label: "F-5 (m)", type: "number" },
        { key: "f6", label: "F-6 (m)", type: "number" },
        { key: "wht", label: "WHT (m)", type: "number" },
        {
          key: "position_levels_final_output",
          label: "Final Output (Calculated)",
          type: "calculated",
          formula: "((F1+F2+F3+F4+F5+F6+WHT) × 43870) ÷ 2600",
        },
      ],
    },
    {
      id: "molasses_tanks",
      title: "Molasses Tanks",
      fields: [
        {
          key: "molasses_storage_tank1",
          label: "Storage Tank 1 (MT)",
          type: "calculated",
        },
        {
          key: "molasses_storage_tank2",
          label: "Storage Tank 2 (MT)",
          type: "calculated",
        },
        {
          key: "molasses_day_tank",
          label: "Day Tank (MT)",
          type: "calculated",
        },
        {
          key: "molasses_receiving_tank",
          label: "Receiving Tank (MT)",
          type: "number",
        },
      ],
    },
    {
      id: "production_details",
      title: "Production Details",
      fields: [
        { key: "production_ena", label: "ENA (BL)", type: "number" },
        { key: "production_is", label: "IS (BL)", type: "number" },
        { key: "production_eth", label: "ETH (BL)", type: "number" },
        { key: "production_alcohol", label: "Alcohol (BL)", type: "number" },
        { key: "production_yield", label: "Yield (%)", type: "calculated" },
        {
          key: "production_wash_dist",
          label: "Wash Dist (KL)",
          type: "calculated",
        },
        { key: "production_fe", label: "FE", type: "number" },
        { key: "production_de", label: "DE", type: "number" },
      ],
    },
    {
      id: "sales",
      title: "Sales (Daily Entered Values)",
      fields: [
        { key: "sales_ena", label: "ENA Sales", type: "number" },
        { key: "sales_c_eth", label: "C-ETH Sales", type: "number" },
        { key: "sales_is", label: "IS Sales", type: "number" },
        { key: "sales_s_eth", label: "S-ETH Sales", type: "number" },
        { key: "sales_b_eth", label: "B-ETH Sales", type: "number" },
      ],
    },
    {
      id: "material_balance",
      title: "Material Balance",
      fields: [
        {
          key: "coal_ob",
          label: "Coal OB (MT)",
          type: "number",
          prevLink: true,
        },
        { key: "coal_rec", label: "Coal Received (MT)", type: "number" },
        { key: "coal_cons", label: "Coal Consumed (MT)", type: "number" },
        {
          key: "coal_cb",
          label: "Coal CB (MT)",
          type: "calculated",
          formula: "OB + Received - Consumed",
        },
        {
          key: "bagasse_ob",
          label: "Bagasse OB (MT)",
          type: "number",
          prevLink: true,
        },
        { key: "bagasse_rec", label: "Bagasse Received (MT)", type: "number" },
        { key: "bagasse_cons", label: "Bagasse Consumed (MT)", type: "number" },
        {
          key: "bagasse_cb",
          label: "Bagasse CB (MT)",
          type: "calculated",
          formula: "OB + Received - Consumed",
        },
      ],
    },
    {
      id: "power_details",
      title: "Power Details",
      fields: [
        { key: "power_gen", label: "Power Generation (MW)", type: "number" },
        {
          key: "power_in_house_cons",
          label: "In-House Consumption (MW)",
          type: "calculated",
          formula:
            "Power Gen + From Dist to Sugar + From Sugar to Dist + From KEB",
        },
        {
          key: "power_from_dist_to_sugar",
          label: "From Dist to Sugar (MW)",
          type: "number",
        },
        {
          key: "power_from_sugar_to_dist",
          label: "From Sugar to Dist (MW)",
          type: "number",
        },
        { key: "power_from_keb", label: "From KEB (MW)", type: "number" },
      ],
    },
    {
      id: "fermenter_readings",
      title: "Fermenter Readings",
      fields: [
        { key: "fermenter_f1", label: "F-1", type: "number" },
        { key: "fermenter_f2", label: "F-2", type: "number" },
        { key: "fermenter_f3", label: "F-3", type: "number" },
        { key: "fermenter_f4", label: "F-4", type: "number" },
        { key: "fermenter_f5", label: "F-5", type: "number" },
        { key: "fermenter_f6", label: "F-6", type: "number" },
        { key: "fermenter_pf1_and_2", label: "PF-1 & 2", type: "number" },
        { key: "fermenter_pf3", label: "PF-3", type: "number" },
        {
          key: "total_fermenter_readings",
          label: "Total Fermenter (Final Value - First 6 Digits)",
          type: "calculated",
          formula:
            "Sum of (Today's Value - Previous Day's Value) × 1.40 × 2600",
        },
      ],
    },
    {
      id: "wash_feed_tracking",
      title: "Wash Feed Tracking",
      fields: [
        { key: "rs_feed_tank_dip", label: "RS Feed Tank Dip", type: "number" },
        {
          key: "wash_feed_as_per_plc",
          label: "Wash Feed As Per PLC",
          type: "number",
        },
        {
          key: "ferm_wash_near_phe",
          label: "Ferm Wash Near PHE",
          type: "number",
        },
        {
          key: "sp_wash_out_to_lagoon",
          label: "SP Wash Out To Lagoon",
          type: "number",
        },
        { key: "csw_to_boiler", label: "CSW to Boiler", type: "number" },
      ],
    },
    {
      id: "molasses_batch_readings",
      title: "Molasses Batch Readings",
      fields: [
        {
          key: "batch_total_in_dips",
          label: "Batch Total in Dips",
          type: "number",
        },
        {
          key: "totaliser_total_in_tons",
          label: "Totaliser Total in Tons",
          type: "number",
        },
        {
          key: "molasses_batch_diff",
          label: "Batch Difference",
          type: "calculated",
          formula: "|Today's Batch - Previous Day's Batch|",
        },
        {
          key: "molasses_totaliser_diff",
          label: "Totaliser Difference",
          type: "calculated",
          formula: "|Today's Totaliser - Previous Day's Totaliser|",
        },
      ],
    },
    {
      id: "new_fermenter_fields",
      title: "New Fermenter Fields",
      fields: [
        { key: "new_f1", label: "New F-1", type: "text" },
        { key: "new_f2", label: "New F-2", type: "text" },
        { key: "new_f3", label: "New F-3", type: "text" },
        { key: "new_f4", label: "New F-4", type: "text" },
        { key: "new_f5", label: "New F-5", type: "text" },
        { key: "new_f6", label: "New F-6", type: "text" },
      ],
    },
    {
      id: "wash_and_brix",
      title: "Wash & Brix",
      fields: [
        {
          key: "wash_from_lagoon_at_6",
          label: "Wash from Lagoon at 6",
          type: "number",
        },
        {
          key: "wash_from_lagoon_at_18",
          label: "Wash from Lagoon at 18",
          type: "number",
        },
        { key: "wash_brix_at_6", label: "Wash Brix at 6", type: "number" },
        { key: "wash_brix_at_18", label: "Wash Brix at 18", type: "number" },
        {
          key: "from_swst_to_evapn_feed",
          label: "From SWST to Evapn Feed",
          type: "number",
        },
        { key: "feed_rate", label: "Feed Rate", type: "number" },
      ],
    },
    {
      id: "wtp_and_totalisers",
      title: "WTP & Totalisers",
      fields: [
        { key: "raw_water_tank1", label: "Raw Water Tank 1", type: "number" },
        { key: "raw_water_tank2", label: "Raw Water Tank 2", type: "number" },
        { key: "dm_water_tank", label: "DM Water Tank", type: "number" },
        {
          key: "service_water_tank",
          label: "Service Water Tank",
          type: "number",
        },
        { key: "fire_water_tank", label: "Fire Water Tank", type: "number" },
      ],
    },
    {
      id: "lagoon_and_slop",
      title: "Lagoon & Slop",
      fields: [
        { key: "slop_reading", label: "Slop Reading", type: "number" },
        { key: "return_reading", label: "Return Reading", type: "number" },
        {
          key: "lagoon_slop_result",
          label: "Lagoon Slop Result",
          type: "calculated",
          formula:
            "|(Slop Reading - Prev Slop) - (Return Reading - Prev Return)| × 1.23",
        },
      ],
    },
    {
      id: "sugar_factory",
      title: "Sugar Factory",
      fields: [
        { key: "sugar_factory_on_date", label: "On Date", type: "number" },
        {
          key: "sugar_factory_to_date",
          label: "To Date",
          type: "calculated",
          formula: "Previous To Date + On Date",
        },
        {
          key: "sugar_factory_balance",
          label: "Balance",
          type: "calculated",
          formula: "Base Value (9000) - To Date",
        },
        { key: "cartridge", label: "Cartridge", type: "text" },
      ],
    },
    {
      id: "boiler_details",
      title: "Boiler Details",
      fields: [
        { key: "boiler_steam_gen", label: "Steam Generation", type: "number" },
        { key: "boiler_slop_cons", label: "Slop Consumption", type: "number" },
        {
          key: "boiler_feed_water_cons",
          label: "Feed Water Consumption",
          type: "number",
        },
      ],
    },
    {
      id: "production_summary",
      title: "Production Summary (Cumulative Values)",
      fields: [
        {
          key: "ena_ytd_prod",
          label: "ENA YTD PROD",
          type: "calculated",
          formula: "Previous YTD + Today's Production",
        },
        {
          key: "ena_stock",
          label: "ENA STOCK",
          type: "calculated",
          formula: "Previous Stock + Production - Sales",
        },
        {
          key: "ena_month_prodn",
          label: "ENA MONTH PRODN",
          type: "calculated",
          formula: "Previous Month + Today's Production",
        },
        {
          key: "ena_sales",
          label: "ENA SALES",
          type: "calculated",
          formula: "Previous Sales + Today's Sales",
        },
        { key: "c_eth_ytd_prod", label: "C-ETH YTD PROD", type: "calculated" },
        { key: "c_eth_stock", label: "C-ETH STOCK", type: "calculated" },
        {
          key: "c_eth_month_prodn",
          label: "C-ETH MONTH PRODN",
          type: "calculated",
        },
        { key: "c_eth_sales", label: "C-ETH SALES", type: "calculated" },
        { key: "is_ytd_prod", label: "IS YTD PROD", type: "calculated" },
        { key: "is_stock", label: "IS STOCK", type: "calculated" },
        { key: "is_month_prodn", label: "IS MONTH PRODN", type: "calculated" },
        { key: "is_sales", label: "IS SALES", type: "calculated" },
      ],
    },
  ];

  // Helper function to get previous day data for calculations
  const getPreviousDayData = (currentDate: string, entries: any[]) => {
    const currentDateObj = new Date(currentDate);
    const prevDate = new Date(currentDateObj);
    prevDate.setDate(prevDate.getDate() - 1);
    const prevDateStr = prevDate.toISOString().split("T")[0];

    return entries.find((entry) => entry.date === prevDateStr);
  };
  const [fallbackArchived, setFallbackArchived] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem("fallbackArchivedEntries");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });
  const [useFallback, setUseFallback] = useState(false);

  // Save fallback archive state to localStorage
  useEffect(() => {
    if (useFallback) {
      try {
        localStorage.setItem(
          "fallbackArchivedEntries",
          JSON.stringify([...fallbackArchived]),
        );
      } catch (error) {
        console.error("Failed to save fallback archive state:", error);
      }
    }
  }, [fallbackArchived, useFallback]);

  const months = [
    { value: "01", label: "January" },
    { value: "02", label: "February" },
    { value: "03", label: "March" },
    { value: "04", label: "April" },
    { value: "05", label: "May" },
    { value: "06", label: "June" },
    { value: "07", label: "July" },
    { value: "08", label: "August" },
    { value: "09", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  const filteredEntries = useMemo(() => {
    let filtered = [...entries];

    // Filter by archive status (database or fallback)
    filtered = filtered.filter((entry) => {
      const isArchived = useFallback
        ? fallbackArchived.has(entry.id)
        : entry.is_deleted === true;
      return showArchived ? isArchived : !isArchived;
    });

    // Filter by year
    if (selectedYear !== "all") {
      filtered = filtered.filter((entry) =>
        entry.date.startsWith(selectedYear),
      );
    }

    // Filter by month
    if (selectedMonth !== "all") {
      filtered = filtered.filter((entry) => {
        const entryMonth = entry.date.split("-")[1];
        return entryMonth === selectedMonth;
      });
    }

    // Filter by search date
    if (searchDate) {
      filtered = filtered.filter((entry) =>
        entry.date.toLowerCase().includes(searchDate.toLowerCase()),
      );
    }

    // Filter by plant off status (only hide if showPlantOff is false AND entry has plant_off = true)
    if (!showPlantOff) {
      filtered = filtered.filter((entry) => entry.plant_off !== true);
    }

    // Filter out backup entries from regular view (they should only appear in backup page)
    if (viewMode === "entries") {
      filtered = filtered.filter((entry) =>
        !entry.date.includes("_backup_") &&
        !entry.sales_daily_figures?.startsWith("BACKUP_OF_") &&
        entry.sales_product_type !== "BACKUP_ENTRY"
      );
    }

    return filtered.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }, [
    entries,
    selectedYear,
    selectedMonth,
    searchDate,
    showArchived,
    showPlantOff,
    useFallback,
    fallbackArchived,
    viewMode,
  ]);

  const exportAllData = () => {
    try {
      const dataStr = JSON.stringify(entries, null, 2);
      const dataUri =
        "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
      const exportFileDefaultName = `production_data_${new Date().toISOString().split("T")[0]}.json`;
      const linkElement = document.createElement("a");
      linkElement.setAttribute("href", dataUri);
      linkElement.setAttribute("download", exportFileDefaultName);
      linkElement.click();
      toast.success("Data exported successfully!");
    } catch (error) {
      toast.error("Failed to export data");
    }
  };

  const importData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const jsonData = JSON.parse(text);

      if (!Array.isArray(jsonData)) {
        toast.error("Invalid file format. Expected an array of entries.");
        return;
      }

      let importedCount = 0;
      let skippedCount = 0;

      for (const entry of jsonData) {
        const existingEntry = entries.find((e) => e.date === entry.date);
        if (existingEntry) {
          skippedCount++;
          continue;
        }

        try {
          await saveEntry({ ...entry, id: undefined });
          importedCount++;
        } catch (error) {
          console.error("Failed to import entry:", entry.date, error);
        }
      }

      toast.success(
        `Import completed! ${importedCount} entries imported, ${skippedCount} skipped (already exist)`,
      );
      event.target.value = "";
    } catch (error) {
      toast.error("Failed to import data. Please check the file format.");
    }
  };

  const archiveEntry = async (entryId: string) => {
    if (!user) {
      toast.error("User not authenticated");
      return;
    }

    try {
      const { error } = await supabase
        .from("production_entries")
        .update({
          is_deleted: true,
          deleted_at: new Date().toISOString(),
        })
        .eq("id", entryId)
        .eq("user_id", user.id);

      if (error) {
        if (
          error.message?.includes('column "is_deleted" does not exist') ||
          error.message?.includes('column "deleted_at" does not exist') ||
          error.message?.includes("schema cache")
        ) {
          console.log("Database columns not found, switching to fallback mode");
          setUseFallback(true);
          setFallbackArchived((prev) => new Set([...prev, entryId]));
          toast.success(
            "Entry archived successfully! (Using temporary storage - run database migration for permanent storage)",
          );
          return;
        }
        throw error;
      }

      // Refresh the entries list
      window.location.reload();
      toast.success("Entry archived successfully!");
    } catch (error: any) {
      const errorMessage =
        error?.message || error?.toString() || "Unknown error";
      toast.error(`Failed to archive entry: ${errorMessage}`);
      console.error("Archive error details:", {
        error,
        message: error?.message,
        code: error?.code,
        details: error?.details,
      });
    }
  };

  const removePlantOffStatus = async (entryId: string) => {
    if (!user) {
      toast.error("User not authenticated");
      return;
    }

    try {
      const { error } = await supabase
        .from("production_entries")
        .update({
          plant_off: false,
        })
        .eq("id", entryId)
        .eq("user_id", user.id);

      if (error) {
        if (error.message?.includes('plant_off')) {
          toast.error("Plant off feature not supported in current database schema");
          return;
        }
        throw error;
      }

      // Refresh the entries list
      window.location.reload();
      toast.success("Plant off status removed successfully!");
    } catch (error: any) {
      toast.error(`Failed to remove plant off status: ${error.message}`);
    }
  };

  const unarchiveEntry = async (entryId: string) => {
    if (!user) {
      toast.error("User not authenticated");
      return;
    }

    try {
      const { error } = await supabase
        .from("production_entries")
        .update({
          is_deleted: false,
          deleted_at: null,
        })
        .eq("id", entryId)
        .eq("user_id", user.id);

      if (error) {
        if (
          error.message?.includes('column "is_deleted" does not exist') ||
          error.message?.includes('column "deleted_at" does not exist') ||
          error.message?.includes("schema cache")
        ) {
          console.log("Database columns not found, switching to fallback mode");
          setUseFallback(true);
          setFallbackArchived((prev) => {
            const newSet = new Set(prev);
            newSet.delete(entryId);
            return newSet;
          });
          toast.success(
            "Entry restored successfully! (Using temporary storage - run database migration for permanent storage)",
          );
          return;
        }
        throw error;
      }

      // Refresh the entries list
      window.location.reload();
      toast.success("Entry restored successfully!");
    } catch (error: any) {
      const errorMessage =
        error?.message || error?.toString() || "Unknown error";
      toast.error(`Failed to restore entry: ${errorMessage}`);
      console.error("Restore error details:", {
        error,
        message: error?.message,
        code: error?.code,
        details: error?.details,
      });
    }
  };

  // Return backup page if in backup mode
  if (viewMode === "backup") {
    return (
      <BackupRecoveryPage
        onViewDetails={onViewDetails}
        onEdit={onEdit}
        onBack={() => setViewMode("entries")}
      />
    );
  }

  return (
    <div className="space-y-6 p-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">View Entries</h1>
          <p className="text-muted-foreground">
            View historical production data entries
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            onClick={() => setShowArchived(!showArchived)}
            className="flex items-center gap-2"
          >
            {showArchived ? (
              <>
                <ArchiveRestore className="h-4 w-4" />
                Show Active (
                {useFallback
                  ? entries.filter((e) => !fallbackArchived.has(e.id)).length
                  : entries.filter((e) => !e.is_deleted).length}
                )
              </>
            ) : (
              <>
                <Archive className="h-4 w-4" />
                Show Archived (
                {useFallback
                  ? fallbackArchived.size
                  : entries.filter((e) => e.is_deleted).length}
                )
              </>
            )}
          </Button>
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
            <Grid className="h-4 w-4" />
            <span className="text-sm">Cards</span>
            <Switch
              checked={displayMode === "sectional"}
              onCheckedChange={(checked) =>
                setDisplayMode(checked ? "sectional" : "cards")
              }
            />
            <span className="text-sm">Sectional</span>
            <Table className="h-4 w-4" />
          </div>
          <Button
            variant={viewMode === "backup" ? "default" : "outline"}
            onClick={() => setViewMode("backup")}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Backup & Recovery
          </Button>
        </div>
      </div>

      {/* Migration Notice */}
      {useFallback && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Archive Feature Notice:</strong> You're using temporary
            storage for archived entries. To enable permanent archive storage
            that persists across sessions, please run the database migration.
            Check the <code>ARCHIVE_MIGRATION.md</code> file for SQL commands.
          </AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Filter Entries
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Filter Toggles */}
            <div className="md:col-span-4 flex flex-wrap items-center gap-4 pb-4 border-b">
              <div className="flex items-center space-x-2">
                <Switch
                  id="show-archived"
                  checked={showArchived}
                  onCheckedChange={setShowArchived}
                />
                <Label htmlFor="show-archived" className="text-sm">
                  Show Archived Entries
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="show-plant-off"
                  checked={showPlantOff}
                  onCheckedChange={setShowPlantOff}
                />
                <Label htmlFor="show-plant-off" className="text-sm">
                  Show Plant Off Days
                </Label>
              </div>
            </div>
            <div>
              <Label htmlFor="year">Year</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="month">Month</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue placeholder="Select month" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Months</SelectItem>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="search">Search Date</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  type="text"
                  placeholder="YYYY-MM-DD"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="flex items-end">
              <Button
                onClick={exportAllData}
                variant="outline"
                className="w-full"
              >
                <Download className="h-4 w-4 mr-2" />
                Export All Data
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Entries List */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-lg font-semibold">
              {showArchived ? "Archived" : "Active"} Entries (
              {filteredEntries.length})
            </h2>
            {filteredEntries.filter(entry => entry.plant_off).length > 0 && (
              <p className="text-sm text-orange-600 mt-1">
                <AlertTriangle className="h-3 w-3 inline mr-1" />
                {filteredEntries.filter(entry => entry.plant_off).length} Plant Off day(s)
              </p>
            )}
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground">
                No entries found matching your criteria.
              </p>
            </CardContent>
          </Card>
        ) : displayMode === "sectional" ? (
          selectedSection ? (
            // Section Detail Subpage
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => setSelectedSection(null)}
                  className="flex items-center gap-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back to Sections
                </Button>
                <h2 className="text-xl font-semibold">
                  {sections.find((s) => s.id === selectedSection)?.title}
                </h2>
              </div>

              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-3 font-medium bg-gray-50 sticky left-0 z-10 min-w-[200px]">
                            Field
                          </th>
                          {filteredEntries.slice(0, 15).map((entry) => (
                            <th
                              key={entry.id}
                              className={`text-center p-3 font-medium min-w-[120px] ${
                                entry.plant_off
                                  ? "bg-orange-50 border-orange-200"
                                  : "bg-gray-50"
                              }`}
                            >
                              <div className="text-sm font-semibold">
                                {format(parseISO(entry.date), "MMM dd")}
                                {entry.plant_off && (
                                  <span className="ml-1 text-orange-600">
                                    <AlertTriangle className="h-3 w-3 inline" />
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-500">
                                {format(parseISO(entry.date), "yyyy")}
                              </div>
                              {entry.plant_off && (
                                <div className="text-xs text-orange-600 font-medium">
                                  Plant Off
                                </div>
                              )}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sections
                          .find((s) => s.id === selectedSection)
                          ?.fields.map((field) => (
                            <tr
                              key={field.key}
                              className="border-b hover:bg-gray-50"
                            >
                              <td className="p-3 bg-white sticky left-0 z-10 border-r">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">
                                    {field.label}
                                  </span>
                                  {field.type === "calculated" && (
                                    <Calculator className="h-4 w-4 text-blue-500" />
                                  )}
                                  {field.prevLink && (
                                    <span className="text-sm text-orange-500">
                                      ⏪
                                    </span>
                                  )}
                                </div>
                                {field.formula && (
                                  <div className="text-xs text-gray-500 mt-1">
                                    Formula: {field.formula}
                                  </div>
                                )}
                              </td>
                              {filteredEntries.slice(0, 15).map((entry) => {
                                const value =
                                  entry[field.key as keyof typeof entry];
                                const prevData = getPreviousDayData(
                                  entry.date,
                                  filteredEntries,
                                );
                                const displayValue =
                                  value !== null && value !== undefined
                                    ? typeof value === "number"
                                      ? value.toLocaleString()
                                      : value.toString()
                                    : "-";

                                return (
                                  <td
                                    key={entry.id}
                                    className="p-3 text-center border-l"
                                  >
                                    <div className="text-sm font-medium">
                                      {displayValue}
                                    </div>
                                    {field.prevLink && prevData && (
                                      <div className="text-xs text-orange-600 mt-1">
                                        Prev:{" "}
                                        {prevData[
                                          field.key as keyof typeof prevData
                                        ] || 0}
                                      </div>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                      </tbody>
                    </table>

                    {filteredEntries.length > 15 && (
                      <div className="text-center py-4 text-sm text-gray-500 bg-gray-50">
                        Showing latest 15 entries. Use filters to view specific
                        date ranges.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            // Section Grid Overview
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {sections.map((section) => (
                <Card
                  key={section.id}
                  className="hover:shadow-lg transition-all duration-200 cursor-pointer border-2 hover:border-blue-300"
                  onClick={() => setSelectedSection(section.id)}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center justify-between">
                      <span>{section.title}</span>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="text-sm text-gray-600">
                        {section.fields.length} fields
                      </div>
                      <div className="text-xs text-gray-500">
                        {section.fields
                          .slice(0, 3)
                          .map((f) => f.label)
                          .join(", ")}
                        {section.fields.length > 3 && "..."}
                      </div>
                      <div className="flex items-center gap-2 mt-3">
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {
                            section.fields.filter(
                              (f) => f.type === "calculated",
                            ).length
                          }{" "}
                          calculated
                        </span>
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          {
                            section.fields.filter(
                              (f) => f.type !== "calculated",
                            ).length
                          }{" "}
                          manual
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        ) : (
          // Cards View (existing)
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredEntries.map((entry) => (
              <Card
                key={entry.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    <span className="text-lg font-semibold">
                      {format(parseISO(entry.date), "MMMM dd, yyyy")}
                    </span>
                    {entry.plant_off === true && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
                        <AlertTriangle className="h-3 w-3" />
                        Plant Off
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 flex-wrap">
                    {onViewDetails && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onViewDetails(entry.id)}
                        className="flex items-center gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </Button>
                    )}
                    {onEdit && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onEdit(entry.id)}
                        className="flex items-center gap-1"
                      >
                        <Edit className="h-3 w-3" />
                        Edit
                      </Button>
                    )}
                    <FormLayoutPDFGenerator
                      data={entry}
                      date={entry.date}
                      size="sm"
                      variant="outline"
                    />
                    {entry.plant_off && !showArchived && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => removePlantOffStatus(entry.id)}
                        className="flex items-center gap-1 text-orange-600 border-orange-300 hover:bg-orange-50"
                      >
                        <AlertTriangle className="h-3 w-3" />
                        Remove Plant Off
                      </Button>
                    )}
                    {showArchived ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => unarchiveEntry(entry.id)}
                        className="flex items-center gap-1"
                      >
                        <ArchiveRestore className="h-3 w-3" />
                        Restore
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => archiveEntry(entry.id)}
                        className="flex items-center gap-1"
                      >
                        <Archive className="h-3 w-3" />
                        Archive
                      </Button>
                    )}
                  </div>

                  <div className="text-xs text-gray-500 space-y-1">
                    <div>
                      Created: {new Date(entry.created_at).toLocaleString()}
                    </div>
                    <div>
                      Updated: {new Date(entry.updated_at).toLocaleString()}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  {/* Production Summary */}
                  <div>
                    <h4 className="font-medium text-sm mb-2">
                      Production Summary
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-gray-50 p-2 rounded">
                        <span className="font-medium">ENA YTD:</span>{" "}
                        {entry.ena_ytd_prod || 0}
                      </div>
                      <div className="bg-gray-50 p-2 rounded">
                        <span className="font-medium">ENA Stock:</span>{" "}
                        {entry.ena_stock || 0}
                      </div>
                      <div className="bg-gray-50 p-2 rounded">
                        <span className="font-medium">Coal CB:</span>{" "}
                        {entry.coal_cb || 0} MT
                      </div>
                      <div className="bg-gray-50 p-2 rounded">
                        <span className="font-medium">Power Gen:</span>{" "}
                        {entry.power_gen || 0} MW
                      </div>
                    </div>
                  </div>

                  {/* Key Metrics */}
                  <div>
                    <h4 className="font-medium text-sm mb-2">Key Metrics</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-blue-50 p-2 rounded">
                        <span className="font-medium">Production ENA:</span>{" "}
                        {entry.production_ena || 0} BL
                      </div>
                      <div className="bg-green-50 p-2 rounded">
                        <span className="font-medium">Yield:</span>{" "}
                        {entry.production_yield || 0}%
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
