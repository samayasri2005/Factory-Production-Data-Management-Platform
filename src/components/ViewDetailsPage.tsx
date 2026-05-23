import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Factory,
  Gauge,
  Calculator,
  Download,
  Save,
  Sparkles,
  Calendar,
} from "lucide-react";
import { useProductionData } from "@/hooks/useProductionData";
import { Label } from "@/components/ui/label";
import { format, parseISO } from "date-fns";
import { FormLayoutPDFGenerator } from "./FormLayoutPDFGenerator";
import { UnifiedPDFExport } from "./UnifiedPDFExport";

interface ViewDetailsPageProps {
  entryId: string;
  onBack: () => void;
}

export const ViewDetailsPage = ({ entryId, onBack }: ViewDetailsPageProps) => {
  const { entries, getPreviousDayData } = useProductionData();
  const [entry, setEntry] = useState<any>(null);
  const [previousDayData, setPreviousDayData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const foundEntry = entries.find((e) => e.id === entryId);
    if (foundEntry) {
      setEntry(foundEntry);

      // Get previous day's data for calculations display
      if (foundEntry.date) {
        getPreviousDayData(foundEntry.date).then((prevData) => {
          setPreviousDayData(prevData);
        });
      }
    }
    setIsLoading(false);
  }, [entryId, entries, getPreviousDayData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">Entry not found</p>
      </div>
    );
  }

  // Helper function to safely get values with nested path support
  const getValue = (
    field: string,
    pathOrDefault?: string | number,
    defaultValue: any = 0,
  ) => {
    // First try the direct field
    if (entry[field] !== undefined && entry[field] !== null) {
      return entry[field];
    }

    // If pathOrDefault is a string, it's a nested path - use as fallback
    if (typeof pathOrDefault === "string" && pathOrDefault.includes(".")) {
      const pathParts = pathOrDefault.split(".");
      let value = entry;
      for (const part of pathParts) {
        value = value?.[part];
        if (value === undefined || value === null) break;
      }
      if (value !== undefined && value !== null) {
        return value;
      }
    }

    // If pathOrDefault is a number, use it as default value
    const actualDefault =
      typeof pathOrDefault === "number" ? pathOrDefault : defaultValue;

    return actualDefault;
  };

  // Position Levels Calculations (matching PositionLevelsSection)
  const calculatePositionLevelsFinalOutput = () => {
    const f1 = getValue("f1") || 0;
    const f2 = getValue("f2") || 0;
    const f3 = getValue("f3") || 0;
    const f4 = getValue("f4") || 0;
    const f5 = getValue("f5") || 0;
    const f6 = getValue("f6") || 0;
    const wht = getValue("wht") || 0;
    const sum = f1 + f2 + f3 + f4 + f5 + f6 + wht;
    return (sum * 43870) / 2600;
  };

  // Fermenter Calculations (matching FermenterReadingsSection)
  const calculateFermenterFieldResult = (field: string) => {
    const todayValue = getValue(field) || 0;
    const prevValue = previousDayData?.[field] || 0;
    const result = (todayValue - prevValue) * 1.4 * 2600;
    return Math.abs(result);
  };

  const calculateFermenterTotal = () => {
    const fields = [
      "fermenter_f1",
      "fermenter_f2",
      "fermenter_f3",
      "fermenter_f4",
      "fermenter_f5",
      "fermenter_f6",
      "fermenter_pf1_and_2",
      "fermenter_pf3",
    ];
    return fields.reduce(
      (total, field) => total + calculateFermenterFieldResult(field),
      0,
    );
  };

  // Wash Feed Tracking Calculations (matching WashFeedTrackingSection)
  const calculateWashFeedResult = (field: string) => {
    const todayValue = getValue(field) || 0;
    const prevValue = previousDayData?.[field] || 0;
    return Math.abs(prevValue - todayValue);
  };

  // Molasses Batch Calculations (matching MolassesBatchReadingsSection)
  const calculateMolassesBatchDiff = () => {
    const todayBatch = getValue("batch_total_in_dips") || 0;
    const prevBatch = previousDayData?.batch_total_in_dips || 0;
    return Math.abs(prevBatch - todayBatch);
  };

  const calculateMolassesTotaliserDiff = () => {
    const todayTotaliser = getValue("totaliser_total_in_tons") || 0;
    const prevTotaliser = previousDayData?.totaliser_total_in_tons || 0;
    return Math.abs(prevTotaliser - todayTotaliser);
  };

  // Sugar Factory Calculations (matching Sugar Factory section)
  const calculateSugarFactoryToDate = () => {
    const onDate = getValue("sugar_factory_on_date") || 0;
    const prevToDate = previousDayData?.sugar_factory_to_date || 0;
    return prevToDate + onDate;
  };

  const calculateSugarFactoryBalance = () => {
    const baseValue = getValue("sugar_factory_base_value") || 9000;
    const toDate = calculateSugarFactoryToDate();
    return baseValue - toDate;
  };

  // Power Details Calculations (matching Power Details section)
  const calculateInHouseConsumption = () => {
    const powerGen = getValue("power_gen") || 0;
    const fromDistToSugar = getValue("power_from_dist_to_sugar") || 0;
    const fromSugarToDist = getValue("power_from_sugar_to_dist") || 0;
    const fromKeb = getValue("power_from_keb") || 0;
    return powerGen + fromDistToSugar + fromSugarToDist + fromKeb;
  };

  // Lagoon & Slop Calculations (matching Lagoon section)
  const calculateSlopDifference = () => {
    const slopReading = getValue("slop_reading") || 0;
    const prevSlop = previousDayData?.slop_reading || 0;
    return slopReading - prevSlop;
  };

  const calculateReturnDifference = () => {
    const returnReading = getValue("return_reading") || 0;
    const prevReturn = previousDayData?.return_reading || 0;
    return returnReading - prevReturn;
  };

  const calculateLagoonSlopResult = () => {
    return (
      Math.abs(calculateSlopDifference() - calculateReturnDifference()) * 1.23
    );
  };

  // Production Summary Totals
  const calculateProductionSummaryTotals = () => {
    const products = [
      {
        ytd: "ena_ytd_prod",
        stock: "ena_stock",
        month: "ena_month_prodn",
        sales: "ena_sales",
        salesPath: "sales.enaSales",
      },
      {
        ytd: "c_eth_ytd_prod",
        stock: "c_eth_stock",
        month: "c_eth_month_prodn",
        sales: "c_eth_sales",
        salesPath: "sales.cEthSales",
      },
      {
        ytd: "is_ytd_prod",
        stock: "is_stock",
        month: "is_month_prodn",
        sales: "is_sales",
        salesPath: "sales.isSales",
      },
      {
        ytd: "s_eth_ytd_prod",
        stock: "s_eth_stock",
        month: "s_eth_month_prodn",
        sales: "s_eth_sales",
        salesPath: "sales.sEthSales",
      },
      {
        ytd: "b_eth_ytd_prod",
        stock: "b_eth_stock",
        month: "b_eth_month_prodn",
        sales: "b_eth_sales",
        salesPath: "sales.bEthSales",
      },
    ];

    return {
      ytdProd: products.reduce((sum, p) => sum + (getValue(p.ytd) || 0), 0),
      stock: products.reduce((sum, p) => sum + (getValue(p.stock) || 0), 0),
      monthProdn: products.reduce(
        (sum, p) => sum + (getValue(p.month) || 0),
        0,
      ),
      sales: products.reduce(
        (sum, p) => sum + (getValue(p.sales, p.salesPath) || 0),
        0,
      ),
    };
  };

  const totals = calculateProductionSummaryTotals();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Header - Same as Entry Form */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-2xl">
        <div className="container mx-auto px-6 py-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                <Factory className="h-12 w-12" />
              </div>
              <div>
                <h1 className="text-4xl font-bold mb-2">
                  Production Data Details
                </h1>
                <p className="text-xl text-blue-100">
                  {format(parseISO(entry.date), "PPP")} at {entry.timestamp}
                </p>
              </div>
            </div>
            <div className="hidden lg:flex items-center space-x-4">
              <div className="text-center">
                <Sparkles className="h-8 w-8 mx-auto mb-2" />
                <span className="text-sm">Smart Forms</span>
              </div>
              <div className="text-center">
                <Calculator className="h-8 w-8 mx-auto mb-2" />
                <span className="text-sm">Auto Calculate</span>
              </div>
              <div className="text-center">
                <Gauge className="h-8 w-8 mx-auto mb-2" />
                <span className="text-sm">Real-time Data</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Entry Details Card - Same as Entry Form */}
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm mb-8">
          <CardHeader className="bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-t-lg">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Calendar className="h-5 w-5" />
                </div>
                Entry Details
              </div>
              <Button
                variant="secondary"
                onClick={onBack}
                className="flex items-center gap-2 bg-white/20 text-white hover:bg-white/30 border-white/30"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to View Entries
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label className="text-sm font-medium">Date</Label>
                <div className="text-lg font-semibold">{entry.date}</div>
              </div>
              <div>
                <Label className="text-sm font-medium">Time</Label>
                <div className="text-lg font-semibold">{entry.timestamp}</div>
              </div>
              <div>
                <Label className="text-sm font-medium">Created</Label>
                <div className="text-sm">
                  {new Date(entry.created_at).toLocaleString()}
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Last Updated</Label>
                <div className="text-sm">
                  {new Date(entry.updated_at).toLocaleString()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Primary Production Data - Same as Entry Form */}
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm mb-8">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Factory className="h-5 w-5" />
              </div>
              Primary Production Data
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-8">
            {/* New Fermenter Fields */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-xl border border-purple-200 shadow-sm">
              <h3 className="text-xl font-bold mb-6 text-purple-800 flex items-center gap-2">
                <div className="p-2 bg-purple-200 rounded-lg">
                  <Factory className="h-5 w-5" />
                </div>
                Fermenter Fields
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { key: "new_pf1", label: "PF1" },
                  { key: "new_pf2", label: "PF2" },
                  { key: "new_pf3", label: "PF3" },
                  { key: "new_f1", label: "F-1" },
                  { key: "new_f2", label: "F-2" },
                  { key: "new_f3", label: "F-3" },
                  { key: "new_f4", label: "F-4" },
                  { key: "new_f5", label: "F-5" },
                  { key: "new_f6", label: "F-6" },
                ].map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label className="text-sm font-medium text-purple-700">
                      {field.label}
                    </Label>
                    <div className="min-h-12 p-3 border border-purple-300 rounded bg-white text-lg font-semibold whitespace-pre-wrap break-words">
                      {getValue(field.key)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Position Levels with Advanced Calculations - Same as Entry Form */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
              <h3 className="text-lg font-semibold mb-4">
                Position Levels (in meters)
              </h3>

              {/* Position Level Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                {[
                  { key: "f1", label: "F1" },
                  { key: "f2", label: "F2" },
                  { key: "f3", label: "F3" },
                  { key: "f4", label: "F4" },
                  { key: "f5", label: "F5" },
                  { key: "f6", label: "F6" },
                  { key: "wht", label: "WHT" },
                ].map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label>{field.label}</Label>
                    <div className="h-12 px-3 py-2 border border-gray-300 rounded bg-gray-50 flex items-center text-lg font-semibold">
                      {getValue(field.key)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Final Position Output Calculation Box - Same as Entry Form */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start justify-between">
                  {/* Final Result - Large and Prominent */}
                  <div className="flex-1">
                    <Label className="text-sm font-medium text-blue-700">
                      Final Position Output
                    </Label>
                    <div className="text-3xl font-bold text-blue-800 mb-2">
                      {calculatePositionLevelsFinalOutput().toLocaleString(
                        "en-US",
                        {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        },
                      )}
                    </div>
                  </div>

                  {/* Calculation Steps - Compact on the side */}
                  <div className="flex-1 ml-6 text-xs text-blue-600 space-y-1">
                    <div className="font-medium mb-1">Calculation Steps:</div>
                    <div>
                      Sum ={" "}
                      {(
                        getValue("f1") +
                        getValue("f2") +
                        getValue("f3") +
                        getValue("f4") +
                        getValue("f5") +
                        getValue("f6") +
                        getValue("wht")
                      ).toFixed(2)}
                    </div>
                    <div>
                      × 43870 ={" "}
                      {(
                        (getValue("f1") +
                          getValue("f2") +
                          getValue("f3") +
                          getValue("f4") +
                          getValue("f5") +
                          getValue("f6") +
                          getValue("wht")) *
                        43870
                      ).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                    </div>
                    <div>
                      ÷ 2600 = {calculatePositionLevelsFinalOutput().toFixed(2)}
                    </div>
                    <div className="text-xs text-blue-500 mt-2 italic">
                      Formula: ((F1+F2+F3+F4+F5+F6+WHT) × 43870) ÷ 2600
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Molasses Tanks - Same as Entry Form */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-xl border border-amber-200">
              <h3 className="text-xl font-bold mb-6 text-amber-800 flex items-center gap-2">
                <div className="p-2 bg-amber-200 rounded-lg">
                  <Factory className="h-5 w-5" />
                </div>
                Molasses Tanks
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {/* Storage Tank 1 */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-amber-700">
                    Storage Tank 1
                  </Label>
                  <div className="h-12 px-3 py-2 border border-amber-300 rounded bg-white flex items-center text-lg font-semibold">
                    {getValue("molasses_storage_tank1")}
                  </div>
                  <div className="p-2 bg-amber-50 border rounded mt-2">
                    <Label className="text-xs text-gray-600">
                      Storage Tank 1 Calculation Result
                    </Label>
                    <div className="font-medium text-sm">
                      {(
                        (parseFloat(getValue("molasses_storage_tank1")) || 0) *
                        3.142 *
                        1.4
                      ).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                    <div className="text-xs text-gray-500">
                      {getValue("molasses_storage_tank1")} × 3.142 × 1.40 ={" "}
                      {(
                        (parseFloat(getValue("molasses_storage_tank1")) || 0) *
                        3.142 *
                        1.4
                      ).toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Storage Tank 2 */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-amber-700">
                    Storage Tank 2
                  </Label>
                  <div className="h-12 px-3 py-2 border border-amber-300 rounded bg-white flex items-center text-lg font-semibold">
                    {getValue("molasses_storage_tank2")}
                  </div>
                  <div className="p-2 bg-amber-50 border rounded mt-2">
                    <Label className="text-xs text-gray-600">
                      Storage Tank 2 Calculation Result
                    </Label>
                    <div className="font-medium text-sm">
                      {(
                        (parseFloat(getValue("molasses_storage_tank2")) || 0) *
                        3.142 *
                        1.4
                      ).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                    <div className="text-xs text-gray-500">
                      {getValue("molasses_storage_tank2")} × 3.142 × 1.40 ={" "}
                      {(
                        (parseFloat(getValue("molasses_storage_tank2")) || 0) *
                        3.142 *
                        1.4
                      ).toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Day Tank */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-amber-700">
                    Day Tank
                  </Label>
                  <div className="h-12 px-3 py-2 border border-amber-300 rounded bg-white flex items-center text-lg font-semibold">
                    {getValue("molasses_day_tank")}
                  </div>
                  <div className="p-2 bg-amber-50 border rounded mt-2">
                    <Label className="text-xs text-gray-600">
                      Day Tank Calculation Result
                    </Label>
                    <div className="font-medium text-sm">
                      {(
                        (parseFloat(getValue("molasses_day_tank")) || 0) * 0.42
                      ).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                    <div className="text-xs text-gray-500">
                      {getValue("molasses_day_tank")} × 0.42 ={" "}
                      {(
                        (parseFloat(getValue("molasses_day_tank")) || 0) * 0.42
                      ).toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Receiving Tank */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-amber-700">
                    Receiving Tank
                  </Label>
                  <div className="h-12 px-3 py-2 border border-amber-300 rounded bg-white flex items-center text-lg font-semibold">
                    {getValue("molasses_receiving_tank")}
                  </div>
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
                        (parseFloat(getValue("molasses_storage_tank1")) || 0) *
                          3.142 *
                          1.4 +
                        (parseFloat(getValue("molasses_storage_tank2")) || 0) *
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
                        (parseFloat(getValue("molasses_storage_tank1")) || 0) *
                        3.142 *
                        1.4
                      ).toFixed(2)}{" "}
                      + Tank 2:{" "}
                      {(
                        (parseFloat(getValue("molasses_storage_tank2")) || 0) *
                        3.142 *
                        1.4
                      ).toFixed(2)}{" "}
                      =
                      {(
                        (parseFloat(getValue("molasses_storage_tank1")) || 0) *
                          3.142 *
                          1.4 +
                        (parseFloat(getValue("molasses_storage_tank2")) || 0) *
                          3.142 *
                          1.4
                      ).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Wash and Brix Values - Same as Entry Form */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
              <h3 className="text-xl font-bold mb-6 text-green-800 flex items-center gap-2">
                <div className="p-2 bg-green-200 rounded-lg">
                  <Gauge className="h-5 w-5" />
                </div>
                Wash and Brix Values
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  {
                    key: "spent_wash_brix_from_plant",
                    label: "Spent Wash Brix From Plant",
                  },
                  { key: "conc_sp_wash_brix", label: "Conc Sp Wash Brix" },
                  {
                    key: "from_swst_to_evapn_feed",
                    label: "From SWST to Evapn Feed",
                  },
                  { key: "feed_rate", label: "Feed Rate" },
                ].map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label className="text-sm font-medium text-green-700">
                      {field.label}
                    </Label>
                    <div className="h-12 px-3 py-2 border border-green-300 rounded bg-white flex items-center text-lg font-semibold">
                      {getValue(field.key)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* WTP Details & Totalisers - Same as Entry Form */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
              <h3 className="text-xl font-bold mb-6 text-purple-800 flex items-center gap-2">
                <div className="p-2 bg-purple-200 rounded-lg">
                  <Factory className="h-5 w-5" />
                </div>
                WTP Details & Totalisers
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[
                  { key: "raw_water_tank1", label: "Raw Water Tank" },
                  { key: "dm_water_tank1", label: "DM Water Tank" },
                  { key: "filter_water", label: "Filter Water" },
                  { key: "soft_water", label: "Soft Water" },
                  { key: "c_lye", label: "C-Lye" },
                  { key: "cartridge", label: "Cartridge" },
                  { key: "evap_feed_totaliser", label: "Evap Feed Totaliser" },
                  {
                    key: "pctp_inlet_totaliser",
                    label: "PCTP Inlet Totaliser",
                  },
                  {
                    key: "wtp_raw_water_totaliser",
                    label: "WTP Raw Water Totaliser",
                  },
                ].map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label className="text-sm font-medium text-purple-700">
                      {field.label}
                    </Label>
                    <div className="h-12 px-3 py-2 border border-purple-300 rounded bg-white flex items-center text-lg font-semibold">
                      {getValue(field.key)}
                    </div>
                    {/* Show calculation result for totaliser fields */}
                    {(field.key === "evap_feed_totaliser" ||
                      field.key === "pctp_inlet_totaliser" ||
                      field.key === "wtp_raw_water_totaliser") && (
                      <div className="text-xs text-blue-600 p-2 bg-blue-50 rounded">
                        <div className="font-medium">
                          Result:{" "}
                          {(() => {
                            const today = getValue(field.key) || 0;
                            const prev = previousDayData?.[field.key] || 0;
                            return Math.abs(prev - today).toFixed(3);
                          })()}
                        </div>
                        <div className="text-xs text-gray-500">
                          |{previousDayData?.[field.key] || 0} -{" "}
                          {getValue(field.key) || 0}|
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Advanced Calculation Sections - Same as Entry Form */}

            {/* Wash Feed Tracking Section - Same as Entry Form */}
            <div className="bg-gradient-to-r from-teal-50 to-green-50 p-6 rounded-xl border border-teal-200 mt-8">
              <h3 className="text-lg font-semibold mb-4">Wash Feed Tracking</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Regular fields without result calculations */}
                {[
                  {
                    key: "rs_feed_tank_dip",
                    label: "RS Feed Tank Dip",
                    hasResult: true,
                    customResult: () => {
                      const value = getValue("rs_feed_tank_dip") || 0;
                      return (value * 151).toFixed(3);
                    },
                    formula: "Value × 151",
                  },
                  {
                    key: "wash_feed_as_per_plc",
                    label: "Wash Feed As Per PLC",
                    hasResult: false,
                  },
                  {
                    key: "ferm_wash_near_phe",
                    label: "Ferm Wash Near PHE",
                    hasResult: true,
                  },
                  {
                    key: "sp_wash_out_to_lagoon",
                    label: "Sp Wash Out to Lagoon Near PHE",
                    hasResult: true,
                  },
                  {
                    key: "csw_to_boiler",
                    label: "CSW to Boiler",
                    hasResult: true,
                  },
                ].map((field) => (
                  <div key={field.key}>
                    <Label>{field.label}</Label>
                    <div className="h-12 px-3 py-2 border border-gray-300 rounded bg-gray-50 flex items-center text-lg font-semibold mb-2">
                      {getValue(field.key)}
                    </div>
                    {field.hasResult && (
                      <div className="p-2 bg-blue-50 border rounded">
                        <Label className="text-xs text-gray-600">
                          {field.label} Result
                        </Label>
                        <div className="font-medium text-sm">
                          {field.customResult
                            ? field.customResult()
                            : previousDayData &&
                              calculateWashFeedResult(field.key).toLocaleString(
                                "en-US",
                                {
                                  minimumFractionDigits: 3,
                                  maximumFractionDigits: 3,
                                },
                              )}
                        </div>
                        <div className="text-xs text-gray-500">
                          {field.formula ||
                            (previousDayData &&
                              `${previousDayData[field.key] || 0} - ${getValue(field.key)} = ${calculateWashFeedResult(field.key).toFixed(3)}`)}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Fermenter Readings Section - Same as Entry Form */}
            <div className="bg-gradient-to-r from-sky-50 to-blue-50 p-6 rounded-xl border border-sky-200 shadow-sm">
              <h3 className="text-xl font-bold mb-6 text-sky-800 flex items-center gap-2">
                <div className="p-2 bg-sky-200 rounded-lg">
                  <Calculator className="h-5 w-5" />
                </div>
                Fermenter Readings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { key: "fermenter_f1", label: "F1" },
                  { key: "fermenter_f2", label: "F2" },
                  { key: "fermenter_f3", label: "F3" },
                  { key: "fermenter_f4", label: "F4" },
                  { key: "fermenter_f5", label: "F5" },
                  { key: "fermenter_f6", label: "F6" },
                  { key: "fermenter_pf1_and_2", label: "PF1&2" },
                  { key: "fermenter_pf3", label: "PF3" },
                ].map((field) => (
                  <div key={field.key} className="space-y-3">
                    {/* Input Field */}
                    <div>
                      <Label>{field.label}</Label>
                      <div className="h-12 px-3 py-2 border border-gray-300 rounded bg-gray-50 flex items-center text-lg font-semibold">
                        {getValue(field.key)}
                      </div>
                    </div>

                    {/* Show prev - today values matching entry form */}
                    {previousDayData && (
                      <div className="text-xs text-gray-600 mt-1 p-2 bg-gray-50 rounded">
                        <div className="font-medium">
                          Prev - Today:{" "}
                          {(
                            (previousDayData[field.key] || 0) -
                            getValue(field.key)
                          ).toFixed(2)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {previousDayData[field.key] || 0} -{" "}
                          {getValue(field.key)} ={" "}
                          {(
                            (previousDayData[field.key] || 0) -
                            getValue(field.key)
                          ).toFixed(2)}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Total Result Card - Same as Entry Form */}
              {previousDayData && (
                <div className="mt-6">
                  <Card className="bg-green-50 border-green-300">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <Label className="text-sm font-medium text-green-700">
                          Total Fermenter Readings (Final Value - First 6
                          Digits)
                        </Label>
                        <div className="text-3xl font-bold text-green-800 mt-2">
                          {(() => {
                            const totalResult = calculateFermenterTotal();
                            const totalStr = Math.floor(totalResult).toString();
                            const displayTotalResult =
                              parseInt(totalStr.slice(0, 6)) || 0;
                            return Math.round(
                              displayTotalResult,
                            ).toLocaleString("en-US");
                          })()}
                        </div>
                        <div className="text-xs text-green-600 mt-1">
                          Sum of all 8 fermenter calculations:{" "}
                          {Math.round(calculateFermenterTotal()).toLocaleString(
                            "en-US",
                          )}
                        </div>
                        <div className="text-xs text-green-500 mt-1 italic">
                          Stored as first 6 digits only | Formula: |Today -
                          Previous| × 1.40 × 2600 (each)
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>

            {/* Molasses Batch Readings Section - Same as Entry Form */}
            <div className="bg-gradient-to-r from-violet-50 to-purple-50 p-6 rounded-xl border border-violet-200">
              <h3 className="text-lg font-semibold mb-4">
                Molasses Batch Readings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label>Batch Total in Dips</Label>
                  <div className="h-12 px-3 py-2 border border-gray-300 rounded bg-gray-50 flex items-center text-lg font-semibold mb-4">
                    {getValue("batch_total_in_dips")}
                  </div>
                  {/* Batch Total Result - Directly below input */}
                  {previousDayData && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                          <Label className="text-sm font-medium text-blue-700">
                            Batch Total Difference
                          </Label>
                          <div className="text-2xl font-bold text-blue-800">
                            {calculateMolassesBatchDiff().toLocaleString(
                              "en-US",
                              {
                                minimumFractionDigits: 3,
                                maximumFractionDigits: 3,
                              },
                            )}
                          </div>
                        </div>
                        <div className="text-sm text-blue-600">
                          <div className="font-medium mb-2">Calculation:</div>
                          <div>
                            Previous Day - Today:{" "}
                            {previousDayData.batch_total_in_dips || 0} -{" "}
                            {getValue("batch_total_in_dips")} ={" "}
                            {calculateMolassesBatchDiff().toFixed(3)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <Label>Totaliser Total in Tons</Label>
                  <div className="h-12 px-3 py-2 border border-gray-300 rounded bg-gray-50 flex items-center text-lg font-semibold mb-4">
                    {getValue("totaliser_total_in_tons")}
                  </div>
                  {/* Totaliser Result - Directly below input */}
                  {previousDayData && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                          <Label className="text-sm font-medium text-green-700">
                            Totaliser Total Difference
                          </Label>
                          <div className="text-2xl font-bold text-green-800">
                            {calculateMolassesTotaliserDiff().toLocaleString(
                              "en-US",
                              {
                                minimumFractionDigits: 3,
                                maximumFractionDigits: 3,
                              },
                            )}
                          </div>
                        </div>
                        <div className="text-sm text-green-600">
                          <div className="font-medium mb-2">Calculation:</div>
                          <div>
                            Previous Day - Today:{" "}
                            {previousDayData.totaliser_total_in_tons || 0} -{" "}
                            {getValue("totaliser_total_in_tons")} ={" "}
                            {calculateMolassesTotaliserDiff().toFixed(3)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Production Summary Table - Same as Entry Form */}
            <div className="bg-gradient-to-r from-rose-50 to-pink-50 p-6 rounded-xl border border-rose-200">
              <h3 className="text-xl font-bold mb-6 text-rose-800 flex items-center gap-2">
                <div className="p-2 bg-rose-200 rounded-lg">
                  <Calculator className="h-5 w-5" />
                </div>
                Production Summary
              </h3>

              <div className="overflow-x-auto">
                <div className="min-w-full">
                  {/* Header */}
                  <div className="grid grid-cols-5 gap-2 mb-4 p-2 bg-gray-100 rounded-lg font-semibold">
                    <div>Product</div>
                    <div className="text-center text-xs md:text-sm">
                      YTD PROD
                    </div>
                    <div className="text-center text-xs md:text-sm">STOCK</div>
                    <div className="text-center text-xs md:text-sm">
                      MONTH PRODN
                    </div>
                    <div className="text-center text-xs md:text-sm">SALES</div>
                  </div>

                  {/* Data Rows */}
                  {[
                    {
                      name: "ENA",
                      ytd: "ena_ytd_prod",
                      stock: "ena_stock",
                      month: "ena_month_prodn",
                      sales: "ena_sales",
                      salesPath: "sales.enaSales",
                    },
                    {
                      name: "C-ETH",
                      ytd: "c_eth_ytd_prod",
                      stock: "c_eth_stock",
                      month: "c_eth_month_prodn",
                      sales: "c_eth_sales",
                      salesPath: "sales.cEthSales",
                    },
                    {
                      name: "IS",
                      ytd: "is_ytd_prod",
                      stock: "is_stock",
                      month: "is_month_prodn",
                      sales: "is_sales",
                      salesPath: "sales.isSales",
                    },
                    {
                      name: "S-ETH",
                      ytd: "s_eth_ytd_prod",
                      stock: "s_eth_stock",
                      month: "s_eth_month_prodn",
                      sales: "s_eth_sales",
                      salesPath: "sales.sEthSales",
                    },
                    {
                      name: "B-ETH",
                      ytd: "b_eth_ytd_prod",
                      stock: "b_eth_stock",
                      month: "b_eth_month_prodn",
                      sales: "b_eth_sales",
                      salesPath: "sales.bEthSales",
                    },
                  ].map((product) => (
                    <div
                      key={product.name}
                      className="grid grid-cols-5 gap-2 mb-2 p-2 border rounded-lg"
                    >
                      <div className="flex items-center font-medium">
                        {product.name}
                      </div>
                      <div className="text-center h-8 flex items-center justify-center text-xs md:text-sm">
                        {Math.round(getValue(product.ytd))}
                      </div>
                      <div className="text-center h-8 flex items-center justify-center text-xs md:text-sm">
                        {Math.round(getValue(product.stock))}
                      </div>
                      <div className="text-center h-8 flex items-center justify-center text-xs md:text-sm">
                        {Math.round(getValue(product.month))}
                      </div>
                      <div className="text-center h-8 flex items-center justify-center text-xs md:text-sm">
                        {Math.round(getValue(product.sales, product.salesPath))}
                      </div>
                    </div>
                  ))}

                  {/* Totals Row - Same as Entry Form */}
                  <div className="grid grid-cols-5 gap-2 mt-4 p-2 bg-green-50 border-2 border-green-200 rounded-lg">
                    <div className="font-bold text-green-800">TOTAL</div>
                    <div className="text-center text-sm font-bold text-green-800">
                      {Math.round(totals.ytdProd)}
                    </div>
                    <div className="text-center text-sm font-bold text-green-800">
                      {Math.round(totals.stock)}
                    </div>
                    <div className="text-center text-sm font-bold text-green-800">
                      {Math.round(totals.monthProdn)}
                    </div>
                    <div className="text-center text-sm font-bold text-green-800">
                      {Math.round(totals.sales)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Lagoon & Slop Data - Same as Entry Form */}
            <div className="bg-gradient-to-r from-slate-50 to-gray-50 p-6 rounded-xl border border-slate-200">
              <h3 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
                <div className="p-2 bg-slate-200 rounded-lg">
                  <Gauge className="h-5 w-5" />
                </div>
                Lagoon & Slop Data
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-slate-700">
                    Lagoon Level at 5 AM
                  </Label>
                  <div className="h-12 px-3 py-2 border border-slate-300 rounded bg-white flex items-center text-lg font-semibold">
                    {parseFloat(getValue("lagoon_level_at_5am") || 0).toFixed(
                      3,
                    )}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-slate-700">
                      Slop Reading
                    </Label>
                    <div className="h-12 px-3 py-2 border border-slate-300 rounded bg-white flex items-center text-lg font-semibold">
                      {parseFloat(getValue("slop_reading") || 0).toFixed(3)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-slate-700">
                      Return Reading
                    </Label>
                    <div className="h-12 px-3 py-2 border border-slate-300 rounded bg-white flex items-center text-lg font-semibold">
                      {parseFloat(getValue("return_reading") || 0).toFixed(3)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Calculation Result - Same as Entry Form */}
              {previousDayData && (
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
                        Slop Diff (X): {getValue("slop_reading")} -{" "}
                        {previousDayData.slop_reading || 0} ={" "}
                        {calculateSlopDifference().toFixed(3)}
                      </div>
                      <div className="bg-white/60 p-3 rounded-lg">
                        Return Diff (Y): {getValue("return_reading")} -{" "}
                        {previousDayData.return_reading || 0} ={" "}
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
              )}
            </div>
          </CardContent>
        </Card>

        {/* Operations & Support Data - Same as Entry Form */}
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm mb-8">
          <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Gauge className="h-5 w-5" />
              </div>
              Operations & Support Data
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-8">
            {/* Production Details - Same as Entry Form */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-200">
              <h3 className="text-xl font-bold mb-6 text-indigo-800 flex items-center gap-2">
                <div className="p-2 bg-indigo-200 rounded-lg">
                  <Calculator className="h-5 w-5" />
                </div>
                Production Details
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[
                  { key: "production_ena", label: "ENA (BL)" },
                  { key: "production_is", label: "IS (BL)" },
                  { key: "production_eth_type", label: "ETH Type" },
                  { key: "production_eth", label: "ETH (BL)" },
                  { key: "production_bh_mol", label: "BH Mol" },
                  { key: "production_ch_mol", label: "CH Mol" },
                  { key: "production_sy_mol", label: "SY Mol" },
                  { key: "production_alcohol", label: "Alcohol (BL)" },
                  { key: "production_wash_dist", label: "Wash Dist (KL)" },
                  { key: "production_yield", label: "Yield (%)" },
                  { key: "production_fe", label: "FE" },
                  { key: "production_de", label: "DE" },
                  { key: "production_trs_percent", label: "TRS (%)" },
                  { key: "production_fs_percent", label: "FS (%)" },
                ].map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label className="text-sm font-medium text-indigo-700">
                      {field.label}
                    </Label>
                    <div className="h-12 px-3 py-2 border border-indigo-300 rounded bg-white flex items-center text-lg font-semibold">
                      {field.key === "production_eth_type"
                        ? getValue(field.key) || "C-ETH"
                        : getValue(field.key)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sugar Factory with Auto-Calculations - Same as Entry Form */}
            <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-xl border border-orange-200">
              <h3 className="text-xl font-bold mb-6 text-orange-800 flex items-center gap-2">
                <div className="p-2 bg-orange-200 rounded-lg">
                  <Factory className="h-5 w-5" />
                </div>
                Sugar Factory
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-orange-700">
                    On Date
                  </Label>
                  <div className="h-12 px-3 py-2 border border-orange-300 rounded bg-white flex items-center text-lg font-semibold">
                    {getValue("sugar_factory_on_date")}
                  </div>
                </div>
                <div className="space-y-2">
                  <div>
                    <Label className="text-sm font-medium text-orange-700">
                      To Date (Auto-calculated)
                    </Label>
                    <div className="h-12 px-3 py-2 border border-green-300 rounded bg-green-50 flex items-center text-lg font-semibold">
                      {previousDayData
                        ? calculateSugarFactoryToDate()
                        : getValue("sugar_factory_to_date")}
                    </div>
                  </div>
                  {previousDayData && (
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
                        {previousDayData.sugar_factory_to_date || 0}) + Today On
                        Date ({getValue("sugar_factory_on_date")}) ={" "}
                        {calculateSugarFactoryToDate().toFixed(2)}
                      </div>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <div>
                    <Label className="text-sm font-medium text-orange-700">
                      Balance (Auto-calculated)
                    </Label>
                    <div className="h-12 px-3 py-2 border border-blue-300 rounded bg-blue-50 flex items-center text-lg font-semibold">
                      {previousDayData
                        ? calculateSugarFactoryBalance()
                        : getValue("sugar_factory_balance")}
                    </div>
                  </div>
                  {previousDayData && (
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
                        Base Value (
                        {getValue("sugar_factory_base_value") || 9000}) - To
                        Date ({calculateSugarFactoryToDate().toFixed(2)}) ={" "}
                        {calculateSugarFactoryBalance().toFixed(2)}
                      </div>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-orange-700">
                    Base Value (Configurable)
                  </Label>
                  <div className="h-12 px-3 py-2 border border-orange-300 rounded bg-white flex items-center text-lg font-semibold">
                    {getValue("sugar_factory_base_value") || 9000}
                  </div>
                </div>
              </div>
            </div>

            {/* Sales - Same as Entry Form */}
            <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-6 rounded-xl border border-emerald-200">
              <h3 className="text-xl font-bold mb-6 text-emerald-800 flex items-center gap-2">
                <div className="p-2 bg-emerald-200 rounded-lg">
                  <Calculator className="h-5 w-5" />
                </div>
                Sales
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {[
                  {
                    key: "sales_ena",
                    label: "ENA Sales",
                    path: "sales.enaSales",
                  },
                  {
                    key: "sales_c_eth",
                    label: "C-ETH Sales",
                    path: "sales.cEthSales",
                  },
                  { key: "sales_is", label: "IS Sales", path: "sales.isSales" },
                  {
                    key: "sales_s_eth",
                    label: "S-ETH Sales",
                    path: "sales.sEthSales",
                  },
                  {
                    key: "sales_b_eth",
                    label: "B-ETH Sales",
                    path: "sales.bEthSales",
                  },
                ].map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label className="text-sm font-medium text-emerald-700">
                      {field.label}
                    </Label>
                    <div className="h-12 px-3 py-2 border border-emerald-300 rounded bg-white flex items-center text-lg font-semibold">
                      {getValue(field.key, field.path)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Material Balance Sections - Same as Entry Form */}
            <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-6 rounded-xl border border-yellow-200">
              <h3 className="text-xl font-bold mb-6 text-yellow-800 flex items-center gap-2">
                <div className="p-2 bg-yellow-200 rounded-lg">
                  <Factory className="h-5 w-5" />
                </div>
                Material Balance
              </h3>

              {/* Coal, Bagasse, B-HY in grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Coal */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-3">Coal (MT)</h4>
                  <div className="space-y-3">
                    {[
                      { key: "coal_ob", label: "Opening Balance" },
                      { key: "coal_rec", label: "Received" },
                      { key: "coal_cons", label: "Consumed" },
                      { key: "coal_cb", label: "Closing Balance" },
                    ].map((field) => (
                      <div key={field.key} className="space-y-1">
                        <Label className="text-xs font-medium">
                          {field.label}
                        </Label>
                        <div className="h-10 px-2 py-1 border border-gray-300 rounded bg-white flex items-center text-sm font-semibold">
                          {parseFloat(getValue(field.key) || 0).toFixed(3)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bagasse */}
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-3">
                    Bagasse (MT)
                  </h4>
                  <div className="space-y-3">
                    {[
                      { key: "bagasse_ob", label: "Opening Balance" },
                      { key: "bagasse_rec", label: "Received" },
                      { key: "bagasse_cons", label: "Consumed" },
                      { key: "bagasse_cb", label: "Closing Balance" },
                    ].map((field) => (
                      <div key={field.key} className="space-y-1">
                        <Label className="text-xs font-medium">
                          {field.label}
                        </Label>
                        <div className="h-10 px-2 py-1 border border-green-300 rounded bg-white flex items-center text-sm font-semibold">
                          {parseFloat(getValue(field.key) || 0).toFixed(3)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* B-HY */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-3">B-HY (MT)</h4>
                  <div className="space-y-3">
                    {[
                      { key: "bhy_ob", label: "Opening Balance" },
                      { key: "bhy_rec", label: "Received" },
                      { key: "bhy_cons", label: "Consumed" },
                      { key: "bhy_cb", label: "Closing Balance" },
                    ].map((field) => (
                      <div key={field.key} className="space-y-1">
                        <Label className="text-xs font-medium">
                          {field.label}
                        </Label>
                        <div className="h-10 px-2 py-1 border border-blue-300 rounded bg-white flex items-center text-sm font-semibold">
                          {parseFloat(getValue(field.key) || 0).toFixed(3)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Boiler & Power Details - Same as Entry Form */}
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
                  {[
                    { key: "boiler_steam_gen", label: "Steam Generation" },
                    { key: "boiler_slop_cons", label: "Slop Consumption" },
                    {
                      key: "boiler_feed_water_cons",
                      label: "Feed Water Consumption",
                    },
                  ].map((field) => (
                    <div key={field.key} className="space-y-2">
                      <Label className="text-sm font-medium text-red-700">
                        {field.label}
                      </Label>
                      <div className="h-12 px-3 py-2 border border-red-300 rounded bg-white flex items-center text-lg font-semibold">
                        {parseFloat(getValue(field.key) || 0).toFixed(3)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Power Details with auto-calculated In House Consumption - Same as Entry Form */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                <h3 className="text-lg font-semibold mb-4 text-blue-800 flex items-center gap-2">
                  <div className="p-2 bg-blue-200 rounded-lg">
                    <Gauge className="h-4 w-4" />
                  </div>
                  Power Details
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { key: "power_gen", label: "Power Generation" },
                    {
                      key: "power_from_dist_to_sugar",
                      label: "From Dist to Sugar",
                    },
                    {
                      key: "power_from_sugar_to_dist",
                      label: "From Sugar to Dist",
                    },
                    { key: "power_from_keb", label: "From KEB" },
                  ].map((field) => (
                    <div key={field.key} className="space-y-2">
                      <Label className="text-sm font-medium text-blue-700">
                        {field.label}
                      </Label>
                      <div className="h-12 px-3 py-2 border border-blue-300 rounded bg-white flex items-center text-lg font-semibold">
                        {parseFloat(getValue(field.key) || 0).toFixed(3)}
                      </div>
                    </div>
                  ))}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-blue-700">
                      In House Consumption (Auto-Calculated)
                    </Label>
                    <div className="h-12 px-3 py-2 border border-green-300 rounded bg-green-50 flex items-center text-lg font-semibold">
                      {calculateInHouseConsumption().toFixed(3)}
                    </div>
                    <div className="text-xs text-blue-600 mt-1 p-2 bg-blue-50 rounded">
                      Power Gen + From Dist to Sugar + From Sugar to Dist + From
                      KEB
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons - Same as Entry Form */}
        <div className="flex justify-end gap-4 pt-8">
          <FormLayoutPDFGenerator data={entry} date={entry.date} />
          <UnifiedPDFExport
            data={entry}
            date={entry.date}
            variant="default"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xl px-8 py-3 text-lg font-semibold"
          />
        </div>
      </div>
    </div>
  );
};
