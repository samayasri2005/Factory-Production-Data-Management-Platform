import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ProductionData } from "@/types/production";
import { useAuth } from "./useAuth";
import { toast } from "sonner";

export const useProductionData = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["production-entries", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("production_entries")
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  // Function to get previous day's data for calculations and auto-fill
  const getPreviousDayData = useCallback(
    async (currentDate: string) => {
      if (!user) {
        console.log("❌ No user found for getPreviousDayData");
        return null;
      }

      const currentDateObj = new Date(currentDate);
      const previousDate = new Date(currentDateObj);
      previousDate.setDate(previousDate.getDate() - 1);
      const previousDateStr = previousDate.toISOString().split("T")[0];

      const { data, error } = await supabase
        .from("production_entries")
        .select("*") // Select all fields for full access to previous day data
        .eq("user_id", user.id)
        .eq("date", previousDateStr)
        .maybeSingle();

      if (error) {
        console.log(
          "No previous day data found for calculations:",
          error.message,
        );
        return null;
      }
      return data;
    },
    [user],
  );

  // Function to auto-fill OB from previous day's CB
  const autoFillOpeningBalances = useCallback(
    async (date: string) => {
      const previousData = await getPreviousDayData(date);

      if (previousData) {
        return {
          coalOb: previousData.coal_cb || 0,
          bagasseOb: previousData.bagasse_cb || 0,
          bhyOb: previousData.bhy_cb || 0,
        };
      }

      return {
        coalOb: 0,
        bagasseOb: 0,
        bhyOb: 0,
      };
    },
    [getPreviousDayData],
  );

  // Helper function to calculate month production (resets on new month)
  const calculateMonthProdn = (
    previousData: any,
    productKey: string,
    todaysProduction: number,
    currentDate?: string,
  ) => {
    if (!previousData || !currentDate) return todaysProduction;

    const currentDateObj = new Date(currentDate);
    const previousDateObj = new Date(previousData.date || currentDate);

    // If it's the first day of the month or previous data is from a different month, start from today's production
    if (
      currentDateObj.getDate() === 1 ||
      currentDateObj.getMonth() !== previousDateObj.getMonth() ||
      currentDateObj.getFullYear() !== previousDateObj.getFullYear()
    ) {
      return todaysProduction;
    }

    // Otherwise, add today's production to previous month production
    const fieldName = `${productKey}_month_prodn`;
    return (previousData[fieldName] || 0) + todaysProduction;
  };

  // Function to calculate all derived values
  const calculateDerivedValues = (
    data: Partial<ProductionData>,
    previousData?: any,
  ) => {
    const calculations: any = {};

    // Fermenter calculations: (Today's Value - Previous Day's Value) × 1.40 × 2600 - always positive
    if (data.fermenterReadings && previousData) {
      calculations.fermenter_f1_result = Math.abs(
        ((data.fermenterReadings.f1 || 0) - (previousData.fermenter_f1 || 0)) *
          1.4 *
          2600,
      );
      calculations.fermenter_f2_result = Math.abs(
        ((data.fermenterReadings.f2 || 0) - (previousData.fermenter_f2 || 0)) *
          1.4 *
          2600,
      );
      calculations.fermenter_f3_result = Math.abs(
        ((data.fermenterReadings.f3 || 0) - (previousData.fermenter_f3 || 0)) *
          1.4 *
          2600,
      );
      calculations.fermenter_f4_result = Math.abs(
        ((data.fermenterReadings.f4 || 0) - (previousData.fermenter_f4 || 0)) *
          1.4 *
          2600,
      );
      calculations.fermenter_f5_result = Math.abs(
        ((data.fermenterReadings.f5 || 0) - (previousData.fermenter_f5 || 0)) *
          1.4 *
          2600,
      );
      calculations.fermenter_f6_result = Math.abs(
        ((data.fermenterReadings.f6 || 0) - (previousData.fermenter_f6 || 0)) *
          1.4 *
          2600,
      );
      calculations.fermenter_pf1_and_2_result = Math.abs(
        ((data.fermenterReadings.pf1And2 || 0) -
          (previousData.fermenter_pf1_and_2 || 0)) *
          1.4 *
          2600,
      );
      calculations.fermenter_pf3_result = Math.abs(
        ((data.fermenterReadings.pf3 || 0) -
          (previousData.fermenter_pf3 || 0)) *
          1.4 *
          2600,
      );

      // Calculate fermenter total (sum of all 8 fermenter results)
      calculations.fermenter_total =
        calculations.fermenter_f1_result +
        calculations.fermenter_f2_result +
        calculations.fermenter_f3_result +
        calculations.fermenter_f4_result +
        calculations.fermenter_f5_result +
        calculations.fermenter_f6_result +
        calculations.fermenter_pf1_and_2_result +
        calculations.fermenter_pf3_result;
    }

    // Position levels final output: ((F1 + F2 + F3 + F4 + F5 + F6 + WHT) × 43870) �� 2600
    if (data.positionLevels) {
      const sum =
        (data.positionLevels.f1 || 0) +
        (data.positionLevels.f2 || 0) +
        (data.positionLevels.f3 || 0) +
        (data.positionLevels.f4 || 0) +
        (data.positionLevels.f5 || 0) +
        (data.positionLevels.f6 || 0) +
        (data.positionLevels.wht || 0);
      calculations.position_levels_final_output = (sum * 43870) / 2600;
    }

    // WTP Details & Totalisers calculations - same logic as ferm wash near phe: Previous Day - Today (positive only)
    if (data.wtpAndTotalisers && previousData) {
      calculations.evap_feed_totaliser_result = Math.abs(
        (previousData.evap_feed_totaliser || 0) -
          (data.wtpAndTotalisers.evapFeedTotaliser || 0),
      );
      calculations.pctp_inlet_totaliser_result = Math.abs(
        (previousData.pctp_inlet_totaliser || 0) -
          (data.wtpAndTotalisers.pctpInletTotaliser || 0),
      );
      calculations.wtp_raw_water_totaliser_result = Math.abs(
        (previousData.wtp_raw_water_totaliser || 0) -
          (data.wtpAndTotalisers.wtpRawWaterTotaliser || 0),
      );
    }

    // Wash feed tracking calculations - always positive: Today's Value - Previous Day's Value
    if (data.washFeedTracking && previousData) {
      // RS Feed Tank Dip calculation: value * 151
      calculations.rs_feed_tank_dip_result =
        (data.washFeedTracking.rsFeedTankDip || 0) * 151;

      calculations.ferm_wash_near_phe_result = Math.abs(
        (previousData.ferm_wash_near_phe || 0) -
          (data.washFeedTracking.fermWashNearPhe || 0),
      );
      calculations.sp_wash_out_to_lagoon_result = Math.abs(
        (data.washFeedTracking.spWashOutToLagoonNearPhe || 0) -
          (previousData.sp_wash_out_to_lagoon || 0),
      );
      calculations.csw_to_boiler_result = Math.abs(
        (data.washFeedTracking.cswToBoiler || 0) -
          (previousData.csw_to_boiler || 0),
      );
    }

    // Molasses batch calculations - always positive: Today's Value - Previous Day's Value
    if (data.molassesBatchReadings && previousData) {
      const batchDiff =
        (data.molassesBatchReadings.batchTotalInDips || 0) -
        (previousData.batch_total_in_dips || 0);
      const totaliserDiff =
        (data.molassesBatchReadings.totaliserTotalInTons || 0) -
        (previousData.totaliser_total_in_tons || 0);

      calculations.molasses_batch_diff = Math.abs(batchDiff);
      calculations.molasses_totaliser_diff = Math.abs(totaliserDiff);
      calculations.molasses_final_result = Math.abs(
        (batchDiff - totaliserDiff) * 1.23,
      );
    }

    // Lagoon & Slop calculations: Today's Value - Previous Day's Value - always positive, final value multiplied by 1.23
    if (data.lagoonAndSlop && previousData) {
      const slopDiff = Math.abs(
        (data.lagoonAndSlop.slopReading || 0) -
          (previousData.slop_reading || 0),
      );
      const returnDiff = Math.abs(
        (data.lagoonAndSlop.returnReading || 0) -
          (previousData.return_reading || 0),
      );

      calculations.slop_reading_result = slopDiff;
      calculations.return_reading_result = returnDiff;
      // Final lagoon and slop result multiplied by 1.23
      calculations.lagoon_slop_final_result =
        Math.abs(slopDiff - returnDiff) * 1.23;
    }

    return calculations;
  };

  const saveEntry = useMutation({
    mutationFn: async (data: Partial<ProductionData>) => {
      if (!user) throw new Error("User not authenticated");

      // Check if entry already exists for this date (for backup purposes)
      let existingEntry = null;
      if (data.date) {
        const { data: existing } = await supabase
          .from("production_entries")
          .select("*")
          .eq("user_id", user.id)
          .eq("date", data.date)
          .maybeSingle();

        existingEntry = existing;
      }

      // If entry exists and this is not an explicit update (no ID provided), create backup
      if (existingEntry && !data.id) {
        // Generate a unique backup identifier
        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(2, 8);

        // Create a unique backup date by finding an available date in the past
        // Use year 1900 as base year for backups to avoid conflicts with real data
        let backupYear = 1900;
        let backupMonth = 1;
        let backupDay = 1;
        let formattedBackupDate = '';
        let attempts = 0;
        const maxAttempts = 100; // Prevent infinite loop

        // Find an available backup date
        do {
          backupDay = 1 + (attempts % 28); // Cycle through days 1-28
          backupMonth = 1 + (Math.floor(attempts / 28) % 12); // Cycle through months
          backupYear = 1900 + Math.floor(attempts / (28 * 12)); // Increment year if needed

          formattedBackupDate = `${backupYear}-${backupMonth.toString().padStart(2, '0')}-${backupDay.toString().padStart(2, '0')}`;

          // Check if this date already exists for this user
          const { data: existingBackup } = await supabase
            .from("production_entries")
            .select("id")
            .eq("user_id", user.id)
            .eq("date", formattedBackupDate)
            .maybeSingle();

          if (!existingBackup) {
            break; // Found available date
          }
          attempts++;
        } while (attempts < maxAttempts);

        // Create backup identifier for internal tracking
        const backupIdentifier = `${existingEntry.date}_backup_${new Date().toISOString().split("T")[0]}_${timestamp}_${randomSuffix}`;

        const backupData = {
          ...existingEntry,
          id: undefined, // Remove ID to create new entry
          date: formattedBackupDate, // Use valid date format
          timestamp: existingEntry.timestamp || "05:00:00", // Keep valid time format
          created_at: undefined,
          updated_at: undefined,
          user_id: user.id, // Ensure user_id is set correctly
          // Add backup metadata in a field that can handle it (using sales_daily_figures as a backup identifier)
          sales_daily_figures: `BACKUP_OF_${existingEntry.date}_${timestamp}_${randomSuffix}`,
          // Use sales_product_type field to mark as backup (this field accepts strings)
          sales_product_type: "BACKUP_ENTRY",
        };

        console.log("Creating backup with data:");
        console.log("- Original date:", existingEntry.date);
        console.log("- Backup date (valid format):", backupData.date);
        console.log("- Backup identifier:", backupData.sales_daily_figures);
        console.log("- Backup marker:", backupData.sales_product_type);
        console.log("- Timestamp (valid format):", backupData.timestamp);
        console.log("- User ID:", backupData.user_id);
        console.log("- Has required fields:", !!(backupData.user_id && backupData.date));

        // Validate backup data before attempting to save
        if (!backupData.user_id) {
          console.error("Backup validation failed: Missing user_id");
          toast.error("Cannot create backup: Missing user information");
          return;
        }

        if (!backupData.date) {
          console.error("Backup validation failed: Missing date");
          toast.error("Cannot create backup: Missing date information");
          return;
        }

        try {
          // Save backup
          const { error: backupError } = await supabase
            .from("production_entries")
            .insert(backupData);

          if (backupError) {
            console.error("Backup creation error:", backupError.message || "Unknown error");
            console.error("Error details:", {
              message: backupError.message,
              details: backupError.details,
              hint: backupError.hint,
              code: backupError.code,
            });
            console.error("Full error object:", JSON.stringify(backupError, null, 2));
            console.error("Failed backup data sample:");
            console.error("- Date:", backupData.date);
            console.error("- User ID:", backupData.user_id);
            console.error("- Timestamp:", backupData.timestamp);
            console.error("- Has ID:", !!backupData.id);
            toast.error(
              `Failed to create backup: ${backupError.message || "Unknown error"}, but continuing with save`,
            );
          } else {
            console.log("Backup created successfully");
            toast.success(
              `Backup created for existing entry on ${existingEntry.date}`,
            );
          }
        } catch (error) {
          console.error("Unexpected error during backup creation:", error instanceof Error ? error.message : String(error));
          console.error("Full error:", error);
          toast.error(
            `Unexpected error during backup creation: ${error instanceof Error ? error.message : String(error)}, but continuing with save`,
          );
        }
      }

      // Get previous day's data for calculations
      let previousData = null;
      if (data.date) {
        const currentDateObj = new Date(data.date);
        const previousDate = new Date(currentDateObj);
        previousDate.setDate(previousDate.getDate() - 1);
        const previousDateStr = previousDate.toISOString().split("T")[0];

        const { data: prevData } = await supabase
          .from("production_entries")
          .select("*")
          .eq("user_id", user.id)
          .eq("date", previousDateStr)
          .maybeSingle();

        previousData = prevData;
      }

      // Auto-fill OB from previous day's CB if this is a new entry
      let finalData = { ...data };
      if (!data.id) {
        const autoFillData = await autoFillOpeningBalances(data.date || "");

        // Apply auto-fill only if the OB values are 0 (not manually set)
        if (finalData.coalDetails && finalData.coalDetails.ob === 0) {
          finalData.coalDetails.ob = autoFillData.coalOb;
          finalData.coalDetails.cb =
            autoFillData.coalOb +
            (finalData.coalDetails.rec || 0) -
            (finalData.coalDetails.cons || 0);
        }

        if (finalData.bagasseDetails && finalData.bagasseDetails.ob === 0) {
          finalData.bagasseDetails.ob = autoFillData.bagasseOb;
          finalData.bagasseDetails.cb =
            autoFillData.bagasseOb +
            (finalData.bagasseDetails.rec || 0) -
            (finalData.bagasseDetails.cons || 0);
        }

        if (finalData.bhyDetails && finalData.bhyDetails.ob === 0) {
          finalData.bhyDetails.ob = autoFillData.bhyOb;
          finalData.bhyDetails.cb =
            autoFillData.bhyOb +
            (finalData.bhyDetails.rec || 0) -
            (finalData.bhyDetails.cons || 0);
        }
      }

      // Calculate all derived values
      const calculations = calculateDerivedValues(finalData, previousData);

      // Prepare complete entry data
      const entryDataComplete = {
        user_id: user.id,
        date: finalData.date,
        timestamp: finalData.timestamp || "05:00:00",
        plant_off: finalData.plant_off || false, // Include plant_off flag
        // Position Levels (including F-6)
        cv1: finalData.positionLevels?.cv1 || 0,
        cv2: finalData.positionLevels?.cv2 || 0,
        cv3: finalData.positionLevels?.cv3 || 0,
        pf1: finalData.positionLevels?.pf1 || 0,
        pf2: finalData.positionLevels?.pf2 || 0,
        pf3: finalData.positionLevels?.pf3 || 0,
        f1: finalData.positionLevels?.f1 || 0,
        f2: finalData.positionLevels?.f2 || 0,
        f3: finalData.positionLevels?.f3 || 0,
        f4: finalData.positionLevels?.f4 || 0,
        f5: finalData.positionLevels?.f5 || 0,
        f6: finalData.positionLevels?.f6 || 0,
        wht: finalData.positionLevels?.wht || 0,
        molasses_storage_tank1: finalData.molassesTanks?.storageTask1 || 0,
        molasses_storage_tank2: finalData.molassesTanks?.storageTask2 || 0,
        molasses_day_tank: finalData.molassesTanks?.dayTank || 0,
        molasses_receiving_tank: finalData.molassesTanks?.receivingTank || 0,
        spent_wash_brix_from_plant:
          finalData.washAndBrix?.spentWashBrixFromPlant || 0,
        conc_sp_wash_brix: finalData.washAndBrix?.concSpWashBrix || 0,
        from_swst_to_evapn_feed:
          finalData.washAndBrix?.fromSwstToEvapnFeed || 0,
        feed_rate: finalData.washAndBrix?.feedRate || 0,
        raw_water_tank1: finalData.wtpAndTotalisers?.rawWaterTank || 0,
        raw_water_tank2: finalData.wtpAndTotalisers?.rawWaterTank || 0,
        dm_water_tank1: finalData.wtpAndTotalisers?.dmWaterTank || 0,
        dm_water_tank2: finalData.wtpAndTotalisers?.dmWaterTank || 0,
        filter_water: finalData.wtpAndTotalisers?.filterWater || 0,
        soft_water: finalData.wtpAndTotalisers?.softWater || 0,
        c_lye: finalData.wtpAndTotalisers?.cLye || 0,
        cartridge: finalData.wtpAndTotalisers?.cartridge || 0,
        evap_feed_totaliser: finalData.wtpAndTotalisers?.evapFeedTotaliser || 0,
        pctp_inlet_totaliser:
          finalData.wtpAndTotalisers?.pctpInletTotaliser || 0,
        wtp_raw_water_totaliser:
          finalData.wtpAndTotalisers?.wtpRawWaterTotaliser || 0,
        // New fermenter fields (before position levels)
        new_pf1: finalData.newFermenterFields?.pf1 || 0,
        new_pf2: finalData.newFermenterFields?.pf2 || 0,
        new_pf3: finalData.newFermenterFields?.pf3 || 0,
        new_f1: finalData.newFermenterFields?.f1 || 0,
        new_f2: finalData.newFermenterFields?.f2 || 0,
        new_f3: finalData.newFermenterFields?.f3 || 0,
        new_f4: finalData.newFermenterFields?.f4 || 0,
        new_f5: finalData.newFermenterFields?.f5 || 0,
        new_f6: finalData.newFermenterFields?.f6 || 0,
        // Original fermenter readings
        fermenter_f1: finalData.fermenterReadings?.f1 || 0,
        fermenter_f2: finalData.fermenterReadings?.f2 || 0,
        fermenter_f3: finalData.fermenterReadings?.f3 || 0,
        fermenter_f4: finalData.fermenterReadings?.f4 || 0,
        fermenter_f5: finalData.fermenterReadings?.f5 || 0,
        fermenter_f6: finalData.fermenterReadings?.f6 || 0,
        fermenter_pf1_and_2: finalData.fermenterReadings?.pf1And2 || 0,
        fermenter_pf3: finalData.fermenterReadings?.pf3 || 0,
        // Calculate total fermenter readings and store first 6 digits only
        total_fermenter_readings: (() => {
          if (!finalData.fermenterReadings || !previousData) return 0;
          const fields = ["f1", "f2", "f3", "f4", "f5", "f6", "pf1And2", "pf3"];
          const total = fields.reduce((sum, field) => {
            const todayValue =
              finalData.fermenterReadings?.[
                field as keyof typeof finalData.fermenterReadings
              ] || 0;
            const prevValue =
              previousData?.[
                `fermenter_${field === "pf1And2" ? "pf1_and_2" : field}`
              ] || 0;
            const result = Math.abs((todayValue - prevValue) * 1.4 * 2600);
            return sum + result;
          }, 0);
          // Store only first 6 digits
          const totalStr = Math.floor(total).toString();
          return parseInt(totalStr.slice(0, 6)) || 0;
        })(),
        rs_feed_tank_dip: finalData.washFeedTracking?.rsFeedTankDip || 0,
        wash_feed_as_per_plc: finalData.washFeedTracking?.washFeedAsPerPlc || 0,
        ferm_wash_near_phe: finalData.washFeedTracking?.fermWashNearPhe || 0,
        sp_wash_out_to_lagoon:
          finalData.washFeedTracking?.spWashOutToLagoonNearPhe || 0,
        f4_near_phe: finalData.washFeedTracking?.spWashOutToLagoonNearPhe || 0,
        csw_to_boiler: finalData.washFeedTracking?.cswToBoiler || 0,
        batch_total_in_dips:
          finalData.molassesBatchReadings?.batchTotalInDips || 0,
        totaliser_total_in_tons:
          finalData.molassesBatchReadings?.totaliserTotalInTons || 0,
        // Production Summary fields - use manual overrides if provided, otherwise calculate
        ena_ytd_prod:
          finalData.productionSummary?.ena?.ytdProd !== undefined
            ? finalData.productionSummary.ena.ytdProd
            : (previousData?.ena_ytd_prod || 0) +
              (finalData.productionDetails?.ena || 0),
        ena_stock:
          finalData.productionSummary?.ena?.stock !== undefined
            ? finalData.productionSummary.ena.stock
            : (previousData?.ena_stock || 0) +
              (finalData.productionDetails?.ena || 0) -
              (finalData.sales?.enaSales || 0),
        ena_month_prodn:
          finalData.productionSummary?.ena?.monthProdn !== undefined
            ? finalData.productionSummary.ena.monthProdn
            : calculateMonthProdn(
                previousData,
                "ena",
                finalData.productionDetails?.ena || 0,
                finalData.date,
              ),
        ena_sales:
          finalData.productionSummary?.ena?.sales !== undefined
            ? finalData.productionSummary.ena.sales
            : (previousData?.ena_sales || 0) + (finalData.sales?.enaSales || 0),

        c_eth_ytd_prod:
          finalData.productionSummary?.cEth?.ytdProd !== undefined
            ? finalData.productionSummary.cEth.ytdProd
            : (previousData?.c_eth_ytd_prod || 0) +
              (finalData.productionDetails?.ethType === "C-ETH"
                ? finalData.productionDetails?.ethValue || 0
                : 0),
        c_eth_stock:
          finalData.productionSummary?.cEth?.stock !== undefined
            ? finalData.productionSummary.cEth.stock
            : (previousData?.c_eth_stock || 0) +
              (finalData.productionDetails?.ethType === "C-ETH"
                ? finalData.productionDetails?.ethValue || 0
                : 0) -
              (finalData.sales?.cEthSales || 0),
        c_eth_month_prodn:
          finalData.productionSummary?.cEth?.monthProdn !== undefined
            ? finalData.productionSummary.cEth.monthProdn
            : calculateMonthProdn(
                previousData,
                "c_eth",
                finalData.productionDetails?.ethType === "C-ETH"
                  ? finalData.productionDetails?.ethValue || 0
                  : 0,
                finalData.date,
              ),
        c_eth_sales:
          finalData.productionSummary?.cEth?.sales !== undefined
            ? finalData.productionSummary.cEth.sales
            : (previousData?.c_eth_sales || 0) +
              (finalData.sales?.cEthSales || 0),

        is_ytd_prod:
          finalData.productionSummary?.is?.ytdProd !== undefined
            ? finalData.productionSummary.is.ytdProd
            : (previousData?.is_ytd_prod || 0) +
              (finalData.productionDetails?.is || 0),
        is_stock:
          finalData.productionSummary?.is?.stock !== undefined
            ? finalData.productionSummary.is.stock
            : (previousData?.is_stock || 0) +
              (finalData.productionDetails?.is || 0) -
              (finalData.sales?.isSales || 0),
        is_month_prodn:
          finalData.productionSummary?.is?.monthProdn !== undefined
            ? finalData.productionSummary.is.monthProdn
            : calculateMonthProdn(
                previousData,
                "is",
                finalData.productionDetails?.is || 0,
                finalData.date,
              ),
        is_sales:
          finalData.productionSummary?.is?.sales !== undefined
            ? finalData.productionSummary.is.sales
            : (previousData?.is_sales || 0) + (finalData.sales?.isSales || 0),

        s_eth_ytd_prod:
          finalData.productionSummary?.sEth?.ytdProd !== undefined
            ? finalData.productionSummary.sEth.ytdProd
            : (previousData?.s_eth_ytd_prod || 0) +
              (finalData.productionDetails?.ethType === "S-ETH"
                ? finalData.productionDetails?.ethValue || 0
                : 0),
        s_eth_stock:
          finalData.productionSummary?.sEth?.stock !== undefined
            ? finalData.productionSummary.sEth.stock
            : (previousData?.s_eth_stock || 0) +
              (finalData.productionDetails?.ethType === "S-ETH"
                ? finalData.productionDetails?.ethValue || 0
                : 0) -
              (finalData.sales?.sEthSales || 0),
        s_eth_month_prodn:
          finalData.productionSummary?.sEth?.monthProdn !== undefined
            ? finalData.productionSummary.sEth.monthProdn
            : calculateMonthProdn(
                previousData,
                "s_eth",
                finalData.productionDetails?.ethType === "S-ETH"
                  ? finalData.productionDetails?.ethValue || 0
                  : 0,
                finalData.date,
              ),
        s_eth_sales:
          finalData.productionSummary?.sEth?.sales !== undefined
            ? finalData.productionSummary.sEth.sales
            : (previousData?.s_eth_sales || 0) +
              (finalData.sales?.sEthSales || 0),

        b_eth_ytd_prod:
          finalData.productionSummary?.bEth?.ytdProd !== undefined
            ? finalData.productionSummary.bEth.ytdProd
            : (previousData?.b_eth_ytd_prod || 0) +
              (finalData.productionDetails?.ethType === "B-ETH"
                ? finalData.productionDetails?.ethValue || 0
                : 0),
        b_eth_stock:
          finalData.productionSummary?.bEth?.stock !== undefined
            ? finalData.productionSummary.bEth.stock
            : (previousData?.b_eth_stock || 0) +
              (finalData.productionDetails?.ethType === "B-ETH"
                ? finalData.productionDetails?.ethValue || 0
                : 0) -
              (finalData.sales?.bEthSales || 0),
        b_eth_month_prodn:
          finalData.productionSummary?.bEth?.monthProdn !== undefined
            ? finalData.productionSummary.bEth.monthProdn
            : calculateMonthProdn(
                previousData,
                "b_eth",
                finalData.productionDetails?.ethType === "B-ETH"
                  ? finalData.productionDetails?.ethValue || 0
                  : 0,
                finalData.date,
              ),
        b_eth_sales:
          finalData.productionSummary?.bEth?.sales !== undefined
            ? finalData.productionSummary.bEth.sales
            : (previousData?.b_eth_sales || 0) +
              (finalData.sales?.bEthSales || 0),

        // Store calculation results
        ...calculations,
        lagoon_level_at_5am: finalData.lagoonAndSlop?.lagoonLevelAt5am || 0,
        slop_reading: finalData.lagoonAndSlop?.slopReading || 0,
        return_reading: finalData.lagoonAndSlop?.returnReading || 0,
        production_ena: finalData.productionDetails?.ena || 0,
        production_is: finalData.productionDetails?.is || 0,
        production_eth_type: finalData.productionDetails?.ethType || "C-ETH",
        production_eth: finalData.productionDetails?.ethValue || 0,
        production_bh_mol: finalData.productionDetails?.bhMol || 0,
        production_ch_mol: finalData.productionDetails?.chMol || 0,
        production_sy_mol: finalData.productionDetails?.syMol || 0,
        production_alcohol: finalData.productionDetails?.alcohol || 0,
        production_wash_dist: finalData.productionDetails?.washDist || 0,
        production_yield: finalData.productionDetails?.["yield"] || 0,
        production_fe: finalData.productionDetails?.fe || 0,
        production_de: finalData.productionDetails?.de || 0,
        production_trs_percent: finalData.productionDetails?.trsPercent || 0,
        production_fs_percent: finalData.productionDetails?.fsPercent || 0,
        sugar_factory_on_date: finalData.sugarFactory?.onDate || 0,
        sugar_factory_to_date: finalData.sugarFactory?.toDate || 0,
        sugar_factory_balance: finalData.sugarFactory?.balance || 0,
        sugar_factory_base_value: finalData.sugarFactory?.baseValue || 9000,
        // Individual sales fields
        sales_ena: finalData.sales?.enaSales || 0,
        sales_c_eth: finalData.sales?.cEthSales || 0,
        sales_is: finalData.sales?.isSales || 0,
        sales_s_eth: finalData.sales?.sEthSales || 0,
        sales_b_eth: finalData.sales?.bEthSales || 0,
        // Legacy sales fields (kept for compatibility)
        sales_daily_figures: "",
        sales_product_type: "ENA",
        sales_product_value: finalData.sales?.enaSales || 0,
        coal_ob: finalData.coalDetails?.ob || 0,
        coal_rec: finalData.coalDetails?.rec || 0,
        coal_cons: finalData.coalDetails?.cons || 0,
        coal_cb: finalData.coalDetails?.cb || 0,
        bagasse_ob: finalData.bagasseDetails?.ob || 0,
        bagasse_rec: finalData.bagasseDetails?.rec || 0,
        bagasse_cons: finalData.bagasseDetails?.cons || 0,
        bagasse_cb: finalData.bagasseDetails?.cb || 0,
        boiler_steam_gen: finalData.boilerDetails?.steamGen || 0,
        boiler_slop_cons: finalData.boilerDetails?.sllopCons || 0,
        boiler_feed_water_cons: finalData.boilerDetails?.feedWaterCons || 0,
        power_gen: finalData.powerDetails?.powerGen || 0,
        power_from_dist_to_sugar: finalData.powerDetails?.fromDistToSugar || 0,
        power_from_sugar_to_dist: finalData.powerDetails?.fromSugarToDist || 0,
        power_from_keb: finalData.powerDetails?.fromKeb || 0,
        power_in_house_cons: finalData.powerDetails?.inHouseCons || 0,
        bhy_ob: finalData.bhyDetails?.ob || 0,
        bhy_rec: finalData.bhyDetails?.rec || 0,
        bhy_cons: finalData.bhyDetails?.cons || 0,
        bhy_cb: finalData.bhyDetails?.cb || 0,
        // Add all calculated values
        ...calculations,
      };

      // Use the complete entry data including plant_off flag
      const entryData = entryDataComplete;

      const { data: result, error } = await supabase
        .from("production_entries")
        .upsert(entryData, {
          onConflict: "user_id,date",
          ignoreDuplicates: false,
        })
        .select()
        .single();

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["production-entries"] });
      toast.success("Production data saved successfully!");
    },
    onError: (error) => {
      console.error("Save error details:", error);

      // Check for common issues and provide helpful messages
      if (error.message?.includes('network') || error.message?.includes('fetch')) {
        toast.error("Network connection issue. Please check your internet connection and try again.");
      } else if (error.message?.includes('cache') || error.message?.includes('schema')) {
        toast.error("Database cache issue detected. Refreshing page may help. Error: " + error.message);
        // Clear any cached data
        queryClient.invalidateQueries();
      } else if (error.message?.includes('duplicate') || error.message?.includes('conflict')) {
        toast.error("Data conflict detected. Please refresh the page and try again.");
        queryClient.invalidateQueries({ queryKey: ["production-entries"] });
      } else {
        toast.error(`Failed to save data: ${error.message}`);
      }
    },
  });

  const refreshData = (showToast = true) => {
    queryClient.invalidateQueries({ queryKey: ["production-entries"] });
    if (showToast) {
      toast.info("Refreshing production data...");
    }
  };

  const deleteEntry = useMutation({
    mutationFn: async (entryId: string) => {
      if (!user) throw new Error("User not authenticated");

      const { error } = await supabase
        .from("production_entries")
        .delete()
        .eq("id", entryId)
        .eq("user_id", user.id); // Ensure user can only delete their own entries

      if (error) throw error;
      return true;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["production-entries"] });
      toast.success("Entry deleted successfully!");
    },
    onError: (error) => {
      console.error("Delete error:", error);
      toast.error(`Failed to delete entry: ${error.message}`);
    },
  });

  return {
    entries,
    isLoading,
    saveEntry: saveEntry.mutateAsync,
    isSaving: saveEntry.isPending,
    deleteEntry: deleteEntry.mutateAsync,
    isDeleting: deleteEntry.isPending,
    getPreviousDayData,
    autoFillOpeningBalances,
    refreshData,
  };
};
