import React, { useCallback, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calculator } from "lucide-react";
import { ProductionData } from "@/types/production";

interface ProductionDetailsSectionProps {
  formData: Partial<ProductionData>;
  onUpdate: (field: string, value: any) => void;
}

export const ProductionDetailsSection = React.memo(
  ({ formData, onUpdate }: ProductionDetailsSectionProps) => {
    const handleProductionDetailsChange = useCallback(
      (field: string, value: any) => {
        onUpdate("productionDetails", {
          ...formData.productionDetails,
          [field]: value,
        });
      },
      [onUpdate, formData.productionDetails],
    );

    const handleInputFocus = useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        if (
          e.target.value === "0" ||
          e.target.value === "0.00" ||
          e.target.value === "0.000"
        ) {
          e.target.select();
        }
      },
      [],
    );

    return (
      <Card>
        <CardHeader>
          <CardTitle>Production Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="prodEna">ENA</Label>
              <Input
                id="prodEna"
                type="number"
                value={formData.productionDetails?.ena || ""}
                placeholder="0"
                onFocus={handleInputFocus}
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "ena",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
            <div>
              <Label htmlFor="prodIs">IS</Label>
              <Input
                id="prodIs"
                type="number"
                value={formData.productionDetails?.is || ""}
                placeholder="0"
                onFocus={handleInputFocus}
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "is",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
            <div>
              <Label htmlFor="ethType">ETH Type</Label>
              <Select
                value={formData.productionDetails?.ethType || ""}
                onValueChange={(value: "C-ETH" | "S-ETH" | "B-ETH") =>
                  handleProductionDetailsChange("ethType", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select ETH Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="C-ETH">C-ETH</SelectItem>
                  <SelectItem value="S-ETH">S-ETH</SelectItem>
                  <SelectItem value="B-ETH">B-ETH</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="ethValue">ETH Value</Label>
              <Input
                id="ethValue"
                type="number"
                value={formData.productionDetails?.ethValue || ""}
                placeholder="0"
                onFocus={handleInputFocus}
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "ethValue",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
            <div>
              <Label htmlFor="prodBhMol">BH MOL</Label>
              <Input
                id="prodBhMol"
                type="number"
                value={formData.productionDetails?.bhMol || ""}
                placeholder="0"
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "bhMol",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
            <div>
              <Label htmlFor="prodChMol">CH MOL</Label>
              <Input
                id="prodChMol"
                type="number"
                value={formData.productionDetails?.chMol || ""}
                placeholder="0"
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "chMol",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
            <div>
              <Label htmlFor="prodSyMol">SY MOL</Label>
              <Input
                id="prodSyMol"
                type="number"
                value={formData.productionDetails?.syMol || ""}
                placeholder="0"
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "syMol",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
            <div>
              <Label htmlFor="prodAlcohol">Alcohol</Label>
              <Input
                id="prodAlcohol"
                type="number"
                value={formData.productionDetails?.alcohol || ""}
                placeholder="0"
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "alcohol",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
            <div>
              <Label htmlFor="prodYield">Yield (Auto-calculated)</Label>
              <div className="relative">
                <Input
                  id="prodYield"
                  type="number"
                  step="0.001"
                  value={parseFloat(
                    (formData.productionDetails?.["yield"] || 0).toFixed(3),
                  )}
                  disabled
                  className="bg-blue-50 border-blue-200"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <Calculator className="h-4 w-4 text-blue-500" />
                </div>
              </div>
              <div className="text-xs text-blue-600 mt-1">
                Formula: (ENA + IS + ETH) ÷ (BH MOL + CH MOL + SY MOL)
              </div>
            </div>
            <div>
              <Label htmlFor="prodWashDist">Wash Dist (Auto-calculated)</Label>
              <div className="relative">
                <Input
                  id="prodWashDist"
                  type="text"
                  value={Math.floor(formData.productionDetails?.washDist || 0)
                    .toString()
                    .slice(0, 3)}
                  disabled
                  className="bg-blue-50 border-blue-200"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <Calculator className="h-4 w-4 text-blue-500" />
                </div>
              </div>
              <div className="text-xs text-blue-600 mt-1">
                Formula: ((ENA + IS + ETH) ÷ ALCOHOL) × 100
              </div>
            </div>
            <div>
              <Label htmlFor="prodFe">FE</Label>
              <Input
                id="prodFe"
                type="number"
                value={formData.productionDetails?.fe || ""}
                placeholder="0"
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "fe",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
            <div>
              <Label htmlFor="prodDe">DE</Label>
              <Input
                id="prodDe"
                type="number"
                value={formData.productionDetails?.de || ""}
                placeholder="0"
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "de",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
            <div>
              <Label htmlFor="prodTrsPercent">TRS %</Label>
              <Input
                id="prodTrsPercent"
                type="number"
                value={formData.productionDetails?.trsPercent || ""}
                placeholder="0"
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "trsPercent",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
            <div>
              <Label htmlFor="prodFsPercent">FS %</Label>
              <Input
                id="prodFsPercent"
                type="number"
                value={formData.productionDetails?.fsPercent || ""}
                placeholder="0"
                onChange={(e) =>
                  handleProductionDetailsChange(
                    "fsPercent",
                    parseFloat(e.target.value) || 0,
                  )
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  },
);
