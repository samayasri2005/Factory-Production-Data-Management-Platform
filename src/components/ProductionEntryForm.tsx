import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Save,
  Calculator,
  Sparkles,
  Factory,
  Gauge,
  Calendar,
  AlertTriangle,
  Copy,
} from "lucide-react";
import { ProductionSummaryTable } from "@/components/ProductionSummaryTable";
import { UnifiedPDFExport } from "@/components/UnifiedPDFExport";
import { FormLayoutPDFGenerator } from "@/components/FormLayoutPDFGenerator";
import { PositionLevelsSection } from "@/components/production/PositionLevelsSection";
import { NewFermenterFieldsSection } from "@/components/production/NewFermenterFieldsSection";
import { FermenterReadingsSection } from "@/components/production/FermenterReadingsSection";

import { WashFeedTrackingSection } from "@/components/production/WashFeedTrackingSection";
import { MolassesBatchReadingsSection } from "@/components/production/MolassesBatchReadingsSection";
import { EntryDetailsSection } from "@/components/forms/EntryDetailsSection";
import { ProductionDetailsSection } from "@/components/forms/ProductionDetailsSection";
import { SalesSection } from "@/components/forms/SalesSection";
import { MaterialBalanceSection } from "@/components/forms/MaterialBalanceSection";
import { useProductionFormState } from "@/hooks/useProductionFormState";
import { useProductionCalculations } from "@/hooks/useProductionCalculations";
import { useProductionData } from "@/hooks/useProductionData";
import { toast } from "sonner";

type FormData = {
  date: string;
  timestamp: string;
  id?: string;
  newFermenterFields?: Record<string, string>;
  positionLevels?: Record<string, number>;
  molassesTanks?: Record<string, number>;
  fermenterReadings?: Record<string, any>;
  washFeedTracking?: Record<string, any>;
  molassesBatchReadings?: Record<string, any>;
  productionDetails?: Record<string, any>;
  sales?: Record<string, any>;
  materialBalance?: Record<string, any>;
  // Add more if needed
};

type NestedFormDataKeys = { [K in keyof FormData]: FormData[K] extends object ? K : never }[keyof FormData];

export const ProductionEntryForm = () => {
  const { formData, setFormData, previousDayData, saveEntry, isSaving } =
    useProductionFormState();
  const { entries, refreshData } = useProductionData();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [existingEntry, setExistingEntry] = useState<any>(null);
  const [showCopyConfirmDialog, setShowCopyConfirmDialog] = useState(false);

  const {
    calculateSlopDifference,
    calculateReturnDifference,
    calculateLagoonSlopResult,
    calculateSugarFactoryToDate,
    calculateSugarFactoryBalance,
    calculateInHouseConsumption,
    calculateFermenterTotal,
  } = useProductionCalculations({
    formData,
    setFormData,
    previousDayData,
  });

  // Automatically refresh data when component mounts to prevent stale data
  useEffect(() => {
    refreshData(false); // Silent refresh without toast
  }, [refreshData]); // Includes refreshData in dependencies for ESLint compliance

  const handleFormDataUpdate = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Corrected signature: takes section and whole sectionValue object
  const handleMaterialBalanceUpdate = (section: string, sectionValue: any) => {
    setFormData((prev) => ({
      ...prev,
      [section]: sectionValue,
    }));
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (
      e.target.value === "0" ||
      e.target.value === "0.00" ||
      e.target.value === "0.000"
    ) {
      e.target.select();
    }
  };

  const updateNestedField = (section: NestedFormDataKeys, field: string, value: any) => {
    setFormData((prev: FormData) => {
      return {
        ...prev,
        [section]: Object.assign({}, prev[section] ?? {}, { [field]: value }),
      };
    });
  };

  const handleSubmit = async () => {
    if (!formData.date) {
      toast.error("Date is required");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(formData.date)) {
      toast.error("Invalid date format. Please use YYYY-MM-DD");
      return;
    }

    // Check if entry already exists for this date
    const existingEntry = entries.find((entry) => entry.date === formData.date);

    if (existingEntry && !formData.id) {
      // Show confirmation dialog for overriding existing data
      setExistingEntry(existingEntry);
      setShowConfirmDialog(true);
      return;
    }

    // Proceed with save
    await performSave();
  };

  const performSave = async () => {
    try {
      await saveEntry(formData);
      // Reset form after successful save
      const today = new Date().toISOString().split("T")[0];
      setFormData({
        date: today,
        timestamp: "05:00:00",
      });
      setShowConfirmDialog(false);
      setExistingEntry(null);
    } catch (error) {
      toast.error("Failed to save production data");
    }
  };

  const handleConfirmOverride = () => {
    performSave();
  };

  const handleCancelOverride = () => {
    setShowConfirmDialog(false);
    setExistingEntry(null);
  };

  const handleCopyPreviousDay = () => {
    if (!previousDayData) {
      toast.error("No previous day data found to copy");
      return;
    }

    // Show confirmation dialog
    setShowCopyConfirmDialog(true);
  };

  const performCopyPreviousDay = async () => {
    if (!formData.date) {
      toast.error("Please select a date first");
      return;
    }

    // Copy all relevant data from previous day while maintaining calculation flow
    const copiedData = {
      // Entry details
      date: formData.date,
      timestamp: formData.timestamp || "05:00:00",
      plant_off: true, // Mark this entry as a plant off day

      // Position Levels - copy from previous day
      positionLevels: {
        cv1: previousDayData.cv1 || 0,
        cv2: previousDayData.cv2 || 0,
        cv3: previousDayData.cv3 || 0,
        pf1: previousDayData.pf1 || 0,
        pf2: previousDayData.pf2 || 0,
        pf3: previousDayData.pf3 || 0,
        f1: previousDayData.f1 || 0,
        f2: previousDayData.f2 || 0,
        f3: previousDayData.f3 || 0,
        f4: previousDayData.f4 || 0,
        f5: previousDayData.f5 || 0,
        f6: previousDayData.f6 || 0,
        wht: previousDayData.wht || 0,
      },

      // Molasses Tanks - copy from previous day
      molassesTanks: {
        storageTask1: previousDayData.molasses_storage_tank1 || 0,
        storageTask2: previousDayData.molasses_storage_tank2 || 0,
        dayTank: previousDayData.molasses_day_tank || 0,
        receivingTank: previousDayData.molasses_receiving_tank || 0,
      },

      // Wash and Brix - copy from previous day
      washAndBrix: {
        spentWashBrixFromPlant: previousDayData.spent_wash_brix_from_plant || 0,
        concSpWashBrix: previousDayData.conc_sp_wash_brix || 0,
        fromSwstToEvapnFeed: previousDayData.from_swst_to_evapn_feed || 0,
        feedRate: previousDayData.feed_rate || 0,
      },

      // WTP Details - copy from previous day
      wtpAndTotalisers: {
        rawWaterTank: previousDayData.raw_water_tank1 || 0,
        dmWaterTank: previousDayData.dm_water_tank1 || 0,
        filterWater: previousDayData.filter_water || 0,
        softWater: previousDayData.soft_water || 0,
        cLye: previousDayData.c_lye || 0,
        cartridge: previousDayData.cartridge || 0,
        evapFeedTotaliser: previousDayData.evap_feed_totaliser || 0,
        pctpInletTotaliser: previousDayData.pctp_inlet_totaliser || 0,
        wtpRawWaterTotaliser: previousDayData.wtp_raw_water_totaliser || 0,
      },

      // New Fermenter Fields - copy from previous day
      newFermenterFields: {
        pf1: previousDayData.new_pf1?.toString() || "0",
        pf2: previousDayData.new_pf2?.toString() || "0",
        pf3: previousDayData.new_pf3?.toString() || "0",
        f1: previousDayData.new_f1?.toString() || "0",
        f2: previousDayData.new_f2?.toString() || "0",
        f3: previousDayData.new_f3?.toString() || "0",
        f4: previousDayData.new_f4?.toString() || "0",
        f5: previousDayData.new_f5?.toString() || "0",
        f6: previousDayData.new_f6?.toString() || "0",
      },

      // Fermenter Readings - copy from previous day
      fermenterReadings: {
        f1: previousDayData.fermenter_f1 || 0,
        f2: previousDayData.fermenter_f2 || 0,
        f3: previousDayData.fermenter_f3 || 0,
        f4: previousDayData.fermenter_f4 || 0,
        f5: previousDayData.fermenter_f5 || 0,
        f6: previousDayData.fermenter_f6 || 0,
        pf1And2: previousDayData.fermenter_pf1_and_2 || 0,
        pf3: previousDayData.fermenter_pf3 || 0,
      },

      // Wash Feed Tracking - copy from previous day
      washFeedTracking: {
        rsFeedTankDip: previousDayData.rs_feed_tank_dip || 0,
        washFeedAsPerPlc: previousDayData.wash_feed_as_per_plc || 0,
        fermWashNearPhe: previousDayData.ferm_wash_near_phe || 0,
        spWashOutToLagoonNearPhe: previousDayData.sp_wash_out_to_lagoon || 0,
        cswToBoiler: previousDayData.csw_to_boiler || 0,
      },

      // Molasses Batch Readings - copy from previous day
      molassesBatchReadings: {
        batchTotalInDips: previousDayData.batch_total_in_dips || 0,
        totaliserTotalInTons: previousDayData.totaliser_total_in_tons || 0,
      },

      // Lagoon & Slop - copy from previous day
      lagoonAndSlop: {
        lagoonLevelAt5am: previousDayData.lagoon_level_at_5am || 0,
        slopReading: previousDayData.slop_reading || 0,
        returnReading: previousDayData.return_reading || 0,
      },

      // Production Details - copy from previous day to maintain flow
      productionDetails: {
        ena: previousDayData.production_ena || 0,
        is: previousDayData.production_is || 0,
        ethType: (previousDayData.production_eth_type as "C-ETH" | "S-ETH" | "B-ETH") || "C-ETH",
        ethValue: previousDayData.production_eth || 0,
        bhMol: previousDayData.production_bh_mol || 0,
        chMol: previousDayData.production_ch_mol || 0,
        syMol: previousDayData.production_sy_mol || 0,
        alcohol: previousDayData.production_alcohol || 0,
        washDist: previousDayData.production_wash_dist || 0,
        yield: previousDayData.production_yield || 0,
        fe: previousDayData.production_fe || 0,
        de: previousDayData.production_de || 0,
        trsPercent: previousDayData.production_trs_percent || 0,
        fsPercent: previousDayData.production_fs_percent || 0,
      },

      // Sales - copy from previous day to maintain flow
      sales: {
        enaSales: previousDayData.sales_ena || 0,
        cEthSales: previousDayData.sales_c_eth || 0,
        isSales: previousDayData.sales_is || 0,
        sEthSales: previousDayData.sales_s_eth || 0,
        bEthSales: previousDayData.sales_b_eth || 0,
      },

      // Production Summary - copy all values to maintain calculation flow
      productionSummary: {
        ena: {
          ytdProd: previousDayData.ena_ytd_prod || 0,
          stock: previousDayData.ena_stock || 0,
          monthProdn: previousDayData.ena_month_prodn || 0,
          sales: previousDayData.ena_sales || 0,
        },
        cEth: {
          ytdProd: previousDayData.c_eth_ytd_prod || 0,
          stock: previousDayData.c_eth_stock || 0,
          monthProdn: previousDayData.c_eth_month_prodn || 0,
          sales: previousDayData.c_eth_sales || 0,
        },
        is: {
          ytdProd: previousDayData.is_ytd_prod || 0,
          stock: previousDayData.is_stock || 0,
          monthProdn: previousDayData.is_month_prodn || 0,
          sales: previousDayData.is_sales || 0,
        },
        sEth: {
          ytdProd: previousDayData.s_eth_ytd_prod || 0,
          stock: previousDayData.s_eth_stock || 0,
          monthProdn: previousDayData.s_eth_month_prodn || 0,
          sales: previousDayData.s_eth_sales || 0,
        },
        bEth: {
          ytdProd: previousDayData.b_eth_ytd_prod || 0,
          stock: previousDayData.b_eth_stock || 0,
          monthProdn: previousDayData.b_eth_month_prodn || 0,
          sales: previousDayData.b_eth_sales || 0,
        },
      },

      // Sugar Factory - copy previous day's values
      sugarFactory: {
        onDate: previousDayData.sugar_factory_on_date || 0,
        toDate: previousDayData.sugar_factory_to_date || 0,
        balance: previousDayData.sugar_factory_balance || 0,
        baseValue: previousDayData.sugar_factory_base_value || 9000,
      },

      // Material Balance - copy from previous day
      coalDetails: {
        ob: previousDayData.coal_cb || 0, // Previous day's closing becomes today's opening
        rec: 0, // No receipt since plant is off
        cons: 0, // No consumption since plant is off
        cb: previousDayData.coal_cb || 0, // Same as opening since no activity
      },

      bagasseDetails: {
        ob: previousDayData.bagasse_cb || 0,
        rec: 0,
        cons: 0,
        cb: previousDayData.bagasse_cb || 0,
      },

      bhyDetails: {
        ob: previousDayData.bhy_cb || 0,
        rec: 0,
        cons: 0,
        cb: previousDayData.bhy_cb || 0,
      },

      // Boiler Details - copy from previous day
      boilerDetails: {
        steamGen: previousDayData.boiler_steam_gen || 0,
        sllopCons: previousDayData.boiler_slop_cons || 0,
        feedWaterCons: previousDayData.boiler_feed_water_cons || 0,
      },

      // Power Details - copy from previous day
      powerDetails: {
        powerGen: previousDayData.power_gen || 0,
        fromDistToSugar: previousDayData.power_from_dist_to_sugar || 0,
        fromSugarToDist: previousDayData.power_from_sugar_to_dist || 0,
        fromKeb: previousDayData.power_from_keb || 0,
        inHouseCons: previousDayData.power_in_house_cons || 0,
      },
    };

    try {
      // Set the form data first
      setFormData(copiedData);
      setShowCopyConfirmDialog(false);

      console.log("🔄 Copying data for date:", copiedData.date);
      console.log("📋 Copied data structure:", copiedData);

      // Automatically save the copied data to database
      await saveEntry(copiedData);

      // Refresh the data to ensure view page shows the new entry
      refreshData(false); // Silent refresh without toast

      console.log("✅ Data successfully saved to database for date:", copiedData.date);
      toast.success(`Previous day data copied and saved successfully! Data has been copied to ${copiedData.date} and marked as Plant Off Day.`);
    } catch (error) {
      console.error("❌ Error saving copied data:", error);
      toast.error("Data copied to form but failed to save to database. Please click Save to try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50">
      {/* Mobile-Optimized Header */}
      <div className="bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 text-white shadow-xl border-b border-slate-300">
        <div className="container mx-auto px-2 md:px-6 py-3 md:py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 md:space-x-6">
              <div className="p-2 md:p-3 bg-white/10 rounded-lg md:rounded-xl backdrop-blur-sm border border-white/20">
                <Factory className="h-6 w-6 md:h-10 md:w-10" />
              </div>
              <div>
                <h1 className="text-lg md:text-3xl font-bold mb-1 md:mb-2 text-white">
                  Production Data Entry
                </h1>
                <p className="text-xs md:text-lg text-slate-200 hidden sm:block">
                  Professional production monitoring and data management
                </p>
              </div>
            </div>
            <div className="hidden lg:flex items-center space-x-6">
              <div className="text-center group">
                <div className="p-2 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                  <Sparkles className="h-6 w-6 mx-auto mb-1" />
                </div>
                <span className="text-xs text-slate-300">Smart Forms</span>
              </div>
              <div className="text-center group">
                <div className="p-2 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                  <Calculator className="h-6 w-6 mx-auto mb-1" />
                </div>
                <span className="text-xs text-slate-300">Auto Calculate</span>
              </div>
              <div className="text-center group">
                <div className="p-2 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                  <Gauge className="h-6 w-6 mx-auto mb-1" />
                </div>
                <span className="text-xs text-slate-300">Real-time Data</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-2 md:px-6 py-3 md:py-8">
        <div className="space-y-3 md:space-y-8">
          {/* Plant Off Alert */}
          {formData.plant_off && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
                <h3 className="font-semibold text-orange-800">Plant Off Day</h3>
              </div>
              <div className="text-orange-700 text-sm">
                <p>This entry contains copied data from the previous day to maintain calculation continuity during plant shutdown.</p>
                <ul className="mt-2 ml-4 list-disc space-y-1">
                  <li>Position levels, tank readings, and system values are maintained</li>
                  <li>Production and sales are set to zero</li>
                  <li>Material balance shows no activity (receipts/consumption = 0)</li>
                  <li>This preserves the calculation chain for subsequent days</li>
                </ul>
              </div>
            </div>
          )}
          {/* Entry Details Card */}
          <Card className="shadow-lg border border-slate-200 bg-white">
            <CardHeader className="bg-gradient-to-r from-slate-600 to-slate-500 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2 md:gap-3 text-sm md:text-lg">
                <div className="p-1 md:p-2 bg-white/15 rounded-lg">
                  <Calendar className="h-4 w-4 md:h-5 md:w-5" />
                </div>
                Entry Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 md:p-6">
              <EntryDetailsSection
                formData={formData}
                onUpdate={handleFormDataUpdate}
              />
            </CardContent>
          </Card>

          {/* Primary Production Data */}
          <Card className="shadow-lg border border-slate-200 bg-white">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2 md:gap-3 text-sm md:text-lg">
                <div className="p-1 md:p-2 bg-white/15 rounded-lg">
                  <Factory className="h-4 w-4 md:h-5 md:w-5" />
                </div>
                Primary Production Data
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 md:p-6 space-y-4 md:space-y-8">
              {/* New Fermenter Fields (PF1-PF3, F-1 to F-6) */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-3 md:p-6 rounded-lg md:rounded-xl border border-purple-200 shadow-sm">
                <NewFermenterFieldsSection
                  data={{
                    pf1: formData.newFermenterFields?.pf1 || "",
                    pf2: formData.newFermenterFields?.pf2 || "",
                    pf3: formData.newFermenterFields?.pf3 || "",
                    f1: formData.newFermenterFields?.f1 || "",
                    f2: formData.newFermenterFields?.f2 || "",
                    f3: formData.newFermenterFields?.f3 || "",
                    f4: formData.newFermenterFields?.f4 || "",
                    f5: formData.newFermenterFields?.f5 || "",
                    f6: formData.newFermenterFields?.f6 || "",
                  }}
                  onUpdate={(field, value) =>
                    setFormData((prev) => ({
                      ...prev,
                      newFermenterFields: Object.assign({}, prev.newFermenterFields || {
                          pf1: "",
                          pf2: "",
                          pf3: "",
                          f1: "",
                          f2: "",
                          f3: "",
                          f4: "",
                          f5: "",
                          f6: "",
                        }, { [field]: value }),
                    }))
                  }
                />
              </div>

              {/* Position Levels with Advanced Calculations */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200 shadow-sm">
                <PositionLevelsSection
                  data={{
                    f1: formData.positionLevels?.f1 || 0,
                    f2: formData.positionLevels?.f2 || 0,
                    f3: formData.positionLevels?.f3 || 0,
                    f4: formData.positionLevels?.f4 || 0,
                    f5: formData.positionLevels?.f5 || 0,
                    f6: formData.positionLevels?.f6 || 0,
                    wht: formData.positionLevels?.wht || 0,
                  }}
                  onUpdate={(field, value) =>
                    setFormData((prev) => ({
                      ...prev,
                      positionLevels: Object.assign({}, prev.positionLevels || {
                          cv1: 0,
                          cv2: 0,
                          cv3: 0,
                          pf1: 0,
                          pf2: 0,
                          pf3: 0,
                          f1: 0,
                          f2: 0,
                          f3: 0,
                          f4: 0,
                          f5: 0,
                          f6: 0,
                          wht: 0,
                        }, { [field]: value }),
                    }))
                  }
                  previousData={
                    previousDayData
                      ? {
                          f1: previousDayData.f1 || 0,
                          f2: previousDayData.f2 || 0,
                          f3: previousDayData.f3 || 0,
                          f4: previousDayData.f4 || 0,
                          f5: previousDayData.f5 || 0,
                          f6: previousDayData.f6 || 0,
                          wht: previousDayData.wht || 0,
                        }
                      : undefined
                  }
                />
              </div>

              {/* Molasses Tanks */}
              <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-6 rounded-xl border border-amber-200 shadow-sm">
                <h3 className="text-xl font-bold mb-6 text-amber-800 flex items-center gap-2">
                  <div className="p-2 bg-amber-200 rounded-lg">
                    <Factory className="h-5 w-5" />
                  </div>
                  Molasses Tanks
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="storageTask1"
                      className="text-sm font-medium text-amber-700"
                    >
                      Storage Tank 1
                    </Label>
                    <Input
                      id="storageTask1"
                      type="number"
                      step="0.01"
                      className="h-12 border-amber-300 focus:border-amber-500 focus:ring-amber-500"
                      value={formData.molassesTanks?.storageTask1 || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          molassesTanks: Object.assign({}, prev.molassesTanks || {
                              storageTask1: 0,
                              storageTask2: 0,
                              dayTank: 0,
                              receivingTank: 0,
                            }, { storageTask1: parseFloat(e.target.value) || 0 }),
                        }))
                      }
                    />
                    <div className="p-2 bg-amber-50 border rounded mt-2">
                      <Label className="text-xs text-gray-600">
                        Storage Tank 1 Calculation Result
                      </Label>
                      <div className="font-medium text-sm">
                        {(
                          (formData.molassesTanks?.storageTask1 || 0) *
                          3.142 *
                          1.4
                        ).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formData.molassesTanks?.storageTask1 || 0} × 3.142 ×
                        1.40 ={" "}
                        {(
                          (formData.molassesTanks?.storageTask1 || 0) *
                          3.142 *
                          1.4
                        ).toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="storageTask2"
                      className="text-sm font-medium text-amber-700"
                    >
                      Storage Tank 2
                    </Label>
                    <Input
                      id="storageTask2"
                      type="number"
                      step="0.01"
                      className="h-12 border-amber-300 focus:border-amber-500 focus:ring-amber-500"
                      value={formData.molassesTanks?.storageTask2 || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          molassesTanks: Object.assign({}, prev.molassesTanks || {
                              storageTask1: 0,
                              storageTask2: 0,
                              dayTank: 0,
                              receivingTank: 0,
                            }, { storageTask2: parseFloat(e.target.value) || 0 }),
                        }))
                      }
                    />
                    <div className="p-2 bg-amber-50 border rounded mt-2">
                      <Label className="text-xs text-gray-600">
                        Storage Tank 2 Calculation Result
                      </Label>
                      <div className="font-medium text-sm">
                        {(
                          (formData.molassesTanks?.storageTask2 || 0) *
                          3.142 *
                          1.4
                        ).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formData.molassesTanks?.storageTask2 || 0} × 3.142 ×
                        1.40 ={" "}
                        {(
                          (formData.molassesTanks?.storageTask2 || 0) *
                          3.142 *
                          1.4
                        ).toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="dayTank"
                      className="text-sm font-medium text-amber-700"
                    >
                      Day Tank
                    </Label>
                    <Input
                      id="dayTank"
                      type="number"
                      step="0.01"
                      className="h-12 border-amber-300 focus:border-amber-500 focus:ring-amber-500"
                      value={formData.molassesTanks?.dayTank || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          molassesTanks: Object.assign({}, prev.molassesTanks || {
                              storageTask1: 0,
                              storageTask2: 0,
                              dayTank: 0,
                              receivingTank: 0,
                            }, { dayTank: parseFloat(e.target.value) || 0 }),
                        }))
                      }
                    />
                    <div className="p-2 bg-amber-50 border rounded mt-2">
                      <Label className="text-xs text-gray-600">
                        Day Tank Calculation Result
                      </Label>
                      <div className="font-medium text-sm">
                        {(
                          (formData.molassesTanks?.dayTank || 0) * 0.42
                        ).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formData.molassesTanks?.dayTank || 0} × 0.42 ={" "}
                        {(
                          (formData.molassesTanks?.dayTank || 0) * 0.42
                        ).toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="receivingTank"
                      className="text-sm font-medium text-amber-700"
                    >
                      Receiving Tank
                    </Label>
                    <Input
                      id="receivingTank"
                      type="number"
                      step="0.01"
                      className="h-12 border-amber-300 focus:border-amber-500 focus:ring-amber-500"
                      value={formData.molassesTanks?.receivingTank || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          molassesTanks: Object.assign({}, prev.molassesTanks || {
                              storageTask1: 0,
                              storageTask2: 0,
                              dayTank: 0,
                              receivingTank: 0,
                            }, { receivingTank: parseFloat(e.target.value) || 0 })
                        }))
                      }
                    />
                  </div>
                </div>

                {/* Summary Section - always visible */}
                <div className="mt-6 space-y-4">
                  {/* Storage Tanks Sum */}
                  <div className="p-4 bg-amber-100 rounded-lg border border-amber-300">
                    <h4 className="font-semibold text-amber-800 mb-3">
                      Storage Tanks Total (Tank 1 + Tank 2)
                    </h4>
                    <div className="p-2 bg-amber-50 border rounded">
                      <Label className="text-xs text-gray-600">
                        Storage Tanks Combined Result
                      </Label>
                      <div className="font-medium text-lg text-amber-800">
                        {(
                          (formData.molassesTanks?.storageTask1 || 0) *
                            3.142 *
                            1.4 +
                          (formData.molassesTanks?.storageTask2 || 0) *
                            3.142 *
                            1.4
                        ).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                      <div className="text-xs text-gray-500">
                        Tank 1:{" "}
                        {(
                          (formData.molassesTanks?.storageTask1 || 0) *
                          3.142 *
                          1.4
                        ).toFixed(2)}{" "}
                        + Tank 2:{" "}
                        {(
                          (formData.molassesTanks?.storageTask2 || 0) *
                          3.142 *
                          1.4
                        ).toFixed(2)}{" "}
                        =
                        {(
                          (formData.molassesTanks?.storageTask1 || 0) *
                            3.142 *
                            1.4 +
                          (formData.molassesTanks?.storageTask2 || 0) *
                            3.142 *
                            1.4
                        ).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Wash and Brix Values */}
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 rounded-xl border border-emerald-200 shadow-sm">
                <h3 className="text-xl font-bold mb-6 text-green-800 flex items-center gap-2">
                  <div className="p-2 bg-green-200 rounded-lg">
                    <Gauge className="h-5 w-5" />
                  </div>
                  Wash and Brix Values
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="spentWashBrixFromPlant"
                      className="text-sm font-medium text-green-700"
                    >
                      Spent Wash Brix From Plant
                    </Label>
                    <Input
                      id="spentWashBrixFromPlant"
                      type="number"
                      step="0.01"
                      className="h-12 border-green-300 focus:border-green-500 focus:ring-green-500"
                      value={formData.washAndBrix?.spentWashBrixFromPlant || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          washAndBrix: {
                            ...(prev.washAndBrix || {
                              spentWashBrixFromPlant: 0,
                              concSpWashBrix: 0,
                              fromSwstToEvapnFeed: 0,
                              feedRate: 0,
                            }),
                            spentWashBrixFromPlant:
                              parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="concSpWashBrix"
                      className="text-sm font-medium text-green-700"
                    >
                      Conc Sp Wash Brix
                    </Label>
                    <Input
                      id="concSpWashBrix"
                      type="number"
                      step="0.01"
                      className="h-12 border-green-300 focus:border-green-500 focus:ring-green-500"
                      value={formData.washAndBrix?.concSpWashBrix || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          washAndBrix: {
                            ...(prev.washAndBrix || {
                              spentWashBrixFromPlant: 0,
                              concSpWashBrix: 0,
                              fromSwstToEvapnFeed: 0,
                              feedRate: 0,
                            }),
                            concSpWashBrix: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="fromSwstToEvapnFeed"
                      className="text-sm font-medium text-green-700"
                    >
                      From SWST to Evapn Feed
                    </Label>
                    <Input
                      id="fromSwstToEvapnFeed"
                      type="number"
                      step="0.01"
                      className="h-12 border-green-300 focus:border-green-500 focus:ring-green-500"
                      value={formData.washAndBrix?.fromSwstToEvapnFeed || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          washAndBrix: {
                            ...(prev.washAndBrix || {
                              spentWashBrixFromPlant: 0,
                              concSpWashBrix: 0,
                              fromSwstToEvapnFeed: 0,
                              feedRate: 0,
                            }),
                            fromSwstToEvapnFeed:
                              parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="feedRate"
                      className="text-sm font-medium text-green-700"
                    >
                      Feed Rate
                    </Label>
                    <Input
                      id="feedRate"
                      type="number"
                      step="0.01"
                      className="h-12 border-green-300 focus:border-green-500 focus:ring-green-500"
                      value={formData.washAndBrix?.feedRate || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          washAndBrix: {
                            ...(prev.washAndBrix || {
                              spentWashBrixFromPlant: 0,
                              concSpWashBrix: 0,
                              fromSwstToEvapnFeed: 0,
                              feedRate: 0,
                            }),
                            feedRate: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* WTP Details & Totalisers */}
              <div className="bg-gradient-to-r from-violet-50 to-purple-50 p-6 rounded-xl border border-violet-200 shadow-sm">
                <h3 className="text-xl font-bold mb-6 text-purple-800 flex items-center gap-2">
                  <div className="p-2 bg-purple-200 rounded-lg">
                    <Factory className="h-5 w-5" />
                  </div>
                  WTP Details & Totalisers
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="rawWaterTank"
                      className="text-sm font-medium text-purple-700"
                    >
                      Raw Water Tank
                    </Label>
                    <Input
                      id="rawWaterTank"
                      type="number"
                      step="0.01"
                      className="h-12 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
                      value={formData.wtpAndTotalisers?.rawWaterTank || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          wtpAndTotalisers: {
                            ...(prev.wtpAndTotalisers || {
                              rawWaterTank: 0,
                              dmWaterTank: 0,
                              filterWater: 0,
                              softWater: 0,
                              cLye: 0,
                              cartridge: 0,
                              evapFeedTotaliser: 0,
                              pctpInletTotaliser: 0,
                              wtpRawWaterTotaliser: 0,
                            }),
                            rawWaterTank: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="dmWaterTank"
                      className="text-sm font-medium text-purple-700"
                    >
                      DM Water Tank
                    </Label>
                    <Input
                      id="dmWaterTank"
                      type="number"
                      step="0.01"
                      className="h-12 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
                      value={formData.wtpAndTotalisers?.dmWaterTank || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          wtpAndTotalisers: {
                            ...(prev.wtpAndTotalisers || {
                              rawWaterTank: 0,
                              dmWaterTank: 0,
                              filterWater: 0,
                              softWater: 0,
                              cLye: 0,
                              cartridge: 0,
                              evapFeedTotaliser: 0,
                              pctpInletTotaliser: 0,
                              wtpRawWaterTotaliser: 0,
                            }),
                            dmWaterTank: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="filterWater"
                      className="text-sm font-medium text-purple-700"
                    >
                      Filter Water
                    </Label>
                    <Input
                      id="filterWater"
                      type="number"
                      step="0.01"
                      className="h-12 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
                      value={formData.wtpAndTotalisers?.filterWater || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          wtpAndTotalisers: {
                            ...(prev.wtpAndTotalisers || {
                              rawWaterTank: 0,
                              dmWaterTank: 0,
                              filterWater: 0,
                              softWater: 0,
                              cLye: 0,
                              cartridge: 0,
                              evapFeedTotaliser: 0,
                              pctpInletTotaliser: 0,
                              wtpRawWaterTotaliser: 0,
                            }),
                            filterWater: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="softWater"
                      className="text-sm font-medium text-purple-700"
                    >
                      Soft Water
                    </Label>
                    <Input
                      id="softWater"
                      type="number"
                      step="0.01"
                      className="h-12 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
                      value={formData.wtpAndTotalisers?.softWater || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          wtpAndTotalisers: {
                            ...(prev.wtpAndTotalisers || {
                              rawWaterTank: 0,
                              dmWaterTank: 0,
                              filterWater: 0,
                              softWater: 0,
                              cLye: 0,
                              cartridge: 0,
                              evapFeedTotaliser: 0,
                              pctpInletTotaliser: 0,
                              wtpRawWaterTotaliser: 0,
                            }),
                            softWater: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="cLye"
                      className="text-sm font-medium text-purple-700"
                    >
                      C-Lye
                    </Label>
                    <Input
                      id="cLye"
                      type="number"
                      step="0.01"
                      className="h-12 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
                      value={formData.wtpAndTotalisers?.cLye || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          wtpAndTotalisers: {
                            ...(prev.wtpAndTotalisers || {
                              rawWaterTank: 0,
                              dmWaterTank: 0,
                              filterWater: 0,
                              softWater: 0,
                              cLye: 0,
                              cartridge: 0,
                              evapFeedTotaliser: 0,
                              pctpInletTotaliser: 0,
                              wtpRawWaterTotaliser: 0,
                            }),
                            cLye: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="cartridge"
                      className="text-sm font-medium text-purple-700"
                    >
                      Cartridge
                    </Label>
                    <Input
                      id="cartridge"
                      type="number"
                      step="0.01"
                      className="h-12 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
                      value={formData.wtpAndTotalisers?.cartridge || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          wtpAndTotalisers: {
                            ...(prev.wtpAndTotalisers || {
                              rawWaterTank: 0,
                              dmWaterTank: 0,
                              filterWater: 0,
                              softWater: 0,
                              cLye: 0,
                              cartridge: 0,
                              evapFeedTotaliser: 0,
                              pctpInletTotaliser: 0,
                              wtpRawWaterTotaliser: 0,
                            }),
                            cartridge: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="evapFeedTotaliser"
                      className="text-sm font-medium text-purple-700"
                    >
                      Evap Feed Totaliser
                    </Label>
                    <Input
                      id="evapFeedTotaliser"
                      type="number"
                      step="0.01"
                      className="h-12 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
                      value={formData.wtpAndTotalisers?.evapFeedTotaliser || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          wtpAndTotalisers: {
                            ...(prev.wtpAndTotalisers || {
                              rawWaterTank: 0,
                              dmWaterTank: 0,
                              filterWater: 0,
                              softWater: 0,
                              cLye: 0,
                              cartridge: 0,
                              evapFeedTotaliser: 0,
                              pctpInletTotaliser: 0,
                              wtpRawWaterTotaliser: 0,
                            }),
                            evapFeedTotaliser: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                    <div className="p-2 bg-blue-50 border rounded mt-2">
                      <Label className="text-xs text-gray-600">
                        Evap Feed Result
                      </Label>
                      <div className="font-medium text-sm">
                        {(() => {
                          const result = Math.abs(
                            (previousDayData?.evap_feed_totaliser || 0) -
                              (formData.wtpAndTotalisers?.evapFeedTotaliser ||
                                0),
                          );
                          return result.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          });
                        })()}
                      </div>
                      <div className="text-xs text-gray-500">
                        {previousDayData?.evap_feed_totaliser || 0} -{" "}
                        {formData.wtpAndTotalisers?.evapFeedTotaliser || 0} ={" "}
                        {Math.abs(
                          (previousDayData?.evap_feed_totaliser || 0) -
                            (formData.wtpAndTotalisers?.evapFeedTotaliser || 0),
                        ).toFixed(3)}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="pctpInletTotaliser"
                      className="text-sm font-medium text-purple-700"
                    >
                      PCTP Inlet Totaliser
                    </Label>
                    <Input
                      id="pctpInletTotaliser"
                      type="number"
                      step="0.01"
                      className="h-12 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
                      value={
                        formData.wtpAndTotalisers?.pctpInletTotaliser || ""
                      }
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          wtpAndTotalisers: {
                            ...(prev.wtpAndTotalisers || {
                              rawWaterTank: 0,
                              dmWaterTank: 0,
                              filterWater: 0,
                              softWater: 0,
                              cLye: 0,
                              cartridge: 0,
                              evapFeedTotaliser: 0,
                              pctpInletTotaliser: 0,
                              wtpRawWaterTotaliser: 0,
                            }),
                            pctpInletTotaliser: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                    <div className="p-2 bg-blue-50 border rounded mt-2">
                      <Label className="text-xs text-gray-600">
                        PCTP Inlet Result
                      </Label>
                      <div className="font-medium text-sm">
                        {(() => {
                          const result = Math.abs(
                            (previousDayData?.pctp_inlet_totaliser || 0) -
                              (formData.wtpAndTotalisers?.pctpInletTotaliser ||
                                0),
                          );
                          return result.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          });
                        })()}
                      </div>
                      <div className="text-xs text-gray-500">
                        {previousDayData?.pctp_inlet_totaliser || 0} -{" "}
                        {formData.wtpAndTotalisers?.pctpInletTotaliser || 0} ={" "}
                        {Math.abs(
                          (previousDayData?.pctp_inlet_totaliser || 0) -
                            (formData.wtpAndTotalisers?.pctpInletTotaliser ||
                              0),
                        ).toFixed(3)}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="wtpRawWaterTotaliser"
                      className="text-sm font-medium text-purple-700"
                    >
                      WTP Raw Water Totaliser
                    </Label>
                    <Input
                      id="wtpRawWaterTotaliser"
                      type="number"
                      step="0.01"
                      className="h-12 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
                      value={
                        formData.wtpAndTotalisers?.wtpRawWaterTotaliser || ""
                      }
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          wtpAndTotalisers: {
                            ...(prev.wtpAndTotalisers || {
                              rawWaterTank: 0,
                              dmWaterTank: 0,
                              filterWater: 0,
                              softWater: 0,
                              cLye: 0,
                              cartridge: 0,
                              evapFeedTotaliser: 0,
                              pctpInletTotaliser: 0,
                              wtpRawWaterTotaliser: 0,
                            }),
                            wtpRawWaterTotaliser:
                              parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                    <div className="p-2 bg-blue-50 border rounded mt-2">
                      <Label className="text-xs text-gray-600">
                        WTP Raw Water Result
                      </Label>
                      <div className="font-medium text-sm">
                        {(() => {
                          const result = Math.abs(
                            (previousDayData?.wtp_raw_water_totaliser || 0) -
                              (formData.wtpAndTotalisers
                                ?.wtpRawWaterTotaliser || 0),
                          );
                          return result.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          });
                        })()}
                      </div>
                      <div className="text-xs text-gray-500">
                        {previousDayData?.wtp_raw_water_totaliser || 0} -{" "}
                        {formData.wtpAndTotalisers?.wtpRawWaterTotaliser || 0} ={" "}
                        {Math.abs(
                          (previousDayData?.wtp_raw_water_totaliser || 0) -
                            (formData.wtpAndTotalisers?.wtpRawWaterTotaliser ||
                              0),
                        ).toFixed(3)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Advanced Calculation Sections */}
              <div className="bg-gradient-to-r from-teal-50 to-cyan-50 p-6 rounded-xl border border-teal-200 shadow-sm mt-8">
                <WashFeedTrackingSection
                  data={
                    formData.washFeedTracking || {
                      rsFeedTankDip: 0,
                      washFeedAsPerPlc: 0,
                      fermWashNearPhe: 0,
                      spWashOutToLagoonNearPhe: 0,
                      cswToBoiler: 0,
                    }
                  }
                  onUpdate={(field, value) =>
                    setFormData((prev) => ({
                      ...prev,
                      washFeedTracking: {
                        ...(prev.washFeedTracking || {
                          rsFeedTankDip: 0,
                          washFeedAsPerPlc: 0,
                          fermWashNearPhe: 0,
                          spWashOutToLagoonNearPhe: 0,
                          cswToBoiler: 0,
                        }),
                        [field]: value,
                      },
                    }))
                  }
                  previousData={
                    previousDayData
                      ? {
                          rsFeedTankDip: previousDayData.rs_feed_tank_dip || 0,
                          washFeedAsPerPlc:
                            previousDayData.wash_feed_as_per_plc || 0,
                          fermWashNearPhe:
                            previousDayData.ferm_wash_near_phe || 0,
                          spWashOutToLagoonNearPhe:
                            previousDayData.sp_wash_out_to_lagoon || 0,
                          cswToBoiler: previousDayData.csw_to_boiler || 0,
                        }
                      : undefined
                  }
                />
              </div>

              <div className="bg-gradient-to-r from-sky-50 to-blue-50 p-6 rounded-xl border border-sky-200 shadow-sm mt-8">
                <FermenterReadingsSection
                  data={
                    formData.fermenterReadings || {
                      f1: 0,
                      f2: 0,
                      f3: 0,
                      f4: 0,
                      f5: 0,
                      f6: 0,
                      pf1And2: 0,
                      pf3: 0,
                    }
                  }
                  onUpdate={(field, value) =>
                    setFormData((prev) => ({
                      ...prev,
                      fermenterReadings: {
                        ...(prev.fermenterReadings || {
                          f1: 0,
                          f2: 0,
                          f3: 0,
                          f4: 0,
                          f5: 0,
                          f6: 0,
                          pf1And2: 0,
                          pf3: 0,
                        }),
                        [field]: value,
                      },
                    }))
                  }
                  previousData={
                    previousDayData
                      ? {
                          f1: previousDayData.fermenter_f1 || 0,
                          f2: previousDayData.fermenter_f2 || 0,
                          f3: previousDayData.fermenter_f3 || 0,
                          f4: previousDayData.fermenter_f4 || 0,
                          f5: previousDayData.fermenter_f5 || 0,
                          f6: previousDayData.fermenter_f6 || 0,
                          pf1And2: previousDayData.fermenter_pf1_and_2 || 0,
                          pf3: previousDayData.fermenter_pf3 || 0,
                        }
                      : undefined
                  }
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8"></div>

              <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-xl border border-amber-200 shadow-sm">
                <MolassesBatchReadingsSection
                  data={
                    formData.molassesBatchReadings || {
                      batchTotalInDips: 0,
                      totaliserTotalInTons: 0,
                    }
                  }
                  onUpdate={(field, value) =>
                    setFormData((prev) => ({
                      ...prev,
                      molassesBatchReadings: {
                        ...(prev.molassesBatchReadings || {
                          batchTotalInDips: 0,
                          totaliserTotalInTons: 0,
                        }),
                        [field]: value,
                      },
                    }))
                  }
                  previousData={
                    previousDayData
                      ? {
                          batchTotalInDips:
                            previousDayData.batch_total_in_dips || 0,
                          totaliserTotalInTons:
                            previousDayData.totaliser_total_in_tons || 0,
                        }
                      : undefined
                  }
                />
              </div>

              {/* Production Summary Table */}
              <div className="bg-gradient-to-r from-rose-50 to-red-50 p-6 rounded-xl border border-rose-200 shadow-sm">
                <h3 className="text-xl font-bold mb-6 text-rose-800 flex items-center gap-2">
                  <div className="p-2 bg-rose-200 rounded-lg">
                    <Calculator className="h-5 w-5" />
                  </div>
                  Production Summary
                </h3>
                <ProductionSummaryTable
                  data={formData.productionSummary || {}}
                  onUpdate={(product, field, value) =>
                    setFormData((prev) => ({
                      ...prev,
                      productionSummary: {
                        ...prev.productionSummary,
                        [product]: {
                          ...prev.productionSummary?.[
                            product as keyof typeof prev.productionSummary
                          ],
                          [field]: value,
                        },
                      },
                    }))
                  }
                  productionDetails={formData.productionDetails}
                  previousData={previousDayData}
                  currentDate={formData.date}
                  salesData={formData.sales}
                />
              </div>

              {/* Lagoon & Slop Data */}
              <div className="bg-gradient-to-r from-slate-50 to-zinc-50 p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
                  <div className="p-2 bg-slate-200 rounded-lg">
                    <Gauge className="h-5 w-5" />
                  </div>
                  Lagoon & Slop Data
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="lagoonLevel"
                      className="text-sm font-medium text-slate-700"
                    >
                      Lagoon Level at 5 AM
                    </Label>
                    <Input
                      id="lagoonLevel"
                      type="number"
                      step="0.01"
                      className="h-12 border-slate-300 focus:border-slate-500 focus:ring-slate-500"
                      value={formData.lagoonAndSlop?.lagoonLevelAt5am || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          lagoonAndSlop: {
                            ...(prev.lagoonAndSlop || {
                              lagoonLevelAt5am: 0,
                              slopReading: 0,
                              returnReading: 0,
                            }),
                            lagoonLevelAt5am: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="slopReading"
                        className="text-sm font-medium text-slate-700"
                      >
                        Slop Reading
                      </Label>
                      <Input
                        id="slopReading"
                        type="number"
                        step="0.01"
                        className="h-12 border-slate-300 focus:border-slate-500 focus:ring-slate-500"
                        value={formData.lagoonAndSlop?.slopReading || ""}
                        placeholder="0"
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            lagoonAndSlop: {
                              ...(prev.lagoonAndSlop || {
                                lagoonLevelAt5am: 0,
                                slopReading: 0,
                                returnReading: 0,
                              }),
                              slopReading: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="returnReading"
                        className="text-sm font-medium text-slate-700"
                      >
                        Return Reading
                      </Label>
                      <Input
                        id="returnReading"
                        type="number"
                        step="0.01"
                        className="h-12 border-slate-300 focus:border-slate-500 focus:ring-slate-500"
                        value={formData.lagoonAndSlop?.returnReading || ""}
                        placeholder="0"
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            lagoonAndSlop: {
                              ...(prev.lagoonAndSlop || {
                                lagoonLevelAt5am: 0,
                                slopReading: 0,
                                returnReading: 0,
                              }),
                              returnReading: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Calculation Result */}
                <div className="mt-6 p-6 bg-gradient-to-r from-blue-100 to-cyan-100 border border-blue-300 rounded-xl">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Final Result - Left side */}
                    <div>
                      <Label className="text-sm font-medium text-blue-700">
                        Lagoon & Slop Result
                      </Label>
                      <div className="text-4xl font-bold text-blue-800">
                        {calculateLagoonSlopResult().toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                    </div>

                    {/* Calculation Details - Right side */}
                    <div className="text-sm text-blue-600 space-y-2">
                      <div className="font-medium mb-3">Calculation Steps:</div>
                      <div className="bg-white/60 p-3 rounded-lg">
                        Slop Diff (X):{" "}
                        {formData.lagoonAndSlop?.slopReading || 0} -{" "}
                        {previousDayData?.slop_reading || 0} ={" "}
                        {calculateSlopDifference().toFixed(3)}
                      </div>
                      <div className="bg-white/60 p-3 rounded-lg">
                        Return Diff (Y):{" "}
                        {formData.lagoonAndSlop?.returnReading || 0} -{" "}
                        {previousDayData?.return_reading || 0} ={" "}
                        {calculateReturnDifference().toFixed(3)}
                      </div>
                      <div className="bg-white/60 p-3 rounded-lg font-semibold">
                        Final: {calculateSlopDifference().toFixed(3)} -{" "}
                        {calculateReturnDifference().toFixed(3)} ={" "}
                        {calculateLagoonSlopResult().toFixed(3)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Operations & Support Data */}
          <Card className="shadow-lg border border-slate-200 bg-white">
            <CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 bg-white/15 rounded-lg">
                  <Gauge className="h-5 w-5" />
                </div>
                Operations & Support Data
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              {/* Production Details */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-200 shadow-sm">
                <ProductionDetailsSection
                  formData={formData}
                  onUpdate={handleFormDataUpdate}
                />
              </div>

              {/* Sugar Factory with Auto-Calculations */}
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-6 rounded-xl border border-orange-200 shadow-sm">
                <h3 className="text-xl font-bold mb-6 text-orange-800 flex items-center gap-2">
                  <div className="p-2 bg-orange-200 rounded-lg">
                    <Factory className="h-5 w-5" />
                  </div>
                  Sugar Factory
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="sugarOnDate"
                      className="text-sm font-medium text-orange-700"
                    >
                      On Date
                    </Label>
                    <Input
                      id="sugarOnDate"
                      type="number"
                      step="0.01"
                      className="h-12 border-orange-300 focus:border-orange-500 focus:ring-orange-500"
                      value={formData.sugarFactory?.onDate || ""}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      onChange={(e) => {
                        const newOnDate = parseFloat(e.target.value) || 0;
                        const prevToDate =
                          previousDayData?.sugar_factory_to_date || 0;
                        const newToDate = prevToDate + newOnDate;
                        const baseValue =
                          formData.sugarFactory?.baseValue || 9000;
                        const newBalance = baseValue - newToDate;

                        setFormData((prev) => ({
                          ...prev,
                          sugarFactory: {
                            ...(prev.sugarFactory || {
                              onDate: 0,
                              toDate: 0,
                              balance: 0,
                              baseValue: 9000,
                            }),
                            onDate: newOnDate,
                            toDate: newToDate,
                            balance: newBalance,
                          },
                        }));
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <div>
                      <Label
                        htmlFor="sugarToDate"
                        className="text-sm font-medium text-orange-700"
                      >
                        To Date (Auto-calculated)
                      </Label>
                      <Input
                        id="sugarToDate"
                        type="number"
                        step="0.01"
                        className="h-12 bg-green-50 border-green-300"
                        value={calculateSugarFactoryToDate()}
                        readOnly
                      />
                    </div>
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <Label className="text-xs text-green-600">
                        To Date Calculation
                      </Label>
                      <div className="font-medium text-sm text-green-800">
                        {calculateSugarFactoryToDate().toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                      <div className="text-xs text-green-600">
                        Prev To Date (
                        {previousDayData?.sugar_factory_to_date || 0}) + Today
                        On Date ({formData.sugarFactory?.onDate || 0}) ={" "}
                        {calculateSugarFactoryToDate().toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <Label
                        htmlFor="sugarBalance"
                        className="text-sm font-medium text-orange-700"
                      >
                        Balance (Auto-calculated)
                      </Label>
                      <Input
                        id="sugarBalance"
                        type="number"
                        step="0.01"
                        className="h-12 bg-blue-50 border-blue-300"
                        value={calculateSugarFactoryBalance()}
                        readOnly
                      />
                    </div>
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <Label className="text-xs text-blue-600">
                        Balance Calculation
                      </Label>
                      <div className="font-medium text-sm text-blue-800">
                        {calculateSugarFactoryBalance().toLocaleString(
                          "en-US",
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          },
                        )}
                      </div>
                      <div className="text-xs text-blue-600">
                        Base Value ({formData.sugarFactory?.baseValue || 9000})
                        - To Date ({calculateSugarFactoryToDate().toFixed(2)}) ={" "}
                        {calculateSugarFactoryBalance().toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="sugarBaseValue"
                      className="text-sm font-medium text-orange-700"
                    >
                      Base Value (Configurable)
                    </Label>
                    <Input
                      id="sugarBaseValue"
                      type="number"
                      step="0.01"
                      className="h-12 border-orange-300 focus:border-orange-500 focus:ring-orange-500"
                      value={formData.sugarFactory?.baseValue || ""}
                      placeholder="9000"
                      onFocus={handleInputFocus}
                      onChange={(e) => {
                        const newBaseValue = parseFloat(e.target.value) || 9000;
                        const onDate = formData.sugarFactory?.onDate || 0;
                        const prevToDate =
                          previousDayData?.sugar_factory_to_date || 0;
                        const toDate = prevToDate + onDate;
                        const newBalance = newBaseValue - toDate;

                        setFormData((prev) => ({
                          ...prev,
                          sugarFactory: {
                            ...(prev.sugarFactory || {
                              onDate: 0,
                              toDate: 0,
                              balance: 0,
                              baseValue: 9000,
                            }),
                            baseValue: newBaseValue,
                            toDate: toDate,
                            balance: newBalance,
                          },
                        }));
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Sales */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200 shadow-sm">
                <SalesSection
                  formData={formData}
                  onUpdate={handleFormDataUpdate}
                />
              </div>

              {/* Material Balance Sections */}
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-6 rounded-xl border border-yellow-200 shadow-sm">
                <MaterialBalanceSection
                  formData={formData}
                  onUpdate={handleMaterialBalanceUpdate}
                />
              </div>

              {/* Boiler & Power Details */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Boiler Details */}
                <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-6 border border-red-200">
                  <h3 className="text-lg font-semibold mb-4 text-red-800 flex items-center gap-2">
                    <div className="p-2 bg-red-200 rounded-lg">
                      <Factory className="h-4 w-4" />
                    </div>
                    Boiler Details
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="steamGen"
                        className="text-sm font-medium text-red-700"
                      >
                        Steam Generation
                      </Label>
                      <Input
                        id="steamGen"
                        type="number"
                        step="0.01"
                        className="h-12 border-red-300 focus:border-red-500 focus:ring-red-500"
                        value={formData.boilerDetails?.steamGen || 0}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          updateNestedField(
                            "boilerDetails",
                            "steamGen",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="sllopCons"
                        className="text-sm font-medium text-red-700"
                      >
                        Slop Consumption
                      </Label>
                      <Input
                        id="sllopCons"
                        type="number"
                        step="0.01"
                        className="h-12 border-red-300 focus:border-red-500 focus:ring-red-500"
                        value={formData.boilerDetails?.sllopCons || 0}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          updateNestedField(
                            "boilerDetails",
                            "sllopCons",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="feedWaterCons"
                        className="text-sm font-medium text-red-700"
                      >
                        Feed Water Consumption
                      </Label>
                      <Input
                        id="feedWaterCons"
                        type="number"
                        step="0.01"
                        className="h-12 border-red-300 focus:border-red-500 focus:ring-red-500"
                        value={formData.boilerDetails?.feedWaterCons || 0}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          updateNestedField(
                            "boilerDetails",
                            "feedWaterCons",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Power Details with auto-calculated In House Consumption */}
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                  <h3 className="text-lg font-semibold mb-4 text-blue-800 flex items-center gap-2">
                    <div className="p-2 bg-blue-200 rounded-lg">
                      <Gauge className="h-4 w-4" />
                    </div>
                    Power Details
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="powerGen"
                        className="text-sm font-medium text-blue-700"
                      >
                        Power Generation
                      </Label>
                      <Input
                        id="powerGen"
                        type="number"
                        className="h-12 border-blue-300 focus:border-blue-500 focus:ring-blue-500"
                        value={formData.powerDetails?.powerGen || 0}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          updateNestedField(
                            "powerDetails",
                            "powerGen",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="fromDistToSugar"
                        className="text-sm font-medium text-blue-700"
                      >
                        From Dist to Sugar
                      </Label>
                      <Input
                        id="fromDistToSugar"
                        type="number"
                        className="h-12 border-blue-300 focus:border-blue-500 focus:ring-blue-500"
                        value={formData.powerDetails?.fromDistToSugar || 0}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          updateNestedField(
                            "powerDetails",
                            "fromDistToSugar",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="fromSugarToDist"
                        className="text-sm font-medium text-blue-700"
                      >
                        From Sugar to Dist
                      </Label>
                      <Input
                        id="fromSugarToDist"
                        type="number"
                        className="h-12 border-blue-300 focus:border-blue-500 focus:ring-blue-500"
                        value={formData.powerDetails?.fromSugarToDist || 0}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          updateNestedField(
                            "powerDetails",
                            "fromSugarToDist",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="fromKeb"
                        className="text-sm font-medium text-blue-700"
                      >
                        From KEB
                      </Label>
                      <Input
                        id="fromKeb"
                        type="number"
                        className="h-12 border-blue-300 focus:border-blue-500 focus:ring-blue-500"
                        value={formData.powerDetails?.fromKeb || 0}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          updateNestedField(
                            "powerDetails",
                            "fromKeb",
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="inHouseCons"
                        className="text-sm font-medium text-blue-700"
                      >
                        In House Consumption (Auto-Calculated)
                      </Label>
                      <Input
                        id="inHouseCons"
                        type="number"
                        className="h-12 bg-green-50 border-green-300"
                        value={(calculateInHouseConsumption() || 0).toFixed(3)}
                        disabled
                      />
                      <div className="text-xs text-blue-600 mt-1 p-2 bg-blue-50 rounded">
                        Power Gen + From Dist to Sugar + From Sugar to Dist +
                        From KEB
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col md:flex-row justify-end gap-2 md:gap-4 pt-4 md:pt-8">
            <FormLayoutPDFGenerator
              data={formData}
              date={formData.date || new Date().toISOString().split("T")[0]}
              size="sm"
            />

            <Button
              type="button"
              variant="outline"
              onClick={handleCopyPreviousDay}
              disabled={!previousDayData || isSaving}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white border-0 shadow-lg px-4 md:px-6 py-2 md:py-3 text-sm md:text-base font-semibold w-full md:w-auto"
              size="sm"
            >
              <Copy className="h-4 w-4 md:h-5 md:w-5 mr-2" />
              Copy Previous Day (Plant Off)
            </Button>
            <Button
              type="button"
              disabled={isSaving}
              onClick={handleSubmit}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xl px-4 md:px-8 py-2 md:py-3 text-sm md:text-lg font-semibold w-full md:w-auto"
              size="sm"
            >
              <Save className="h-4 w-4 md:h-5 md:w-5 mr-2" />
              {isSaving ? "Saving..." : "Save Production Data"}
            </Button>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className="w-[90vw] max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
              Override Existing Data?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Data already exists for {existingEntry?.date}. If you continue,
              the existing data will be overridden and a backup will be created
              automatically.
            </AlertDialogDescription>
            {existingEntry && (
              <div className="space-y-3">
                <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                  <span className="text-xs text-yellow-800">
                    <strong>📁 Backup will be saved as:</strong>
                    <br />
                    <code className="text-xs bg-yellow-100 px-1 rounded">
                      {existingEntry.date}_backup_
                      {new Date().toISOString().split("T")[0]}_{Date.now()}
                    </code>
                  </span>
                </div>
                <span className="text-red-600 font-medium block">
                  ⚠️ This action cannot be undone! Are you sure you want to
                  proceed?
                </span>
              </div>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel
              onClick={handleCancelOverride}
              className="w-full sm:w-auto order-2 sm:order-1"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmOverride}
              className="w-full sm:w-auto order-1 sm:order-2 bg-red-600 hover:bg-red-700"
            >
              Yes, Override Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Copy Previous Day Confirmation Dialog */}
      <AlertDialog open={showCopyConfirmDialog} onOpenChange={setShowCopyConfirmDialog}>
        <AlertDialogContent className="w-[90vw] max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-orange-700">
              <Copy className="h-5 w-5" />
              Copy Previous Day (Plant Off)?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              This will copy all data from{" "}
              <strong>{previousDayData?.date || "previous day"}</strong> to{" "}
              <strong>{formData.date}</strong> and mark this day as "Plant Off".
            </AlertDialogDescription>
            <div className="space-y-3">
              <div className="bg-orange-50 p-3 rounded border border-orange-200">
                <span className="text-xs text-orange-800">
                  <strong>�� What will be copied:</strong>
                  <br />
                  • All position levels and tank readings
                  <br />
                  • Production details and sales data
                  <br />
                  • Material balance and equipment data
                  <br />
                  • Production summary values
                  <br />
                  <br />
                  <strong>🏭 Plant Status:</strong> This day will be marked as "Plant Off"
                </span>
              </div>
              <span className="text-orange-600 font-medium block">
                ⚠️ This will overwrite any existing data for {formData.date}. Continue?
              </span>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel
              onClick={() => setShowCopyConfirmDialog(false)}
              className="w-full sm:w-auto order-2 sm:order-1"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={performCopyPreviousDay}
              className="w-full sm:w-auto order-1 sm:order-2 bg-orange-600 hover:bg-orange-700"
            >
              Yes, Copy Data & Mark Plant Off
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
