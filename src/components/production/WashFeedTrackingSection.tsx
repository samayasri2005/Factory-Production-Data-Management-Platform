import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface WashFeedTrackingData {
  rsFeedTankDip: number;
  washFeedAsPerPlc: number;
  fermWashNearPhe: number;
  spWashOutToLagoonNearPhe: number;
  cswToBoiler: number;
}

interface WashFeedTrackingSectionProps {
  data: WashFeedTrackingData;
  onUpdate: (field: keyof WashFeedTrackingData, value: number) => void;
  previousData?: WashFeedTrackingData;
}

export const WashFeedTrackingSection = ({
  data,
  onUpdate,
  previousData,
}: WashFeedTrackingSectionProps) => {
  // Calculate result for specific fields: Previous Day's Value - Today's Value (positive only)
  const calculateFieldResult = (field: keyof WashFeedTrackingData) => {
    const todayValue = data[field] || 0;
    const prevValue = previousData?.[field] || 0;
    const result = Math.abs(prevValue - todayValue);
    return parseFloat(result.toFixed(3)); // Limit to 3 decimal places, always positive
  };

  const fieldsWithResults = [
    "fermWashNearPhe",
    "spWashOutToLagoonNearPhe",
    "cswToBoiler",
  ];
  const regularFields = ["rsFeedTankDip", "washFeedAsPerPlc"];

  const fieldLabels: Record<keyof WashFeedTrackingData, string> = {
    rsFeedTankDip: "RS Feed Tank Dip",
    washFeedAsPerPlc: "Wash Feed As Per PLC",
    fermWashNearPhe: "Ferm Wash Near PHE",
    spWashOutToLagoonNearPhe: "Sp Wash Out to Lagoon Near PHE",
    cswToBoiler: "CSW to Boiler",
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Wash Feed Tracking</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Regular fields without result calculations */}
        {regularFields.map((key) => {
          const typedKey = key as keyof WashFeedTrackingData;
          return (
            <div key={key}>
              <Label htmlFor={key}>{fieldLabels[typedKey]}</Label>
              <Input
                id={key}
                type="number"
                value={data[typedKey] || ""}
                placeholder="0"
                onFocus={(e) => {
                  if (e.target.value === "0" || e.target.value === "0.00") {
                    e.target.select();
                  }
                }}
                onChange={(e) =>
                  onUpdate(typedKey, parseFloat(e.target.value) || 0)
                }
              />
              {/* Special calculation for RS Feed Tank Dip */}
              {key === "rsFeedTankDip" && (
                <div className="p-2 bg-green-50 border rounded mt-2">
                  <Label className="text-xs text-gray-600">
                    RS Feed Tank Result
                  </Label>
                  <div className="font-medium text-sm">
                    {((data.rsFeedTankDip || 0) * 151).toLocaleString("en-US", {
                      minimumFractionDigits: 3,
                      maximumFractionDigits: 3,
                    })}
                  </div>
                  <div className="text-xs text-gray-500">
                    {data.rsFeedTankDip || 0} × 151 ={" "}
                    {((data.rsFeedTankDip || 0) * 151).toFixed(3)}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Fields with result calculations */}
        {fieldsWithResults.map((key) => {
          const typedKey = key as keyof WashFeedTrackingData;
          const result = calculateFieldResult(typedKey);
          return (
            <div key={key}>
              <Label htmlFor={key}>{fieldLabels[typedKey]}</Label>
              <Input
                id={key}
                type="number"
                value={data[typedKey] || ""}
                placeholder="0"
                onFocus={(e) => {
                  if (e.target.value === "0" || e.target.value === "0.00") {
                    e.target.select();
                  }
                }}
                onChange={(e) =>
                  onUpdate(typedKey, parseFloat(e.target.value) || 0)
                }
              />
              <div className="p-2 bg-blue-50 border rounded mt-2">
                <Label className="text-xs text-gray-600">
                  {fieldLabels[typedKey]} Result
                </Label>
                <div className="font-medium text-sm">
                  {result.toLocaleString("en-US", {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 3,
                  })}
                </div>
                <div className="text-xs text-gray-500">
                  {previousData?.[typedKey] || 0} - {data[typedKey]} ={" "}
                  {result.toFixed(3)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
