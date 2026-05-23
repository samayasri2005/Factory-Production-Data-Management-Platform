import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PositionLevelsData {
  f1: number;
  f2: number;
  f3: number;
  f4: number;
  f5: number;
  f6: number;
  wht: number;
}

interface PositionLevelsSectionProps {
  data: PositionLevelsData;
  onUpdate: (field: keyof PositionLevelsData, value: number) => void;
  previousData?: PositionLevelsData;
}

export const PositionLevelsSection = ({
  data,
  onUpdate,
  previousData,
}: PositionLevelsSectionProps) => {
  // Calculate final position output: ((F1 + F2 + F3 + F4 + F5 + F6 + WHT) × 43870) ÷ 2600
  const calculateFinalOutput = () => {
    const sum =
      data.f1 + data.f2 + data.f3 + data.f4 + data.f5 + data.f6 + data.wht;
    return (sum * 43870) / 2600;
  };

  const getCalculationSteps = () => {
    const sum =
      data.f1 + data.f2 + data.f3 + data.f4 + data.f5 + data.f6 + data.wht;
    const multiplied = sum * 43870;
    const final = multiplied / 2600;

    return {
      sum,
      multiplied,
      final,
    };
  };

  const fields: { key: keyof PositionLevelsData; label: string }[] = [
    { key: "f1", label: "F1" },
    { key: "f2", label: "F2" },
    { key: "f3", label: "F3" },
    { key: "f4", label: "F4" },
    { key: "f5", label: "F5" },
    { key: "f6", label: "F6" },
    { key: "wht", label: "WHT" },
  ];

  const steps = getCalculationSteps();

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">
        Position Levels (in meters)
      </h3>

      {/* Position Level Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {fields.map(({ key, label }) => {
          return (
            <div key={key} className="space-y-2">
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                type="number"
                step="0.01"
                value={data[key] || ""}
                placeholder="0"
                onFocus={(e) => {
                  if (e.target.value === "0" || e.target.value === "0.00") {
                    e.target.select();
                  }
                }}
                onChange={(e) => onUpdate(key, parseFloat(e.target.value) || 0)}
              />
            </div>
          );
        })}
      </div>

      {/* Final Position Output Calculation Box */}
      <div className="p-3 md:p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between space-y-3 md:space-y-0">
          {/* Final Result - Large and Prominent */}
          <div className="flex-1">
            <Label className="text-xs md:text-sm font-medium text-blue-700">
              Final Position Output
            </Label>
            <div className="text-xl md:text-3xl font-bold text-blue-800 mb-2">
              {calculateFinalOutput().toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
          </div>

          {/* Calculation Steps - Stacked on mobile, side by side on desktop */}
          <div className="flex-1 md:ml-6 text-xs text-blue-600 space-y-1">
            <div className="font-medium mb-1">Calculation Steps:</div>
            <div>Sum = {steps.sum.toFixed(2)}</div>
            <div>
              × 43870 ={" "}
              {steps.multiplied.toLocaleString("en-US", {
                maximumFractionDigits: 0,
              })}
            </div>
            <div>÷ 2600 = {steps.final.toFixed(2)}</div>
            <div className="text-xs text-blue-500 mt-2 italic">
              Formula: ((F1+F2+F3+F4+F5+F6+WHT) × 43870) ÷ 2600
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
