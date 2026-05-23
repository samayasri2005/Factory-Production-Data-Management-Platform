import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import React, { useState } from "react";
import { CalendarIcon } from "lucide-react";
import { format, subDays } from "date-fns";
import { useProductionData } from "@/hooks/useProductionData";

export const HistoricalAnalysis = () => {
  const { entries } = useProductionData();
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: subDays(new Date(), 7),
    to: new Date(),
  });

  // Filter data based on date range with comprehensive metrics
  const filteredData = entries
    .filter((entry) => {
      const entryDate = new Date(entry.date);
      return entryDate >= dateRange.from && entryDate <= dateRange.to;
    })
    .reverse() // Show chronological order
    .map((entry) => ({
      date: format(new Date(entry.date), "MMM dd"),
      ENA: entry.production_ena || 0,
      IS: entry.production_is || 0,
      ETH: entry.production_eth || 0,
      Alcohol: entry.production_alcohol || 0,
      Yield: entry.production_yield || 0,
      FE: entry.production_fe || 0,
      DE: entry.production_de || 0,
      Power: entry.power_gen || 0,
      Steam: entry.boiler_steam_gen || 0,
      InHouseCons: entry.power_in_house_cons || 0,
      CoalBalance: entry.coal_cb || 0,
      BagasseBalance: entry.bagasse_cb || 0,
      FermenterTotal: Math.round((entry.fermenter_total || 0) / 1000), // Convert to thousands
      MolassesT1: entry.molasses_storage_tank1 || 0,
      MolassesT2: entry.molasses_storage_tank2 || 0,
      TotalSales:
        (entry.sales_ena || 0) +
        (entry.sales_c_eth || 0) +
        (entry.sales_is || 0) +
        (entry.sales_s_eth || 0) +
        (entry.sales_b_eth || 0),
      TRSPercent: entry.production_trs_percent || 0,
      FSPercent: entry.production_fs_percent || 0,
      WashDist: entry.production_wash_dist || 0,
    }));

  const setQuickRange = (days: number) => {
    setDateRange({
      from: subDays(new Date(), days),
      to: new Date(),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">
          Historical Analysis
        </h2>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setQuickRange(7)}>
            Last 7 Days
          </Button>
          <Button variant="outline" size="sm" onClick={() => setQuickRange(30)}>
            Last Month
          </Button>
          <Button variant="outline" size="sm" onClick={() => setQuickRange(90)}>
            Last 3 Months
          </Button>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <CalendarIcon className="mr-2 h-4 w-4" />
                Custom Range
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="range"
                selected={{ from: dateRange.from, to: dateRange.to }}
                onSelect={(range) => {
                  if (range?.from && range?.to) {
                    setDateRange({ from: range.from, to: range.to });
                  }
                }}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Period Summary Statistics - Moved to Top */}
      <Card>
        <CardHeader>
          <CardTitle>Period Summary Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4 lg:grid-cols-6">
            <div className="text-center p-3 md:p-4 bg-blue-50 rounded-lg">
              <div className="text-base md:text-lg font-bold text-blue-600">
                {filteredData
                  .reduce((sum, entry) => sum + entry.ENA, 0)
                  .toFixed(1)}
              </div>
              <div className="text-xs text-gray-600">Total ENA (BL)</div>
            </div>
            <div className="text-center p-3 md:p-4 bg-green-50 rounded-lg">
              <div className="text-base md:text-lg font-bold text-green-600">
                {filteredData
                  .reduce((sum, entry) => sum + entry.IS, 0)
                  .toFixed(1)}
              </div>
              <div className="text-xs text-gray-600">Total IS (BL)</div>
            </div>
            <div className="text-center p-3 md:p-4 bg-amber-50 rounded-lg">
              <div className="text-base md:text-lg font-bold text-amber-600">
                {filteredData
                  .reduce((sum, entry) => sum + entry.ETH, 0)
                  .toFixed(1)}
              </div>
              <div className="text-xs text-gray-600">Total ETH (BL)</div>
            </div>
            <div className="text-center p-3 md:p-4 bg-purple-50 rounded-lg">
              <div className="text-base md:text-lg font-bold text-purple-600">
                {filteredData.length > 0
                  ? (
                      filteredData.reduce(
                        (sum, entry) => sum + entry.Yield,
                        0,
                      ) / filteredData.length
                    ).toFixed(1)
                  : 0}
                %
              </div>
              <div className="text-xs text-gray-600">Avg Yield</div>
            </div>
            <div className="text-center p-3 md:p-4 bg-cyan-50 rounded-lg">
              <div className="text-base md:text-lg font-bold text-cyan-600">
                {filteredData.length > 0
                  ? (
                      filteredData.reduce(
                        (sum, entry) => sum + entry.Power,
                        0,
                      ) / filteredData.length
                    ).toFixed(1)
                  : 0}
              </div>
              <div className="text-xs text-gray-600">Avg Power (MW)</div>
            </div>
            <div className="text-center p-3 md:p-4 bg-rose-50 rounded-lg">
              <div className="text-base md:text-lg font-bold text-rose-600">
                {filteredData
                  .reduce((sum, entry) => sum + entry.TotalSales, 0)
                  .toFixed(1)}
              </div>
              <div className="text-xs text-gray-600">Total Sales (BL)</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6">
        {/* Production Overview Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Production Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="ENA"
                    stroke="#8884d8"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="IS"
                    stroke="#82ca9d"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="ETH"
                    stroke="#ffc658"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="Alcohol"
                    stroke="#ff7300"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Efficiency Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="Yield"
                    stroke="#8884d8"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="FE"
                    stroke="#82ca9d"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="DE"
                    stroke="#ffc658"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="TRSPercent"
                    stroke="#ff7300"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Power & Utilities Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Power Generation vs Consumption</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Power" fill="#10b981" name="Generation (MW)" />
                  <Bar
                    dataKey="InHouseCons"
                    fill="#f59e0b"
                    name="In-House Consumption (MW)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Steam Generation & Wash Distillation</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="Steam"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    name="Steam (TPH)"
                  />
                  <Line
                    type="monotone"
                    dataKey="WashDist"
                    stroke="#ef4444"
                    strokeWidth={2}
                    name="Wash Dist (KL)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Materials & Performance Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Material Balances</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="CoalBalance" fill="#64748b" name="Coal (MT)" />
                  <Bar
                    dataKey="BagasseBalance"
                    fill="#f97316"
                    name="Bagasse (MT)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fermenter Performance & Molasses Storage</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="FermenterTotal"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    name="Fermenter Total (×1000)"
                  />
                  <Line
                    type="monotone"
                    dataKey="MolassesT1"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    name="Molasses T1 (MT)"
                  />
                  <Line
                    type="monotone"
                    dataKey="MolassesT2"
                    stroke="#84cc16"
                    strokeWidth={2}
                    name="Molasses T2 (MT)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Sales & Production Quality Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Total Sales Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="TotalSales"
                    fill="#ec4899"
                    name="Total Sales (BL)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quality Parameters (TRS & FS)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="TRSPercent"
                    stroke="#059669"
                    strokeWidth={2}
                    name="TRS %"
                  />
                  <Line
                    type="monotone"
                    dataKey="FSPercent"
                    stroke="#dc2626"
                    strokeWidth={2}
                    name="FS %"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
