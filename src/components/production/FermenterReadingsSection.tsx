import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

interface FermenterReadingsData {
  f1: number;
  f2: number;
  f3: number;
  f4: number;
  f5: number;
  f6: number;
  pf1And2: number;
  pf3: number;
}

interface FermenterReadingsSectionProps {
  data: FermenterReadingsData;
  onUpdate: (field: keyof FermenterReadingsData, value: number) => void;
  previousData?: FermenterReadingsData;
}

export const FermenterReadingsSection = ({
  data,
  onUpdate,
  previousData,
}: FermenterReadingsSectionProps) => {
  // Calculate simple difference for each field: prev day - today
  const calculateFieldDifference = (field: keyof FermenterReadingsData) => {
    const todayValue = data[field] || 0;
    const prevValue = previousData?.[field] || 0;
    return prevValue - todayValue;
  };

  // Calculate result for each field: (Today's Value - Previous Day's Value) × 1.40 × 2600
  const calculateFieldResult = (field: keyof FermenterReadingsData) => {
    const todayValue = data[field] || 0;
    const prevValue = previousData?.[field] || 0;
    const result = (todayValue - prevValue) * 1.4 * 2600;
    return Math.abs(result); // Always return positive value
  };

  const fields: { key: keyof FermenterReadingsData; label: string }[] = [
    { key: "f1", label: "F1" },
    { key: "f2", label: "F2" },
    { key: "f3", label: "F3" },
    { key: "f4", label: "F4" },
    { key: "f5", label: "F5" },
    { key: "f6", label: "F6" },
    { key: "pf1And2", label: "PF1&2" },
    { key: "pf3", label: "PF3" },
  ];

  // Calculate total of all fermenter results
  const calculateTotalResult = () => {
    return fields.reduce((total, { key }) => {
      return total + calculateFieldResult(key);
    }, 0);
  };

  const totalResult = calculateTotalResult();

  // Display only first 6 digits of total result
  const displayTotalResult = (() => {
    const totalStr = Math.floor(totalResult).toString();
    return parseInt(totalStr.slice(0, 6)) || 0;
  })();

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Fermenter Readings</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {fields.map(({ key, label }) => {
          const difference = calculateFieldDifference(key);
          return (
            <div key={key} className="space-y-3">
              {/* Input Field */}
              <div>
                <Label htmlFor={`fermenter-${key}`}>{label}</Label>
                <Input
                  id={`fermenter-${key}`}
                  type="number"
                  step="0.01"
                  value={data[key] || ""}
                  placeholder="0"
                  onFocus={(e) => {
                    if (e.target.value === "0" || e.target.value === "0.00") {
                      e.target.select();
                    }
                  }}
                  onChange={(e) =>
                    onUpdate(key, parseFloat(e.target.value) || 0)
                  }
                />
              </div>

              {/* Show prev - today values */}
              <div className="text-xs text-gray-600 mt-1 p-2 bg-gray-50 rounded">
                <div className="font-medium">
                  Prev - Today: {difference.toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">
                  {previousData?.[key] || 0} - {data[key]} ={" "}
                  {difference.toFixed(2)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Total Fermenter Calculations */}
      <div className="mt-8">
        <h4 className="text-lg font-semibold mb-4">
          Total Fermenter Calculations
        </h4>

        {/* Total Result Card */}
        <Card className="bg-green-50 border-green-300">
          <CardContent className="p-4">
            <div className="text-center">
              <Label className="text-sm font-medium text-green-700">
                Total Fermenter Readings (Final Value - First 6 Digits)
              </Label>
              <div className="text-3xl font-bold text-green-800 mt-2">
                {Math.round(displayTotalResult).toLocaleString("en-US")}
              </div>
              <div className="text-xs text-green-600 mt-1">
                Sum of all 8 fermenter calculations:{" "}
                {Math.round(calculateTotalResult()).toLocaleString("en-US")}
              </div>
              <div className="text-xs text-green-500 mt-1 italic">
                Stored as first 6 digits only | Formula: |Today - Previous| ×
                1.40 × 2600 (each)
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
