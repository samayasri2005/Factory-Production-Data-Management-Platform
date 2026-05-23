import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface NewFermenterFieldsData {
  pf1: string;
  pf2: string;
  pf3: string;
  f1: string;
  f2: string;
  f3: string;
  f4: string;
  f5: string;
  f6: string;
}

interface NewFermenterFieldsSectionProps {
  data: NewFermenterFieldsData;
  onUpdate: (field: keyof NewFermenterFieldsData, value: string) => void;
}

export const NewFermenterFieldsSection = ({
  data,
  onUpdate,
}: NewFermenterFieldsSectionProps) => {
  const fields: { key: keyof NewFermenterFieldsData; label: string }[] = [
    { key: "pf1", label: "PF1" },
    { key: "pf2", label: "PF2" },
    { key: "pf3", label: "PF3" },
    { key: "f1", label: "F-1" },
    { key: "f2", label: "F-2" },
    { key: "f3", label: "F-3" },
    { key: "f4", label: "F-4" },
    { key: "f5", label: "F-5" },
    { key: "f6", label: "F-6" },
  ];

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Fermenter Fields</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fields.map(({ key, label }) => (
          <div key={key} className="space-y-2">
            <Label htmlFor={`new-fermenter-${key}`}>{label}</Label>
            <Input
              id={`new-fermenter-${key}`}
              type="text"
              value={data[key] || ""}
              placeholder="Enter value"
              onFocus={(e) => {
                e.target.select();
              }}
              onChange={(e) => onUpdate(key, e.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
