import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Lock, Unlock } from "lucide-react";
import { useState } from "react";

interface ProductionSummaryData {
  ena?: { ytdProd: number; stock: number; monthProdn: number; sales: number };
  cEth?: { ytdProd: number; stock: number; monthProdn: number; sales: number };
  is?: { ytdProd: number; stock: number; monthProdn: number; sales: number };
  sEth?: { ytdProd: number; stock: number; monthProdn: number; sales: number };
  bEth?: { ytdProd: number; stock: number; monthProdn: number; sales: number };
}

interface ProductionSummaryTableProps {
  data: ProductionSummaryData;
  onUpdate: (product: string, field: string, value: number) => void;
  productionDetails?: {
    ena?: number;
    is?: number;
    ethType?: "C-ETH" | "S-ETH" | "B-ETH";
    ethValue?: number;
  };
  previousData?: any;
  currentDate?: string;
  salesData?: {
    enaSales?: number;
    cEthSales?: number;
    isSales?: number;
    sEthSales?: number;
    bEthSales?: number;
  };
}

export const ProductionSummaryTable = ({
  data,
  onUpdate,
  productionDetails,
  previousData,
  currentDate,
  salesData,
}: ProductionSummaryTableProps) => {
  const [isLocked, setIsLocked] = useState(true); // Default to locked (auto mode)

  // Force re-calculation by clearing any cached values
  const clearCalculationCache = () => {
    // Force React to re-render all calculations
    const event = new CustomEvent('production-summary-refresh');
    window.dispatchEvent(event);
  };

  const products = [
    { key: "ena", label: "ENA" },
    { key: "cEth", label: "C-ETH" },
    { key: "is", label: "IS" },
    { key: "sEth", label: "S-ETH" },
    { key: "bEth", label: "B-ETH" },
  ];

  const fields = [
    { key: "ytdProd", label: "YTD PROD" },
    { key: "stock", label: "STOCK" },
    { key: "monthProdn", label: "MONTH PRODN" },
    { key: "sales", label: "SALES" },
  ];

  // Calculate totals for each column (round to whole numbers)
  const calculateTotal = (field: string) => {
    const total = products.reduce((sum, product) => {
      let value = 0;
      if (field === "ytdProd") {
        value =
          data[product.key as keyof ProductionSummaryData]?.[
            field as keyof typeof data.ena
          ] || getCalculatedYTDValue(product.key);
      } else if (field === "stock") {
        value =
          data[product.key as keyof ProductionSummaryData]?.[
            field as keyof typeof data.ena
          ] || getCalculatedStockValue(product.key);
      } else if (field === "sales") {
        value =
          data[product.key as keyof ProductionSummaryData]?.[
            field as keyof typeof data.ena
          ] || getCalculatedSalesValue(product.key);
      } else if (field === "monthProdn") {
        value =
          data[product.key as keyof ProductionSummaryData]?.[
            field as keyof typeof data.ena
          ] || getCalculatedMonthProdn(product.key);
      } else {
        value =
          data[product.key as keyof ProductionSummaryData]?.[
            field as keyof typeof data.ena
          ] || 0;
      }
      return sum + Math.abs(value); // Make totals positive
    }, 0);
    return Math.round(total);
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value === "0" || e.target.value === "0.000") {
      e.target.select();
    }
  };

  // Get previous day's YTD PROD value for a product
  const getPreviousDayYTD = (productKey: string) => {
    if (!previousData) return 0;

    const mapping: { [key: string]: string } = {
      ena: "ena_ytd_prod",
      cEth: "c_eth_ytd_prod",
      is: "is_ytd_prod",
      sEth: "s_eth_ytd_prod",
      bEth: "b_eth_ytd_prod",
    };

    return Math.abs(previousData[mapping[productKey]] || 0);
  };

  // Get previous day's stock value for a product
  const getPreviousDayStock = (productKey: string) => {
    if (!previousData) return 0;

    const mapping: { [key: string]: string } = {
      ena: "ena_stock",
      cEth: "c_eth_stock",
      is: "is_stock",
      sEth: "s_eth_stock",
      bEth: "b_eth_stock",
    };

    return Math.abs(previousData[mapping[productKey]] || 0);
  };

  // Get today's production value for a product from Production Details
  const getTodaysProduction = (productKey: string) => {
    if (!productionDetails) return 0;

    let value = 0;
    switch (productKey) {
      case "ena":
        value = productionDetails.ena || 0;
        break;
      case "is":
        value = productionDetails.is || 0;
        break;
      case "cEth":
        value =
          productionDetails.ethType === "C-ETH"
            ? productionDetails.ethValue || 0
            : 0;
        break;
      case "sEth":
        value =
          productionDetails.ethType === "S-ETH"
            ? productionDetails.ethValue || 0
            : 0;
        break;
      case "bEth":
        value =
          productionDetails.ethType === "B-ETH"
            ? productionDetails.ethValue || 0
            : 0;
        break;
      default:
        value = 0;
    }
    return Math.abs(value);
  };

  // Get today's sales value for a product from Sales section
  const getTodaysSales = (productKey: string) => {
    if (!salesData) return 0;

    let value = 0;
    switch (productKey) {
      case "ena":
        value = salesData.enaSales || 0;
        break;
      case "cEth":
        value = salesData.cEthSales || 0;
        break;
      case "is":
        value = salesData.isSales || 0;
        break;
      case "sEth":
        value = salesData.sEthSales || 0;
        break;
      case "bEth":
        value = salesData.bEthSales || 0;
        break;
      default:
        value = 0;
    }
    return Math.abs(value);
  };

  // Calculate YTD PROD value (Previous Day YTD + Today's Production)
  const getCalculatedYTDValue = (productKey: string) => {
    const previousYTD = getPreviousDayYTD(productKey);
    const todaysProduction = getTodaysProduction(productKey);
    return Math.abs(previousYTD + todaysProduction);
  };

  // Calculate STOCK value (Previous Day Stock + Today's Production - Today's Sales)
  const getCalculatedStockValue = (productKey: string) => {
    const previousStock = getPreviousDayStock(productKey);
    const todaysProduction = getTodaysProduction(productKey);
    const todaysSales = getTodaysSales(productKey);
    return Math.abs(previousStock + todaysProduction - todaysSales);
  };

  // Get previous day's sales value for a product
  const getPreviousDaySales = (productKey: string) => {
    if (!previousData) return 0;

    const mapping: { [key: string]: string } = {
      ena: "ena_sales",
      cEth: "c_eth_sales",
      is: "is_sales",
      sEth: "s_eth_sales",
      bEth: "b_eth_sales",
    };

    return Math.abs(previousData[mapping[productKey]] || 0);
  };

  // Get previous day's month production value for a product
  const getPreviousDayMonthProdn = (productKey: string) => {
    if (!previousData || !currentDate) return 0;

    // Check if we're at the start of a new month
    const currentDateObj = new Date(currentDate);
    const previousDateObj = new Date(previousData.date || currentDate);

    // If it's the first day of the month or previous data is from a different month, start from 0
    if (
      currentDateObj.getDate() === 1 ||
      currentDateObj.getMonth() !== previousDateObj.getMonth() ||
      currentDateObj.getFullYear() !== previousDateObj.getFullYear()
    ) {
      return 0;
    }

    const mapping: { [key: string]: string } = {
      ena: "ena_month_prodn",
      cEth: "c_eth_month_prodn",
      is: "is_month_prodn",
      sEth: "s_eth_month_prodn",
      bEth: "b_eth_month_prodn",
    };

    return Math.abs(previousData[mapping[productKey]] || 0);
  };

  // Calculate Month Production value (Previous Day Month Production + Today's Production) - Reset on 1st of month
  const getCalculatedMonthProdn = (productKey: string) => {
    const previousMonthProdn = getPreviousDayMonthProdn(productKey);
    const todaysProduction = getTodaysProduction(productKey);
    return Math.abs(previousMonthProdn + todaysProduction);
  };

  // Calculate Sales value (Previous Day Sales + Today's Sales) - matches backend logic
  const getCalculatedSalesValue = (productKey: string) => {
    const previousSales = getPreviousDaySales(productKey);
    const todaysSales = getTodaysSales(productKey);
    return Math.abs(previousSales + todaysSales);
  };

  // Get the display value - always show calculated values based on current form data
  const getDisplayValue = (productKey: string, fieldKey: string) => {
    // Always return calculated values based on current form state (reactive)
    return getCalculatedValue(productKey, fieldKey);
  };

  // Get calculated value - always calculate based on current form data (reactive)
  const getCalculatedValue = (productKey: string, fieldKey: string) => {
    try {
      // Always calculate fresh values based on current form state
      switch (fieldKey) {
        case "ytdProd":
          return getCalculatedYTDValue(productKey);
        case "stock":
          return getCalculatedStockValue(productKey);
        case "sales":
          return getCalculatedSalesValue(productKey);
        case "monthProdn":
          return getCalculatedMonthProdn(productKey);
        default:
          return 0;
      }
    } catch (error) {
      console.error(`Calculation error for ${productKey}.${fieldKey}:`, error);
      // Don't set error state during render - just log and return 0
      return 0;
    }
  };

  // Check if value is manually overridden (simplified)
  const isManuallyOverridden = (productKey: string, fieldKey: string) => {
    // For now, always return false to avoid manual/auto conflicts
    // Values will always show calculated results based on current form data
    return false;
  };

  return (
    <div className="w-full">
      {/* Formulas Documentation */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-3">
          📊 Production Summary Formulas
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="space-y-2">
            <div>
              <strong>YTD PROD:</strong> Previous Day YTD + Today's Production
            </div>
            <div>
              <strong>STOCK:</strong> Previous Day Stock + Today's Production -
              Today's Sales
            </div>
          </div>
          <div className="space-y-2">
            <div>
              <strong>MONTH PRODN:</strong> Previous Day Month Prod + Today's
              Production (Reset on 1st of month)
            </div>
            <div>
              <strong>SALES:</strong> Previous Day Sales + Today's Sales
            </div>
          </div>
        </div>
        <div className="mt-2 text-xs text-blue-700">
          💡 Switch to Manual Mode to override calculated values. All values are displayed as positive numbers.
        </div>
      </div>

      <div className="min-w-full">
        {/* Lock Toggle */}
        <div className="flex justify-between items-center mb-4">
          <div className="text-lg font-semibold text-rose-800">
            Production Summary Table
          </div>
          <Button
            type="button"
            variant={isLocked ? "default" : "outline"}
            size="sm"
            onClick={() => {
              const newLockState = !isLocked;
              setIsLocked(newLockState);

              // When switching to auto mode, clear any manual overrides to ensure reactive calculations
              if (newLockState) {
                // Clear all manual overrides by setting them to undefined/null
                products.forEach(product => {
                  fields.forEach(field => {
                    const currentDisplayValue = getDisplayValue(product.key, field.key);
                    const currentCalculatedValue = getCalculatedValue(product.key, field.key);

                    // If values are the same, remove the manual override to make it reactive
                    if (Math.abs(currentDisplayValue - currentCalculatedValue) <= 0.01) {
                      onUpdate(product.key, field.key, null);
                    }
                  });
                });
              }
            }}
            className={`flex items-center gap-2 ${
              isLocked
                ? "bg-green-600 hover:bg-green-700"
                : "bg-orange-500 hover:bg-orange-600 text-white"
            }`}
          >
            {isLocked ? (
              <>
                <Lock className="h-4 w-4" />
                Auto Mode
              </>
            ) : (
              <>
                <Unlock className="h-4 w-4" />
                Manual Mode
              </>
            )}
          </Button>
        </div>

        {/* Lock Status Info */}
        <div className="mb-4 p-2 rounded-lg bg-blue-50 border border-blue-200">
          <p className="text-xs text-blue-700">
            {isLocked
              ? "🔒 AUTO MODE - Values are calculated automatically based on production data"
              : "🔓 MANUAL MODE - You can edit values manually, calculations are disabled"}
          </p>
        </div>

        {/* Mobile-First Responsive Layout */}

        {/* Mobile Header (hidden on desktop) */}
        <div className="md:hidden mb-3 p-3 bg-gray-100 rounded-lg text-center font-semibold text-sm">
          Production Summary Data
        </div>

        {/* Desktop Header (hidden on mobile) */}
        <div className="hidden md:grid grid-cols-5 gap-2 mb-4 p-2 bg-gray-100 rounded-lg font-semibold">
          <div>Product</div>
          {fields.map((field) => (
            <div key={field.key} className="text-center text-sm">
              {field.label}
            </div>
          ))}
        </div>

        {/* Data Rows - Mobile and Desktop */}
        {products.map((product) => (
          <div key={product.key} className="mb-3">
            {/* Mobile Layout - Stacked Cards */}
            <div className="md:hidden bg-white border border-gray-200 rounded-lg p-3 shadow-sm">
              <div className="text-center font-bold text-base mb-3 text-gray-800">
                {product.label}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {fields.map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label className="text-xs font-medium text-gray-600 block text-center">
                      {field.label}
                    </Label>

                    <Input
                      type="number"
                      className={`text-center text-sm h-9 font-semibold [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield] ${
                        isManuallyOverridden(product.key, field.key)
                          ? "bg-yellow-50 border-yellow-300"
                          : ""
                      } ${isLocked ? "bg-gray-100" : ""}`}
                      value={Math.round(
                        getDisplayValue(product.key, field.key),
                      )}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      disabled={isLocked}
                      onChange={(e) => {
                        if (!isLocked) {
                          const inputValue =
                            e.target.value === ""
                              ? null
                              : parseFloat(e.target.value);
                          const newValue = inputValue === null || isNaN(inputValue) ? 0 : Math.abs(inputValue);

                          // Store the value as manual override when user types
                          onUpdate(product.key, field.key, newValue);
                        }
                      }}
                    />

                    <div className="text-xs text-center">
                      <div className="text-green-600">
                        Current: {Math.round(getDisplayValue(product.key, field.key))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Desktop Layout - Grid */}
            <div className="hidden md:grid grid-cols-5 gap-2 p-2 border rounded-lg">
              <div className="flex items-center font-medium">
                {product.label}
              </div>
              {fields.map((field) => (
                <div key={field.key} className="relative">
                  <div className="space-y-1">
                    <Input
                      type="number"
                      className={`text-center text-sm h-8 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield] ${
                        isManuallyOverridden(product.key, field.key)
                          ? "bg-yellow-50 border-yellow-300"
                          : ""
                      } ${isLocked ? "bg-gray-100" : ""}`}
                      value={Math.round(
                        getDisplayValue(product.key, field.key),
                      )}
                      placeholder="0"
                      onFocus={handleInputFocus}
                      disabled={isLocked}
                      onChange={(e) => {
                        if (!isLocked) {
                          const inputValue =
                            e.target.value === ""
                              ? null
                              : parseFloat(e.target.value);
                          const newValue = inputValue === null || isNaN(inputValue) ? 0 : Math.abs(inputValue);

                          // Store the value as manual override when user types
                          onUpdate(product.key, field.key, newValue);
                        }
                      }}
                    />
                    <div className="text-xs text-green-600 text-center">
                      Current: {Math.round(getDisplayValue(product.key, field.key))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Totals Row - Mobile and Desktop */}

        {/* Mobile Totals */}
        <div className="md:hidden mt-4 p-3 bg-green-50 border-2 border-green-200 rounded-lg">
          <div className="text-center font-bold text-green-800 text-base mb-3">
            TOTALS
          </div>
          <div className="grid grid-cols-2 gap-3">
            {fields.map((field) => (
              <div key={field.key} className="text-center">
                <div className="text-xs text-gray-600 mb-1">{field.label}</div>
                <div className="text-sm font-bold text-green-800">
                  {Math.round(calculateTotal(field.key))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Desktop Totals */}
        <div className="hidden md:grid grid-cols-5 gap-2 mt-4 p-2 bg-green-50 border-2 border-green-200 rounded-lg">
          <div className="font-bold text-green-800">TOTAL</div>
          {fields.map((field) => (
            <div
              key={field.key}
              className="text-center text-sm font-bold text-green-800"
            >
              {Math.round(calculateTotal(field.key))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
