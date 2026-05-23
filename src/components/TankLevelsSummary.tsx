import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useProductionData } from "@/hooks/useProductionData";

interface TankLevelProps {
  name: string;
  level: number;
  unit?: string;
}

const TankLevel = ({ name, level, unit = "" }: TankLevelProps) => {
  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{name}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-xl font-bold">
          {level.toFixed(1)} {unit}
        </div>
      </CardContent>
    </Card>
  );
};

export const TankLevelsSummary = () => {
  const { entries } = useProductionData();
  const latestData = entries.length > 0 ? entries[0] : null;

  // Position levels data only
  const positionLevels = [
    { name: "CV-1", level: Number(latestData?.cv1) || 0, unit: "m" },
    { name: "CV-2", level: Number(latestData?.cv2) || 0, unit: "m" },
    { name: "CV-3", level: Number(latestData?.cv3) || 0, unit: "m" },
    { name: "PF-1", level: Number(latestData?.pf1) || 0, unit: "m" },
    { name: "PF-2", level: Number(latestData?.pf2) || 0, unit: "m" },
    { name: "PF-3", level: Number(latestData?.pf3) || 0, unit: "m" },
  ];

  const fermenterLevels = [
    { name: "F-1", level: Number(latestData?.f1) || 0, unit: "m" },
    { name: "F-2", level: Number(latestData?.f2) || 0, unit: "m" },
    { name: "F-3", level: Number(latestData?.f3) || 0, unit: "m" },
    { name: "F-4", level: Number(latestData?.f4) || 0, unit: "m" },
    { name: "F-5", level: Number(latestData?.f5) || 0, unit: "m" },
    { name: "F-6", level: Number(latestData?.f6) || 0, unit: "m" },
    { name: "WHT", level: Number(latestData?.wht) || 0, unit: "m" },
  ];

  const molassesTanks = [
    {
      name: "Storage Tank 1",
      level: Number(latestData?.molasses_storage_tank1) || 0,
      unit: "MT",
    },
    {
      name: "Storage Tank 2",
      level: Number(latestData?.molasses_storage_tank2) || 0,
      unit: "MT",
    },
    {
      name: "Day Tank",
      level: Number(latestData?.molasses_day_tank) || 0,
      unit: "MT",
    },
    {
      name: "Receiving Tank",
      level: Number(latestData?.molasses_receiving_tank) || 0,
      unit: "MT",
    },
  ];

  // Water treatment and process tanks
  const waterTreatmentTanks = [
    {
      name: "Raw Water Tank",
      level: Number(latestData?.raw_water_tank1) || 0,
      unit: "KL",
    },
    {
      name: "DM Water Tank",
      level: Number(latestData?.dm_water_tank1) || 0,
      unit: "KL",
    },
    {
      name: "Filter Water",
      level: Number(latestData?.filter_water) || 0,
      unit: "KL",
    },
    {
      name: "Soft Water",
      level: Number(latestData?.soft_water) || 0,
      unit: "KL",
    },
  ];

  // Additional monitoring parameters
  const processParameters = [
    {
      name: "Spent Wash Brix",
      level: Number(latestData?.spent_wash_brix_from_plant) || 0,
      unit: "°Bx",
    },
    {
      name: "Conc SP Wash Brix",
      level: Number(latestData?.conc_sp_wash_brix) || 0,
      unit: "°Bx",
    },
    {
      name: "Feed Rate",
      level: Number(latestData?.feed_rate) || 0,
      unit: "KL/hr",
    },
    { name: "C-Lye", level: Number(latestData?.c_lye) || 0, unit: "KL" },
  ];

  // Performance indicators
  const performanceIndicators = [
    {
      name: "Fermenter Total",
      level: Number(latestData?.fermenter_total) || 0,
      unit: "",
    },
    {
      name: "Position Output",
      level: Number(latestData?.position_levels_final_output) || 0,
      unit: "",
    },
    {
      name: "Coal Balance",
      level: Number(latestData?.coal_cb) || 0,
      unit: "MT",
    },
    {
      name: "Bagasse Balance",
      level: Number(latestData?.bagasse_cb) || 0,
      unit: "MT",
    },
  ];

  if (!latestData) {
    return (
      <div className="space-y-4 p-3">
        <Card className="shadow-sm">
          <CardContent className="p-6 text-center">
            <p className="text-gray-500 mb-4">
              No tank level data available yet.
            </p>
            <p className="text-sm text-gray-400">
              Add your first production entry to see tank levels and monitoring
              here.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-3">
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border-l-4 border-green-500 shadow-sm mb-4">
        <h2 className="text-lg font-bold text-green-800">
          Tank Levels Overview
        </h2>
        <p className="text-sm text-green-600">
          Latest data from {latestData.date}
        </p>
      </div>

      <div>
        <h2 className="text-lg font-bold tracking-tight mb-3 text-gray-800">
          Position Levels
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {positionLevels.map((tank, index) => (
            <TankLevel key={index} {...tank} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold tracking-tight mb-3 text-gray-800">
          Fermenter Levels
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {fermenterLevels.map((tank, index) => (
            <TankLevel key={index} {...tank} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold tracking-tight mb-3 text-gray-800">
          Molasses Tanks
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {molassesTanks.map((tank, index) => (
            <TankLevel key={index} {...tank} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold tracking-tight mb-3 text-gray-800">
          Water Treatment Tanks
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {waterTreatmentTanks.map((tank, index) => (
            <TankLevel key={index} {...tank} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold tracking-tight mb-3 text-gray-800">
          Process Parameters
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {processParameters.map((param, index) => (
            <TankLevel key={index} {...param} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold tracking-tight mb-3 text-gray-800">
          Performance Indicators
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {performanceIndicators.map((indicator, index) => (
            <TankLevel key={index} {...indicator} />
          ))}
        </div>
      </div>
    </div>
  );
};
