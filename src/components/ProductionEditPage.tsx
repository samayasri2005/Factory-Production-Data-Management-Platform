import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Save, Factory, ArrowLeft, Gauge } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ProductionSummaryTable } from "@/components/ProductionSummaryTable";
import { PositionLevelsSection } from "@/components/production/PositionLevelsSection";
import { NewFermenterFieldsSection } from "@/components/production/NewFermenterFieldsSection";
import { FermenterReadingsSection } from "@/components/production/FermenterReadingsSection";

import { WashFeedTrackingSection } from "@/components/production/WashFeedTrackingSection";
import { MolassesBatchReadingsSection } from "@/components/production/MolassesBatchReadingsSection";
import { EntryDetailsSection } from "@/components/forms/EntryDetailsSection";
import { ProductionDetailsSection } from "@/components/forms/ProductionDetailsSection";
import { SalesSection } from "@/components/forms/SalesSection";
import { MaterialBalanceSection } from "@/components/forms/MaterialBalanceSection";
import { useProductionData } from "@/hooks/useProductionData";
import { ProductionData } from "@/types/production";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PDFExport } from "@/components/PDFExport";

interface ProductionEditPageProps {
  entryId: string;
  onBack: () => void;
}

export const ProductionEditPage = ({
  entryId,
  onBack,
}: ProductionEditPageProps) => {
  const { entries, saveEntry, getPreviousDayData } = useProductionData();
  const [formData, setFormData] = useState<Partial<ProductionData>>({});
  const [previousDayData, setPreviousDayData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load existing entry data
  useEffect(() => {
    const loadEntryData = async () => {
      const foundEntry = entries.find((e) => e.id === entryId);

      if (!foundEntry) {
        setIsLoading(false);
        return;
      }

      // Convert database entry to form data structure (EXACT same as entry form)
      const convertedData: Partial<ProductionData> = {
        id: foundEntry.id,
        date: foundEntry.date,
        timestamp: foundEntry.timestamp || "05:00:00",

        // Position Levels
        positionLevels: {
          cv1: foundEntry.cv1 || 0,
          cv2: foundEntry.cv2 || 0,
          cv3: foundEntry.cv3 || 0,
          pf1: foundEntry.pf1 || 0,
          pf2: foundEntry.pf2 || 0,
          pf3: foundEntry.pf3 || 0,
          f1: foundEntry.f1 || 0,
          f2: foundEntry.f2 || 0,
          f3: foundEntry.f3 || 0,
          f4: foundEntry.f4 || 0,
          f5: foundEntry.f5 || 0,
          f6: foundEntry.f6 || 0,
          wht: foundEntry.wht || 0,
        },

        // Molasses Tanks
        molassesTanks: {
          storageTask1: foundEntry.molasses_storage_tank1 || 0,
          storageTask2: foundEntry.molasses_storage_tank2 || 0,
          dayTank: foundEntry.molasses_day_tank || 0,
          receivingTank: foundEntry.molasses_receiving_tank || 0,
        },

        // Wash and Brix
        washAndBrix: {
          spentWashBrixFromPlant: foundEntry.spent_wash_brix_from_plant || 0,
          concSpWashBrix: foundEntry.conc_sp_wash_brix || 0,
          fromSwstToEvapnFeed: foundEntry.from_swst_to_evapn_feed || 0,
          feedRate: foundEntry.feed_rate || 0,
        },

        // WTP and Totalisers
        wtpAndTotalisers: {
          rawWaterTank: foundEntry.raw_water_tank1 || 0,
          dmWaterTank: foundEntry.dm_water_tank1 || 0,
          filterWater: foundEntry.filter_water || 0,
          softWater: foundEntry.soft_water || 0,
          cLye: foundEntry.c_lye || 0,
          cartridge: foundEntry.cartridge || 0,
          evapFeedTotaliser: foundEntry.evap_feed_totaliser || 0,
          pctpInletTotaliser: foundEntry.pctp_inlet_totaliser || 0,
          wtpRawWaterTotaliser: foundEntry.wtp_raw_water_totaliser || 0,
        },

        // New Fermenter Fields
        newFermenterFields: {
          pf1: foundEntry.new_pf1 || 0,
          pf2: foundEntry.new_pf2 || 0,
          pf3: foundEntry.new_pf3 || 0,
          f1: foundEntry.new_f1 || 0,
          f2: foundEntry.new_f2 || 0,
          f3: foundEntry.new_f3 || 0,
          f4: foundEntry.new_f4 || 0,
          f5: foundEntry.new_f5 || 0,
          f6: foundEntry.new_f6 || 0,
        },

        // Fermenter Readings
        fermenterReadings: {
          f1: foundEntry.fermenter_f1 || 0,
          f2: foundEntry.fermenter_f2 || 0,
          f3: foundEntry.fermenter_f3 || 0,
          f4: foundEntry.fermenter_f4 || 0,
          f5: foundEntry.fermenter_f5 || 0,
          f6: foundEntry.fermenter_f6 || 0,
          pf1And2: foundEntry.fermenter_pf1_and_2 || 0,
          pf3: foundEntry.fermenter_pf3 || 0,
        },

        // Wash Feed Tracking
        washFeedTracking: {
          rsFeedTankDip: foundEntry.rs_feed_tank_dip || 0,
          washFeedAsPerPlc: foundEntry.wash_feed_as_per_plc || 0,
          fermWashNearPhe: foundEntry.ferm_wash_near_phe || 0,
          spWashOutToLagoonNearPhe: foundEntry.sp_wash_out_to_lagoon || 0,
          cswToBoiler: foundEntry.csw_to_boiler || 0,
        },

        // Molasses Batch Readings
        molassesBatchReadings: {
          batchTotalInDips: foundEntry.batch_total_in_dips || 0,
          totaliserTotalInTons: foundEntry.totaliser_total_in_tons || 0,
        },

        // Lagoon and Slop
        lagoonAndSlop: {
          lagoonLevelAt5am: foundEntry.lagoon_level_at_5am || 0,
          slopReading: foundEntry.slop_reading || 0,
          returnReading: foundEntry.return_reading || 0,
        },

        // Production Details
        productionDetails: {
          ena: foundEntry.production_ena || 0,
          is: foundEntry.production_is || 0,
          ethType:
            (foundEntry.production_eth_type as "C-ETH" | "S-ETH" | "B-ETH") ||
            "C-ETH",
          ethValue: foundEntry.production_eth || 0,
          bhMol: foundEntry.production_bh_mol || 0,
          chMol: foundEntry.production_ch_mol || 0,
          syMol: foundEntry.production_sy_mol || 0,
          alcohol: foundEntry.production_alcohol || 0,
          yield: foundEntry.production_yield || 0,
          washDist: foundEntry.production_wash_dist || 0,
          fe: foundEntry.production_fe || 0,
          de: foundEntry.production_de || 0,
          trsPercent: foundEntry.production_trs_percent || 0,
          fsPercent: foundEntry.production_fs_percent || 0,
        },

        // Sugar Factory
        sugarFactory: {
          onDate: foundEntry.sugar_factory_on_date || 0,
          toDate: foundEntry.sugar_factory_to_date || 0,
          balance: foundEntry.sugar_factory_balance || 0,
          baseValue: foundEntry.sugar_factory_base_value || 9000,
        },

        // Sales (try new fields first, fallback to old)
        sales: {
          enaSales: foundEntry.sales_ena || foundEntry.ena_sales || 0,
          cEthSales: foundEntry.sales_c_eth || foundEntry.c_eth_sales || 0,
          isSales: foundEntry.sales_is || foundEntry.is_sales || 0,
          sEthSales: foundEntry.sales_s_eth || foundEntry.s_eth_sales || 0,
          bEthSales: foundEntry.sales_b_eth || foundEntry.b_eth_sales || 0,
        },

        // Material Balance
        coalDetails: {
          ob: foundEntry.coal_ob || 0,
          rec: foundEntry.coal_rec || 0,
          cons: foundEntry.coal_cons || 0,
          cb: foundEntry.coal_cb || 0,
        },
        bagasseDetails: {
          ob: foundEntry.bagasse_ob || 0,
          rec: foundEntry.bagasse_rec || 0,
          cons: foundEntry.bagasse_cons || 0,
          cb: foundEntry.bagasse_cb || 0,
        },
        bhyDetails: {
          ob: foundEntry.bhy_ob || 0,
          rec: foundEntry.bhy_rec || 0,
          cons: foundEntry.bhy_cons || 0,
          cb: foundEntry.bhy_cb || 0,
        },

        // Boiler Details
        boilerDetails: {
          steamGen: foundEntry.boiler_steam_gen || 0,
          sllopCons: foundEntry.boiler_slop_cons || 0,
          feedWaterCons: foundEntry.boiler_feed_water_cons || 0,
        },

        // Power Details
        powerDetails: {
          powerGen: foundEntry.power_gen || 0,
          fromDistToSugar: foundEntry.power_from_dist_to_sugar || 0,
          fromSugarToDist: foundEntry.power_from_sugar_to_dist || 0,
          fromKeb: foundEntry.power_from_keb || 0,
          inHouseCons: foundEntry.power_in_house_cons || 0,
        },

        // Production Summary
        productionSummary: {
          ena: {
            ytdProd: foundEntry.ena_ytd_prod || 0,
            stock: foundEntry.ena_stock || 0,
            monthProdn: foundEntry.ena_month_prodn || 0,
            sales: foundEntry.ena_sales || 0,
          },
          cEth: {
            ytdProd: foundEntry.c_eth_ytd_prod || 0,
            stock: foundEntry.c_eth_stock || 0,
            monthProdn: foundEntry.c_eth_month_prodn || 0,
            sales: foundEntry.c_eth_sales || 0,
          },
          is: {
            ytdProd: foundEntry.is_ytd_prod || 0,
            stock: foundEntry.is_stock || 0,
            monthProdn: foundEntry.is_month_prodn || 0,
            sales: foundEntry.is_sales || 0,
          },
          sEth: {
            ytdProd: foundEntry.s_eth_ytd_prod || 0,
            stock: foundEntry.s_eth_stock || 0,
            monthProdn: foundEntry.s_eth_month_prodn || 0,
            sales: foundEntry.s_eth_sales || 0,
          },
          bEth: {
            ytdProd: foundEntry.b_eth_ytd_prod || 0,
            stock: foundEntry.b_eth_stock || 0,
            monthProdn: foundEntry.b_eth_month_prodn || 0,
            sales: foundEntry.b_eth_sales || 0,
          },
        },
      };

      setFormData(convertedData);

      // Get previous day's data for calculations
      if (foundEntry.date) {
        const currentDateObj = new Date(foundEntry.date);
        const previousDate = new Date(currentDateObj);
        previousDate.setDate(previousDate.getDate() - 1);
        const previousDateStr = previousDate.toISOString().split("T")[0];

        try {
          const prevData = await getPreviousDayData(previousDateStr);
          setPreviousDayData(prevData);
        } catch (error) {
          console.log("No previous day data found");
        }
      }

      setIsLoading(false);
    };

    if (entries.length > 0) {
      loadEntryData();
    }
  }, [entryId, entries, getPreviousDayData]);

  // Same form update handlers as entry form
  const handleFormDataUpdate = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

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

  // Manual calculation functions (no auto-updates to prevent input conflicts)
  const calculateSugarFactoryToDate = () => {
    const todayOnDate = formData.sugarFactory?.onDate || 0;
    const prevToDate = previousDayData?.sugar_factory_to_date || 0;
    return prevToDate + todayOnDate;
  };

  const calculateSugarFactoryBalance = () => {
    const baseValue = formData.sugarFactory?.baseValue || 9000;
    const toDate = calculateSugarFactoryToDate();
    return baseValue - toDate;
  };

  const calculateInHouseConsumption = () => {
    const powerGen = formData.powerDetails?.powerGen || 0;
    const fromDistToSugar = formData.powerDetails?.fromDistToSugar || 0;
    const fromSugarToDist = formData.powerDetails?.fromSugarToDist || 0;
    const fromKeb = formData.powerDetails?.fromKeb || 0;
    return powerGen + fromDistToSugar + fromSugarToDist + fromKeb;
  };

  const calculateLagoonSlopResult = () => {
    if (!previousDayData) return 0;
    const slopDiff = Math.abs(
      (formData.lagoonAndSlop?.slopReading || 0) -
        (previousDayData?.slop_reading || 0),
    );
    const returnDiff = Math.abs(
      (formData.lagoonAndSlop?.returnReading || 0) -
        (previousDayData?.return_reading || 0),
    );
    return Math.abs(slopDiff - returnDiff) * 1.23;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.date) {
      toast.error("Date is required");
      return;
    }

    setIsSaving(true);
    try {
      console.log("Saving edit form data:", formData);
      await saveEntry(formData);
      toast.success("Production data updated successfully!");
      onBack();
    } catch (error: any) {
      console.error("Error updating production data:", error);
      toast.error(`Failed to update production data: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!formData.id) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">Entry not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Header - Same as View Page */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-2xl">
        <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="text-white hover:bg-white/20 flex-shrink-0"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2 flex items-center gap-3">
                  <div className="p-2 bg-white/15 rounded-lg">
                    <Save className="h-6 w-6" />
                  </div>
                  Edit Production Data
                </h1>
                <p className="text-blue-100 text-sm sm:text-base">
                  Edit production readings and data for{" "}
                  {formData.date
                    ? format(parseISO(formData.date), "EEEE, MMMM d, yyyy")
                    : ""}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={onBack}
                className="text-blue-600"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-8 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Entry Details */}
          <EntryDetailsSection
            formData={formData}
            onUpdate={handleFormDataUpdate}
          />

          {/* Group 1 - Primary Production Data (EXACT same as entry form) */}
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm mb-8">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 bg-white/15 rounded-lg">
                  <Factory className="h-5 w-5" />
                </div>
                Primary Production Data
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              {/* New Fermenter Fields */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-xl border border-purple-200 shadow-sm">
                <NewFermenterFieldsSection
                  data={{
                    pf1: formData.newFermenterFields?.pf1 || 0,
                    pf2: formData.newFermenterFields?.pf2 || 0,
                    pf3: formData.newFermenterFields?.pf3 || 0,
                    f1: formData.newFermenterFields?.f1 || 0,
                    f2: formData.newFermenterFields?.f2 || 0,
                    f3: formData.newFermenterFields?.f3 || 0,
                    f4: formData.newFermenterFields?.f4 || 0,
                    f5: formData.newFermenterFields?.f5 || 0,
                    f6: formData.newFermenterFields?.f6 || 0,
                  }}
                  onUpdate={(field, value) =>
                    setFormData((prev) => ({
                      ...prev,
                      newFermenterFields: {
                        ...(prev.newFermenterFields || {
                          pf1: 0,
                          pf2: 0,
                          pf3: 0,
                          f1: 0,
                          f2: 0,
                          f3: 0,
                          f4: 0,
                          f5: 0,
                          f6: 0,
                        }),
                        [field]: value,
                      },
                    }))
                  }
                />
              </div>

              {/* Position Levels */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200 shadow-sm">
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
                      positionLevels: {
                        ...(prev.positionLevels || {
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
                        }),
                        [field]: value,
                      },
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
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-xl border border-amber-200 shadow-sm">
                <h3 className="text-xl font-bold mb-6 text-amber-800 flex items-center gap-2">
                  <div className="p-2 bg-amber-200 rounded-lg">
                    <Factory className="h-5 w-5" />
                  </div>
                  Molasses Tanks
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {/* Storage Tank 1 */}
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
                          molassesTanks: {
                            ...(prev.molassesTanks || {
                              storageTask1: 0,
                              storageTask2: 0,
                              dayTank: 0,
                              receivingTank: 0,
                            }),
                            storageTask1: parseFloat(e.target.value) || 0,
                          },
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

                  {/* Storage Tank 2 */}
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
                          molassesTanks: {
                            ...(prev.molassesTanks || {
                              storageTask1: 0,
                              storageTask2: 0,
                              dayTank: 0,
                              receivingTank: 0,
                            }),
                            storageTask2: parseFloat(e.target.value) || 0,
                          },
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

                  {/* Day Tank */}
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
                          molassesTanks: {
                            ...(prev.molassesTanks || {
                              storageTask1: 0,
                              storageTask2: 0,
                              dayTank: 0,
                              receivingTank: 0,
                            }),
                            dayTank: parseFloat(e.target.value) || 0,
                          },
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

                  {/* Receiving Tank */}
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
                          molassesTanks: {
                            ...(prev.molassesTanks || {
                              storageTask1: 0,
                              storageTask2: 0,
                              dayTank: 0,
                              receivingTank: 0,
                            }),
                            receivingTank: parseFloat(e.target.value) || 0,
                          },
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

              {/* Copy ALL other sections from the entry form exactly */}
              {/* Wash and Brix Values */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
                <h3 className="text-xl font-bold mb-6 text-green-800 flex items-center gap-2">
                  <div className="p-2 bg-green-200 rounded-lg">
                    <Gauge className="h-5 w-5" />
                  </div>
                  Wash and Brix Values
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="spentWashBrixFromPlant">
                      Spent Wash Brix From Plant
                    </Label>
                    <Input
                      id="spentWashBrixFromPlant"
                      type="number"
                      step="0.01"
                      value={formData.washAndBrix?.spentWashBrixFromPlant || ""}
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
                  <div>
                    <Label htmlFor="concSpWashBrix">Conc Sp Wash Brix</Label>
                    <Input
                      id="concSpWashBrix"
                      type="number"
                      step="0.01"
                      value={formData.washAndBrix?.concSpWashBrix || ""}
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
                  <div>
                    <Label htmlFor="fromSwstToEvapnFeed">
                      From SWST to Evapn Feed
                    </Label>
                    <Input
                      id="fromSwstToEvapnFeed"
                      type="number"
                      step="0.01"
                      value={formData.washAndBrix?.fromSwstToEvapnFeed || ""}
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
                  <div>
                    <Label htmlFor="feedRate">Feed Rate</Label>
                    <Input
                      id="feedRate"
                      type="number"
                      step="0.01"
                      value={formData.washAndBrix?.feedRate || ""}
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
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
                <h3 className="text-xl font-bold mb-6 text-purple-800 flex items-center gap-2">
                  <div className="p-2 bg-purple-200 rounded-lg">
                    <Factory className="h-5 w-5" />
                  </div>
                  WTP Details & Totalisers
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="rawWaterTank">Raw Water Tank</Label>
                    <Input
                      id="rawWaterTank"
                      type="number"
                      step="0.01"
                      value={formData.wtpAndTotalisers?.rawWaterTank || ""}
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
                  <div>
                    <Label htmlFor="dmWaterTank">DM Water Tank</Label>
                    <Input
                      id="dmWaterTank"
                      type="number"
                      step="0.01"
                      value={formData.wtpAndTotalisers?.dmWaterTank || ""}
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
                  <div>
                    <Label htmlFor="filterWater">Filter Water</Label>
                    <Input
                      id="filterWater"
                      type="number"
                      step="0.01"
                      value={formData.wtpAndTotalisers?.filterWater || ""}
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
                  <div>
                    <Label htmlFor="softWater">Soft Water</Label>
                    <Input
                      id="softWater"
                      type="number"
                      step="0.01"
                      value={formData.wtpAndTotalisers?.softWater || ""}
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
                  <div>
                    <Label htmlFor="cLye">C-Lye</Label>
                    <Input
                      id="cLye"
                      type="number"
                      step="0.01"
                      value={formData.wtpAndTotalisers?.cLye || ""}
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
                  <div>
                    <Label htmlFor="cartridge">Cartridge</Label>
                    <Input
                      id="cartridge"
                      type="number"
                      step="0.01"
                      value={formData.wtpAndTotalisers?.cartridge || ""}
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
                  {/* Second row with calculation fields */}
                  <div>
                    <Label htmlFor="evapFeedTotaliser">
                      Evap Feed Totaliser
                    </Label>
                    <Input
                      id="evapFeedTotaliser"
                      type="number"
                      step="0.01"
                      value={formData.wtpAndTotalisers?.evapFeedTotaliser || ""}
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
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="pctpInletTotaliser">
                      PCTP Inlet Totaliser
                    </Label>
                    <Input
                      id="pctpInletTotaliser"
                      type="number"
                      step="0.01"
                      value={
                        formData.wtpAndTotalisers?.pctpInletTotaliser || ""
                      }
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
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="wtpRawWaterTotaliser">
                      WTP Raw Water Totaliser
                    </Label>
                    <Input
                      id="wtpRawWaterTotaliser"
                      type="number"
                      step="0.01"
                      value={
                        formData.wtpAndTotalisers?.wtpRawWaterTotaliser || ""
                      }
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
                    </div>
                  </div>
                </div>
              </div>

              {/* Use the modular components for the rest */}
              <div className="bg-gradient-to-r from-sky-50 to-blue-50 p-6 rounded-xl border border-sky-200 shadow-sm">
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

              <div className="bg-gradient-to-r from-teal-50 to-green-50 p-6 rounded-xl border border-teal-200 mt-8">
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
              <div className="bg-gradient-to-r from-rose-50 to-pink-50 p-6 rounded-xl border border-rose-200">
                <h3 className="text-xl font-bold mb-6 text-rose-800 flex items-center gap-2">
                  <div className="p-2 bg-rose-200 rounded-lg">
                    <Factory className="h-5 w-5" />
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
              <div className="bg-gradient-to-r from-slate-50 to-gray-50 p-6 rounded-xl border border-slate-200">
                <h3 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
                  <div className="p-2 bg-slate-200 rounded-lg">
                    <Gauge className="h-5 w-5" />
                  </div>
                  Lagoon & Slop Data
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="lagoonLevel">Lagoon Level at 5 AM</Label>
                    <Input
                      id="lagoonLevel"
                      type="number"
                      step="0.01"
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
                    <div>
                      <Label htmlFor="slopReading">Slop Reading</Label>
                      <Input
                        id="slopReading"
                        type="number"
                        step="0.01"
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
                    <div>
                      <Label htmlFor="returnReading">Return Reading</Label>
                      <Input
                        id="returnReading"
                        type="number"
                        step="0.01"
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

                {/* Show calculation result */}
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <Label className="text-sm font-medium text-blue-700">
                        Lagoon & Slop Result
                      </Label>
                      <div className="text-3xl font-bold text-blue-800">
                        {calculateLagoonSlopResult().toLocaleString("en-US", {
                          minimumFractionDigits: 3,
                          maximumFractionDigits: 3,
                        })}
                      </div>
                    </div>
                    <div className="text-sm text-blue-600 space-y-1">
                      <div className="font-medium mb-2">
                        Calculation Steps (All Positive):
                      </div>
                      <div>Formula: |Slop Diff - Return Diff|</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Group 2 - Operations & Support Data */}
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm mb-8">
            <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 bg-white/15 rounded-lg">
                  <Factory className="h-5 w-5" />
                </div>
                Operations & Support Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <ProductionDetailsSection
                formData={formData}
                onUpdate={handleFormDataUpdate}
              />

              {/* Sugar Factory with calculations */}
              <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-xl border border-orange-200">
                <h3 className="text-xl font-bold mb-6 text-orange-800 flex items-center gap-2">
                  <div className="p-2 bg-orange-200 rounded-lg">
                    <Factory className="h-5 w-5" />
                  </div>
                  Sugar Factory
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="sugarOnDate">On Date</Label>
                    <Input
                      id="sugarOnDate"
                      type="number"
                      step="0.01"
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
                  <div>
                    <Label htmlFor="sugarToDate">
                      To Date (Auto-calculated)
                    </Label>
                    <Input
                      id="sugarToDate"
                      type="number"
                      step="0.01"
                      value={calculateSugarFactoryToDate()}
                      readOnly
                      className="bg-green-50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sugarBalance">
                      Balance (Auto-calculated)
                    </Label>
                    <Input
                      id="sugarBalance"
                      type="number"
                      step="0.01"
                      value={calculateSugarFactoryBalance()}
                      readOnly
                      className="bg-blue-50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sugarBaseValue">
                      Base Value (Configurable)
                    </Label>
                    <Input
                      id="sugarBaseValue"
                      type="number"
                      step="0.01"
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

              <SalesSection
                formData={formData}
                onUpdate={handleFormDataUpdate}
              />
              <MaterialBalanceSection
                formData={formData}
                onUpdate={handleMaterialBalanceUpdate}
              />

              {/* Boiler & Power Details */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-6 border border-red-200">
                  <h3 className="text-lg font-semibold mb-4 text-red-800 flex items-center gap-2">
                    <div className="p-2 bg-red-200 rounded-lg">
                      <Factory className="h-4 w-4" />
                    </div>
                    Boiler Details
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <Label htmlFor="steamGen" className="text-xs font-medium">
                        Steam Generation
                      </Label>
                      <Input
                        id="steamGen"
                        type="number"
                        step="0.01"
                        className="h-8 text-sm"
                        value={formData.boilerDetails?.steamGen || ""}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            boilerDetails: {
                              ...(prev.boilerDetails || {
                                steamGen: 0,
                                sllopCons: 0,
                                feedWaterCons: 0,
                              }),
                              steamGen: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor="sllopCons"
                        className="text-xs font-medium"
                      >
                        Slop Consumption
                      </Label>
                      <Input
                        id="sllopCons"
                        type="number"
                        step="0.01"
                        className="h-8 text-sm"
                        value={formData.boilerDetails?.sllopCons || ""}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            boilerDetails: {
                              ...(prev.boilerDetails || {
                                steamGen: 0,
                                sllopCons: 0,
                                feedWaterCons: 0,
                              }),
                              sllopCons: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor="feedWaterCons"
                        className="text-xs font-medium"
                      >
                        Feed Water Consumption
                      </Label>
                      <Input
                        id="feedWaterCons"
                        type="number"
                        step="0.01"
                        className="h-8 text-sm"
                        value={formData.boilerDetails?.feedWaterCons || ""}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            boilerDetails: {
                              ...(prev.boilerDetails || {
                                steamGen: 0,
                                sllopCons: 0,
                                feedWaterCons: 0,
                              }),
                              feedWaterCons: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                  <h3 className="text-lg font-semibold mb-4 text-blue-800 flex items-center gap-2">
                    <div className="p-2 bg-blue-200 rounded-lg">
                      <Gauge className="h-4 w-4" />
                    </div>
                    Power Details
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <Label htmlFor="powerGen" className="text-xs font-medium">
                        Power Generation
                      </Label>
                      <Input
                        id="powerGen"
                        type="number"
                        className="h-8 text-sm"
                        value={formData.powerDetails?.powerGen || ""}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            powerDetails: {
                              ...(prev.powerDetails || {
                                powerGen: 0,
                                fromDistToSugar: 0,
                                fromSugarToDist: 0,
                                fromKeb: 0,
                                inHouseCons: 0,
                              }),
                              powerGen: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor="fromDistToSugar"
                        className="text-xs font-medium"
                      >
                        From Dist to Sugar
                      </Label>
                      <Input
                        id="fromDistToSugar"
                        type="number"
                        className="h-8 text-sm"
                        value={formData.powerDetails?.fromDistToSugar || ""}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            powerDetails: {
                              ...(prev.powerDetails || {
                                powerGen: 0,
                                fromDistToSugar: 0,
                                fromSugarToDist: 0,
                                fromKeb: 0,
                                inHouseCons: 0,
                              }),
                              fromDistToSugar: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor="fromSugarToDist"
                        className="text-xs font-medium"
                      >
                        From Sugar to Dist
                      </Label>
                      <Input
                        id="fromSugarToDist"
                        type="number"
                        className="h-8 text-sm"
                        value={formData.powerDetails?.fromSugarToDist || ""}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            powerDetails: {
                              ...(prev.powerDetails || {
                                powerGen: 0,
                                fromDistToSugar: 0,
                                fromSugarToDist: 0,
                                fromKeb: 0,
                                inHouseCons: 0,
                              }),
                              fromSugarToDist: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="fromKeb" className="text-xs font-medium">
                        From KEB
                      </Label>
                      <Input
                        id="fromKeb"
                        type="number"
                        className="h-8 text-sm"
                        value={formData.powerDetails?.fromKeb || ""}
                        onFocus={handleInputFocus}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            powerDetails: {
                              ...(prev.powerDetails || {
                                powerGen: 0,
                                fromDistToSugar: 0,
                                fromSugarToDist: 0,
                                fromKeb: 0,
                                inHouseCons: 0,
                              }),
                              fromKeb: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor="inHouseCons"
                        className="text-xs font-medium"
                      >
                        In House Consumption (Auto-Calculated)
                      </Label>
                      <Input
                        id="inHouseCons"
                        type="number"
                        className="h-8 text-sm bg-blue-50"
                        value={(calculateInHouseConsumption() || 0).toFixed(3)}
                        disabled
                      />
                      <div className="text-xs text-blue-600 mt-1">
                        Power Gen + From Dist to Sugar + From Sugar to Dist +
                        From KEB
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row justify-end gap-4 pt-8">
            <PDFExport
              data={formData}
              date={formData.date || new Date().toISOString().split("T")[0]}
            />
            <Button variant="outline" onClick={onBack}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xl px-8 py-3 text-lg font-semibold flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
