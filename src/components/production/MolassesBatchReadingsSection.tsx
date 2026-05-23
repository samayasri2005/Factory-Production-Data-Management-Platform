import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface MolassesBatchReadingsData {
  batchTotalInDips: number;
  totaliserTotalInTons: number;
}

interface MolassesBatchReadingsSectionProps {
  data: MolassesBatchReadingsData;
  onUpdate: (field: keyof MolassesBatchReadingsData, value: number) => void;
  previousData?: MolassesBatchReadingsData;
}

export const MolassesBatchReadingsSection = ({
  data,
  onUpdate,
  previousData,
}: MolassesBatchReadingsSectionProps) => {
  // Calculate differences: Previous Day's Value - Today's Value (always positive)
  const batchDiff = parseFloat(
    Math.abs(
      (previousData?.batchTotalInDips || 0) - data.batchTotalInDips,
    ).toFixed(3),
  );
  const totaliserDiff = parseFloat(
    Math.abs(
      (previousData?.totaliserTotalInTons || 0) - data.totaliserTotalInTons,
    ).toFixed(3),
  );

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Molasses Batch Readings</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Label htmlFor="batchTotalInDips">Batch Total in Dips</Label>
          <Input
            id="batchTotalInDips"
            type="number"
            value={data.batchTotalInDips || ""}
            placeholder="0"
            onFocus={(e) => {
              if (e.target.value === "0" || e.target.value === "0.00") {
                e.target.select();
              }
            }}
            onChange={(e) =>
              onUpdate("batchTotalInDips", parseFloat(e.target.value) || 0)
            }
          />
          {/* Batch Total Result - Directly below input */}
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium text-blue-700">
                  Batch Total Difference
                </Label>
                <div className="text-2xl font-bold text-blue-800">
                  {batchDiff.toLocaleString("en-US", {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 3,
                  })}
                </div>
              </div>
              <div className="text-sm text-blue-600">
                <div className="font-medium mb-2">Calculation:</div>
                <div>
                  Previous Day - Today: {previousData?.batchTotalInDips || 0} -{" "}
                  {data.batchTotalInDips} = {batchDiff.toFixed(3)}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div>
          <Label htmlFor="totaliserTotalInTons">Totaliser Total in Tons</Label>
          <Input
            id="totaliserTotalInTons"
            type="number"
            value={data.totaliserTotalInTons || ""}
            placeholder="0"
            onFocus={(e) => {
              if (e.target.value === "0" || e.target.value === "0.00") {
                e.target.select();
              }
            }}
            onChange={(e) =>
              onUpdate("totaliserTotalInTons", parseFloat(e.target.value) || 0)
            }
          />
          {/* Totaliser Result - Directly below input */}
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium text-green-700">
                  Totaliser Total Difference
                </Label>
                <div className="text-2xl font-bold text-green-800">
                  {totaliserDiff.toLocaleString("en-US", {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 3,
                  })}
                </div>
              </div>
              <div className="text-sm text-green-600">
                <div className="font-medium mb-2">Calculation:</div>
                <div>
                  Previous Day - Today:{" "}
                  {previousData?.totaliserTotalInTons || 0} -{" "}
                  {data.totaliserTotalInTons} = {totaliserDiff.toFixed(3)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
