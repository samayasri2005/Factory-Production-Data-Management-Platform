import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProductionData } from "@/types/production";

interface SalesSectionProps {
  formData: Partial<ProductionData>;
  onUpdate: (field: string, value: any) => void;
}

export const SalesSection = ({ formData, onUpdate }: SalesSectionProps) => {
  const handleSalesChange = (field: string, value: number) => {
    onUpdate("sales", {
      ...((formData.sales || {}) as any),
      [field]: value,
    });
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Sales</h3>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <Label htmlFor="salesEna">ENA Sales</Label>
          <Input
            id="salesEna"
            type="number"
            step="0.01"
            value={formData.sales?.enaSales || ""}
            placeholder="0"
            onChange={(e) =>
              handleSalesChange("enaSales", parseFloat(e.target.value) || 0)
            }
          />
        </div>
        <div>
          <Label htmlFor="salesCEth">C-ETH Sales</Label>
          <Input
            id="salesCEth"
            type="number"
            step="0.01"
            value={formData.sales?.cEthSales || ""}
            placeholder="0"
            onChange={(e) =>
              handleSalesChange("cEthSales", parseFloat(e.target.value) || 0)
            }
          />
        </div>
        <div>
          <Label htmlFor="salesIs">IS Sales</Label>
          <Input
            id="salesIs"
            type="number"
            step="0.01"
            value={formData.sales?.isSales || ""}
            placeholder="0"
            onChange={(e) =>
              handleSalesChange("isSales", parseFloat(e.target.value) || 0)
            }
          />
        </div>
        <div>
          <Label htmlFor="salesSEth">S-ETH Sales</Label>
          <Input
            id="salesSEth"
            type="number"
            step="0.01"
            value={formData.sales?.sEthSales || ""}
            placeholder="0"
            onChange={(e) =>
              handleSalesChange("sEthSales", parseFloat(e.target.value) || 0)
            }
          />
        </div>
        <div>
          <Label htmlFor="salesBEth">B-ETH Sales</Label>
          <Input
            id="salesBEth"
            type="number"
            step="0.01"
            value={formData.sales?.bEthSales || ""}
            placeholder="0"
            onChange={(e) =>
              handleSalesChange("bEthSales", parseFloat(e.target.value) || 0)
            }
          />
        </div>
      </div>
    </div>
  );
};
