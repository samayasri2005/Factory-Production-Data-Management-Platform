import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  User,
  Activity,
  Zap,
  Droplets,
  Factory,
  Fuel,
  Plus,
  Eye,
  FileText,
  Calculator,
  Clock,
  BarChart3,
  Gauge,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { useProductionData } from "@/hooks/useProductionData";
import { useAuth } from "@/hooks/useAuth";

interface MetricCardProps {
  title: string;
  value: number;
  unit?: string;
  trend?: "up" | "down" | "neutral";
  isCalculated?: boolean;
}

const MetricCard = ({
  title,
  value,
  unit = "",
  trend,
  isCalculated,
}: MetricCardProps) => {
  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-3 w-3 md:h-4 md:w-4 text-green-500" />;
      case "down":
        return <TrendingDown className="h-3 w-3 md:h-4 md:w-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <Card
      className={`shadow-sm hover:shadow-md transition-shadow ${isCalculated ? "bg-blue-50 border-blue-200" : ""}`}
    >
      <CardHeader className="pb-1 md:pb-2 p-2 md:p-4">
        <CardTitle className="text-xs md:text-sm font-medium text-gray-600 flex items-center gap-1 md:gap-2">
          <span className="truncate">{title}</span>
          {isCalculated && (
            <Calculator className="h-2 w-2 md:h-3 md:w-3 text-blue-500 flex-shrink-0" />
          )}
          {getTrendIcon()}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-2 md:p-4 pt-0">
        <div className="text-sm md:text-xl font-bold">
          {value.toLocaleString()} {unit}
        </div>
      </CardContent>
    </Card>
  );
};

interface DashboardOverviewProps {
  onNavigate?: (tab: string) => void;
}

export const DashboardOverview = ({ onNavigate }: DashboardOverviewProps) => {
  const { entries } = useProductionData();
  const { user } = useAuth();

  // Get latest entry (most recent data) instead of default values
  const latestData = entries.length > 0 ? entries[0] : null;

  return (
    <div className="space-y-3 p-2 md:p-3">
      {/* User Welcome & Status */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border-l-4 border-blue-500 shadow-sm">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            <span className="text-lg font-medium text-gray-800">
              Welcome, {user?.email?.split("@")[0] || "User"}!
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            {latestData
              ? `Latest data from ${latestData.date}`
              : "No production data available yet. Add your first entry to see metrics here."}
          </p>
        </div>

        {/* System Status */}
        <Card className="border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-5 w-5" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-xl font-bold text-green-600">
                  {entries.length}
                </div>
                <div className="text-xs text-gray-600">Total Entries</div>
              </div>
              <div>
                <div className="text-xl font-bold text-blue-600">Live</div>
                <div className="text-xs text-gray-600">Data Status</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      {onNavigate && (
        <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Clock className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button
                onClick={() => onNavigate("entry")}
                variant="secondary"
                className="flex items-center gap-2 bg-white/20 text-white hover:bg-white/30 border-white/30"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add Data</span>
              </Button>
              <Button
                onClick={() => onNavigate("view")}
                variant="secondary"
                className="flex items-center gap-2 bg-white/20 text-white hover:bg-white/30 border-white/30"
              >
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">View Entries</span>
              </Button>
              <Button
                onClick={() => onNavigate("analysis")}
                variant="secondary"
                className="flex items-center gap-2 bg-white/20 text-white hover:bg-white/30 border-white/30"
              >
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline">Analysis</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {latestData ? (
        <>
          {/* Production Summary Table - Important for Dashboard */}
          <Card className="bg-gradient-to-r from-rose-50 to-pink-50 border-rose-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-rose-800">
                <Factory className="h-5 w-5" />
                Production Summary Table
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <div className="min-w-full">
                {/* Desktop table header only */}
                <div className="hidden md:grid grid-cols-5 gap-2 mb-2 p-2 bg-gray-100 rounded-lg text-sm font-semibold">
                  <div>Product</div>
                  <div className="text-center">YTD PROD</div>
                  <div className="text-center">STOCK</div>
                  <div className="text-center">MONTH PRODN</div>
                  <div className="text-center">SALES</div>
                </div>

                {/* Mobile-optimized data rows */}
                {[
                  {
                    key: "ena",
                    label: "ENA",
                    ytd: latestData.ena_ytd_prod,
                    stock: latestData.ena_stock,
                    month: latestData.ena_month_prodn,
                    sales: latestData.ena_sales,
                  },
                  {
                    key: "cEth",
                    label: "C-ETH",
                    ytd: latestData.c_eth_ytd_prod,
                    stock: latestData.c_eth_stock,
                    month: latestData.c_eth_month_prodn,
                    sales: latestData.c_eth_sales,
                  },
                  {
                    key: "is",
                    label: "IS",
                    ytd: latestData.is_ytd_prod,
                    stock: latestData.is_stock,
                    month: latestData.is_month_prodn,
                    sales: latestData.is_sales,
                  },
                  {
                    key: "sEth",
                    label: "S-ETH",
                    ytd: latestData.s_eth_ytd_prod,
                    stock: latestData.s_eth_stock,
                    month: latestData.s_eth_month_prodn,
                    sales: latestData.s_eth_sales,
                  },
                  {
                    key: "bEth",
                    label: "B-ETH",
                    ytd: latestData.b_eth_ytd_prod,
                    stock: latestData.b_eth_stock,
                    month: latestData.b_eth_month_prodn,
                    sales: latestData.b_eth_sales,
                  },
                ].map((product) => (
                  <div key={product.key} className="mb-2">
                    {/* Mobile stack layout */}
                    <div className="md:hidden bg-white border rounded-lg p-3">
                      <div className="font-bold text-center mb-2 text-sm">
                        {product.label}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="text-center">
                          <div className="text-gray-600">YTD PROD</div>
                          <div className="font-semibold">
                            {Math.round(Number(product.ytd) || 0)}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-gray-600">STOCK</div>
                          <div className="font-semibold">
                            {Math.round(Number(product.stock) || 0)}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-gray-600">MONTH PRODN</div>
                          <div className="font-semibold">
                            {Math.round(Number(product.month) || 0)}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-gray-600">SALES</div>
                          <div className="font-semibold">
                            {Math.round(Number(product.sales) || 0)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Desktop grid layout */}
                    <div className="hidden md:grid grid-cols-5 gap-2 p-2 border rounded-lg">
                      <div className="flex items-center font-medium text-sm">
                        {product.label}
                      </div>
                      <div className="text-center text-sm font-semibold">
                        {Math.round(Number(product.ytd) || 0)}
                      </div>
                      <div className="text-center text-sm font-semibold">
                        {Math.round(Number(product.stock) || 0)}
                      </div>
                      <div className="text-center text-sm font-semibold">
                        {Math.round(Number(product.month) || 0)}
                      </div>
                      <div className="text-center text-sm font-semibold">
                        {Math.round(Number(product.sales) || 0)}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Totals Row */}
                <div className="mt-4 p-2 bg-green-50 border-2 border-green-200 rounded-lg">
                  <div className="md:hidden text-center">
                    <div className="font-bold text-green-800 mb-2">TOTALS</div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="text-center">
                        <div className="text-gray-600">YTD PROD</div>
                        <div className="font-bold text-green-800">
                          {Math.round(
                            (Number(latestData.ena_ytd_prod) || 0) +
                              (Number(latestData.c_eth_ytd_prod) || 0) +
                              (Number(latestData.is_ytd_prod) || 0) +
                              (Number(latestData.s_eth_ytd_prod) || 0) +
                              (Number(latestData.b_eth_ytd_prod) || 0),
                          )}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-gray-600">STOCK</div>
                        <div className="font-bold text-green-800">
                          {Math.round(
                            (Number(latestData.ena_stock) || 0) +
                              (Number(latestData.c_eth_stock) || 0) +
                              (Number(latestData.is_stock) || 0) +
                              (Number(latestData.s_eth_stock) || 0) +
                              (Number(latestData.b_eth_stock) || 0),
                          )}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-gray-600">MONTH PRODN</div>
                        <div className="font-bold text-green-800">
                          {Math.round(
                            (Number(latestData.ena_month_prodn) || 0) +
                              (Number(latestData.c_eth_month_prodn) || 0) +
                              (Number(latestData.is_month_prodn) || 0) +
                              (Number(latestData.s_eth_month_prodn) || 0) +
                              (Number(latestData.b_eth_month_prodn) || 0),
                          )}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-gray-600">SALES</div>
                        <div className="font-bold text-green-800">
                          {Math.round(
                            (Number(latestData.ena_sales) || 0) +
                              (Number(latestData.c_eth_sales) || 0) +
                              (Number(latestData.is_sales) || 0) +
                              (Number(latestData.s_eth_sales) || 0) +
                              (Number(latestData.b_eth_sales) || 0),
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="hidden md:grid grid-cols-5 gap-2">
                    <div className="font-bold text-green-800 text-sm">
                      TOTAL
                    </div>
                    <div className="text-center text-sm font-bold text-green-800">
                      {Math.round(
                        (Number(latestData.ena_ytd_prod) || 0) +
                          (Number(latestData.c_eth_ytd_prod) || 0) +
                          (Number(latestData.is_ytd_prod) || 0) +
                          (Number(latestData.s_eth_ytd_prod) || 0) +
                          (Number(latestData.b_eth_ytd_prod) || 0),
                      )}
                    </div>
                    <div className="text-center text-sm font-bold text-green-800">
                      {Math.round(
                        (Number(latestData.ena_stock) || 0) +
                          (Number(latestData.c_eth_stock) || 0) +
                          (Number(latestData.is_stock) || 0) +
                          (Number(latestData.s_eth_stock) || 0) +
                          (Number(latestData.b_eth_stock) || 0),
                      )}
                    </div>
                    <div className="text-center text-sm font-bold text-green-800">
                      {Math.round(
                        (Number(latestData.ena_month_prodn) || 0) +
                          (Number(latestData.c_eth_month_prodn) || 0) +
                          (Number(latestData.is_month_prodn) || 0) +
                          (Number(latestData.s_eth_month_prodn) || 0) +
                          (Number(latestData.b_eth_month_prodn) || 0),
                      )}
                    </div>
                    <div className="text-center text-sm font-bold text-green-800">
                      {Math.round(
                        (Number(latestData.ena_sales) || 0) +
                          (Number(latestData.c_eth_sales) || 0) +
                          (Number(latestData.is_sales) || 0) +
                          (Number(latestData.s_eth_sales) || 0) +
                          (Number(latestData.b_eth_sales) || 0),
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Key Performance Summary */}
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Key Performance Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 md:gap-4 grid-cols-2 md:grid-cols-4">
                <div className="text-center p-3 md:p-4 bg-blue-50 rounded-lg">
                  <div className="text-lg md:text-2xl font-bold text-blue-600">
                    {(
                      (Number(latestData?.production_ena) || 0) +
                      (Number(latestData?.production_is) || 0) +
                      (Number(latestData?.production_eth) || 0)
                    ).toFixed(1)}
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">
                    Total Production (BL)
                  </div>
                </div>
                <div className="text-center p-3 md:p-4 bg-green-50 rounded-lg">
                  <div className="text-lg md:text-2xl font-bold text-green-600">
                    {Number(latestData?.production_yield) || 0}%
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">Yield</div>
                </div>
                <div className="text-center p-3 md:p-4 bg-amber-50 rounded-lg">
                  <div className="text-lg md:text-2xl font-bold text-amber-600">
                    {Number(latestData?.power_gen) || 0} MW
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">
                    Power Generation
                  </div>
                </div>
                <div className="text-center p-3 md:p-4 bg-purple-50 rounded-lg">
                  <div className="text-lg md:text-2xl font-bold text-purple-600">
                    {Number(latestData?.fermenter_total)
                      ?.toString()
                      .slice(0, 6) || 0}
                  </div>
                  <div className="text-xs md:text-sm text-gray-600">
                    Fermenter Total
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Production Overview Section */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Factory className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold tracking-tight text-gray-800">
                Production Overview
              </h2>
            </div>
            <div className="grid gap-2 md:gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              <MetricCard
                title="ENA Production"
                value={Number(latestData?.production_ena) || 0}
                unit="BL"
              />
              <MetricCard
                title="IS Production"
                value={Number(latestData?.production_is) || 0}
                unit="BL"
              />
              <MetricCard
                title="ETH Production"
                value={Number(latestData?.production_eth) || 0}
                unit="BL"
              />
              <MetricCard
                title="Alcohol Production"
                value={Number(latestData?.production_alcohol) || 0}
                unit="BL"
              />
              <MetricCard
                title="Production Yield"
                value={Number(latestData?.production_yield) || 0}
                unit="%"
                isCalculated={true}
              />
              <MetricCard
                title="Wash Distilled"
                value={Number(latestData?.production_wash_dist) || 0}
                unit="KL"
                isCalculated={true}
              />
              <MetricCard
                title="FE (Fermentation Efficiency)"
                value={Number(latestData?.production_fe) || 0}
                unit=""
              />
              <MetricCard
                title="DE (Distillation Efficiency)"
                value={Number(latestData?.production_de) || 0}
                unit=""
              />
            </div>
          </div>

          {/* Tanks Section - Integrated Tank Levels */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Droplets className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold tracking-tight text-gray-800">
                Tanks Overview
              </h2>
            </div>

            {/* Molasses Tanks - Final Values */}
            <div className="mb-4">
              <h3 className="text-md font-semibold text-gray-700 mb-2">
                Molasses Tanks (Final Values)
              </h3>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                  title="Tank 1 Final"
                  value={Number(latestData?.molasses_storage_tank1) || 0}
                  unit="MT"
                  isCalculated={true}
                />
                <MetricCard
                  title="Tank 2 Final"
                  value={Number(latestData?.molasses_storage_tank2) || 0}
                  unit="MT"
                  isCalculated={true}
                />
                <MetricCard
                  title="Total Storage"
                  value={
                    (Number(latestData?.molasses_storage_tank1) || 0) +
                    (Number(latestData?.molasses_storage_tank2) || 0)
                  }
                  unit="MT"
                  isCalculated={true}
                />
                <MetricCard
                  title="Day Tank"
                  value={Number(latestData?.molasses_day_tank) || 0}
                  unit="MT"
                  isCalculated={true}
                />
              </div>
            </div>

            {/* Position & Fermenter Levels */}
            <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2">
              <div>
                <h3 className="text-md font-semibold text-gray-700 mb-2">
                  Position Levels
                </h3>
                <div className="grid gap-2 md:gap-3 grid-cols-2 md:grid-cols-3">
                  <MetricCard
                    title="CV-1"
                    value={Number(latestData?.cv1) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="CV-2"
                    value={Number(latestData?.cv2) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="CV-3"
                    value={Number(latestData?.cv3) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="PF-1"
                    value={Number(latestData?.pf1) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="PF-2"
                    value={Number(latestData?.pf2) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="PF-3"
                    value={Number(latestData?.pf3) || 0}
                    unit="m"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-md font-semibold text-gray-700 mb-2">
                  Fermenter Levels
                </h3>
                <div className="grid gap-2 md:gap-3 grid-cols-2 md:grid-cols-3">
                  <MetricCard
                    title="F-1"
                    value={Number(latestData?.f1) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="F-2"
                    value={Number(latestData?.f2) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="F-3"
                    value={Number(latestData?.f3) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="F-4"
                    value={Number(latestData?.f4) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="F-5"
                    value={Number(latestData?.f5) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="F-6"
                    value={Number(latestData?.f6) || 0}
                    unit="m"
                  />
                  <MetricCard
                    title="WHT"
                    value={Number(latestData?.wht) || 0}
                    unit="m"
                  />
                </div>
              </div>
            </div>

            {/* Water Treatment Tanks */}
            <div className="mt-4">
              <h3 className="text-md font-semibold text-gray-700 mb-2">
                Water Treatment Tanks
              </h3>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                  title="Raw Water Tank"
                  value={Number(latestData?.raw_water_tank1) || 0}
                  unit="KL"
                />
                <MetricCard
                  title="DM Water Tank"
                  value={Number(latestData?.dm_water_tank1) || 0}
                  unit="KL"
                />
                <MetricCard
                  title="Filter Water"
                  value={Number(latestData?.filter_water) || 0}
                  unit="KL"
                />
                <MetricCard
                  title="Soft Water"
                  value={Number(latestData?.soft_water) || 0}
                  unit="KL"
                />
              </div>
            </div>
          </div>

          {/* Material Balance - CB Values Only */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Fuel className="h-5 w-5 text-amber-600" />
              <h2 className="text-lg font-bold tracking-tight text-gray-800">
                Material Balance Summary (CB Values)
              </h2>
            </div>
            <div className="grid gap-2 md:gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              <MetricCard
                title="Coal CB"
                value={Number(latestData?.coal_cb) || 0}
                unit="MT"
                isCalculated={true}
              />
              <MetricCard
                title="Bagasse CB"
                value={Number(latestData?.bagasse_cb) || 0}
                unit="MT"
                isCalculated={true}
              />
              <MetricCard
                title="B-HY CB"
                value={Number(latestData?.bhy_cb) || 0}
                unit="MT"
                isCalculated={true}
              />
              <MetricCard
                title="Total Fuel Balance"
                value={
                  (Number(latestData?.coal_cb) || 0) +
                  (Number(latestData?.bagasse_cb) || 0) +
                  (Number(latestData?.bhy_cb) || 0)
                }
                unit="MT"
                isCalculated={true}
              />
            </div>
          </div>

          {/* Power & Utilities */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Zap className="h-5 w-5 text-yellow-600" />
              <h2 className="text-lg font-bold tracking-tight text-gray-800">
                Power & Utilities
              </h2>
            </div>
            <div className="grid gap-2 md:gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              <MetricCard
                title="Power Generation"
                value={Number(latestData?.power_gen) || 0}
                unit="MW"
              />
              <MetricCard
                title="In-House Consumption"
                value={Number(latestData?.power_in_house_cons) || 0}
                unit="MW"
                isCalculated={true}
              />
              <MetricCard
                title="Steam Generation"
                value={Number(latestData?.boiler_steam_gen) || 0}
                unit="TPH"
              />
              <MetricCard
                title="Slop Consumption"
                value={Number(latestData?.boiler_slop_cons) || 0}
                unit="KL"
              />
            </div>
          </div>

          {/* Fermenter Performance */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Activity className="h-5 w-5 text-green-600" />
              <h2 className="text-lg font-bold tracking-tight text-gray-800">
                Fermenter Performance (Calculated Results)
              </h2>
            </div>
            <div className="grid gap-2 md:gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              <MetricCard
                title="F1 Result"
                value={Number(latestData?.fermenter_f1_result) || 0}
                unit=""
                isCalculated={true}
              />
              <MetricCard
                title="F2 Result"
                value={Number(latestData?.fermenter_f2_result) || 0}
                unit=""
                isCalculated={true}
              />
              <MetricCard
                title="Total Fermenter (6-digit)"
                value={
                  Number(latestData?.fermenter_total)?.toString().slice(0, 6) ||
                  0
                }
                unit=""
                isCalculated={true}
              />
              <MetricCard
                title="Position Output"
                value={Number(latestData?.position_levels_final_output) || 0}
                unit=""
                isCalculated={true}
              />
            </div>
          </div>

          {/* Sugar Factory Status */}
          {(latestData?.sugar_factory_on_date ||
            latestData?.sugar_factory_to_date) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Factory className="h-5 w-5 text-purple-600" />
                  Sugar Factory Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <div className="text-sm text-gray-600">On Date</div>
                    <div className="text-lg font-semibold">
                      {Number(latestData?.sugar_factory_on_date) || 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">To Date</div>
                    <div className="text-lg font-semibold">
                      {Number(latestData?.sugar_factory_to_date) || 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Balance</div>
                    <div className="text-lg font-semibold">
                      {Number(latestData?.sugar_factory_balance) || 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Base Value</div>
                    <div className="text-lg font-semibold">
                      {Number(latestData?.sugar_factory_base_value) || 9000}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card className="shadow-sm">
          <CardContent className="p-6 text-center">
            <p className="text-gray-500 mb-4">
              No production data available yet.
            </p>
            <p className="text-sm text-gray-400">
              Add your first production entry to see detailed metrics and
              analytics here.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
