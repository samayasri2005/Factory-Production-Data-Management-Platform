import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProductionData } from "@/types/production";

interface MaterialBalanceSectionProps {
  title: string;
  data: { ob: number; rec: number; cons: number; cb: number };
  onUpdate: (newData: {
    ob: number;
    rec: number;
    cons: number;
    cb: number;
  }) => void;
}

const MaterialBalanceRow = ({
  title,
  data,
  onUpdate,
}: MaterialBalanceSectionProps) => {
  const handleChange = (field: "ob" | "rec" | "cons", value: number) => {
    const newValues = { ...data, [field]: value };
    const newCb =
      (newValues.ob || 0) + (newValues.rec || 0) - (newValues.cons || 0);
    // Always ensure 3 decimal places
    const finalValues = { ...newValues, cb: Number(newCb.toFixed(3)) };

    onUpdate(finalValues);
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <Label>OB (Opening Balance)</Label>
          <Input
            type="number"
            step="any"
            value={data.ob || ""}
            placeholder="0"
            onChange={(e) =>
              handleChange("ob", parseFloat(e.target.value) || 0)
            }
          />
        </div>
        <div>
          <Label>REC (Received)</Label>
          <Input
            type="number"
            step="any"
            value={data.rec || ""}
            placeholder="0"
            onChange={(e) =>
              handleChange("rec", parseFloat(e.target.value) || 0)
            }
          />
        </div>
        <div>
          <Label>CONS (Consumed)</Label>
          <Input
            type="number"
            step="any"
            value={data.cons || ""}
            placeholder="0"
            onChange={(e) =>
              handleChange("cons", parseFloat(e.target.value) || 0)
            }
          />
        </div>
        <div>
          <Label>CB (Closing Balance) - Auto Calculated</Label>
          <Input
            type="number"
            value={(data.cb || 0).toFixed(3)}
            disabled
            className="bg-gray-50"
          />
        </div>
      </div>
    </div>
  );
};

interface MaterialBalanceSectionMainProps {
  formData: Partial<ProductionData>;
  onUpdate: (section: string, sectionValue: any) => void;
}

// Safely get section, ensure it's correct type (not string/undefined)
function getSafeMaterialSection(val: any): {
  ob: number;
  rec: number;
  cons: number;
  cb: number;
} {
  if (typeof val === "object" && val !== null) {
    return {
      ob: typeof val.ob === "number" ? val.ob : 0,
      rec:
        typeof val.rec === "number" ? val.rec : val.rec === undefined ? 0 : 0,
      cons:
        typeof val.cons === "number"
          ? val.cons
          : val.cons === undefined
            ? 0
            : 0,
      cb: typeof val.cb === "number" ? val.cb : 0,
    };
  }
  return { ob: 0, rec: 0, cons: 0, cb: 0 };
}

export const MaterialBalanceSection = ({
  formData,
  onUpdate,
}: MaterialBalanceSectionMainProps) => {
  // Memoize the data to prevent unnecessary re-renders
  const coalData = React.useMemo(
    () => getSafeMaterialSection(formData["coalDetails"]),
    [formData["coalDetails"]],
  );
  const bagasseData = React.useMemo(
    () => getSafeMaterialSection(formData["bagasseDetails"]),
    [formData["bagasseDetails"]],
  );
  const bhyData = React.useMemo(
    () => getSafeMaterialSection(formData["bhyDetails"]),
    [formData["bhyDetails"]],
  );

  return (
    <div className="space-y-6">
      <MaterialBalanceRow
        title="Coal Details"
        data={coalData}
        onUpdate={(newData) => {
          onUpdate("coalDetails", newData);
        }}
      />
      <MaterialBalanceRow
        title="Bagasse Details"
        data={bagasseData}
        onUpdate={(newData) => {
          onUpdate("bagasseDetails", newData);
        }}
      />
      <MaterialBalanceRow
        title="B-HY Details"
        data={bhyData}
        onUpdate={(newData) => {
          onUpdate("bhyDetails", newData);
        }}
      />
    </div>
  );
};
