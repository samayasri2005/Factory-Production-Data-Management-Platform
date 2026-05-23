import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductionData } from "@/types/production";

export const ProductionDashboard = () => {
  const [productionData, setProductionData] = useState<ProductionData[]>([]);
  const [latestEntry, setLatestEntry] = useState<ProductionData | null>(null);

  useEffect(() => {
    const savedData = JSON.parse(
      localStorage.getItem("productionData") || "[]",
    );
    setProductionData(savedData);
    if (savedData.length > 0) {
      setLatestEntry(savedData[savedData.length - 1]);
    }
  }, []);

  const totalEntries = productionData.length;
  const thisMonthEntries = productionData.filter((entry) => {
    const entryDate = new Date(entry.date);
    const now = new Date();
    return (
      entryDate.getMonth() === now.getMonth() &&
      entryDate.getFullYear() === now.getFullYear()
    );
  }).length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEntries}</div>
            <p className="text-xs text-muted-foreground">All time records</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisMonthEntries}</div>
            <p className="text-xs text-muted-foreground">Entries this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Last Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {latestEntry
                ? new Date(latestEntry.date).toLocaleDateString()
                : "No data"}
            </div>
            <p className="text-xs text-muted-foreground">Most recent record</p>
          </CardContent>
        </Card>
      </div>

      {/* Latest Production Summary */}
      {latestEntry && (
        <Card>
          <CardHeader>
            <CardTitle>Latest Production Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Product</th>
                    <th className="text-center p-2">YTD PROD</th>
                    <th className="text-center p-2">STOCK</th>
                    <th className="text-center p-2">MONTH PRODN</th>
                    <th className="text-center p-2">SALES</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(latestEntry.productionSummary).map(
                    ([key, values]) => (
                      <tr key={key} className="border-b">
                        <td className="p-2 font-medium">{key.toUpperCase()}</td>
                        <td className="p-2 text-center">{values.ytdProd}</td>
                        <td className="p-2 text-center">{values.stock}</td>
                        <td className="p-2 text-center">{values.monthProdn}</td>
                        <td className="p-2 text-center">{values.sales}</td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Entries */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Entries</CardTitle>
        </CardHeader>
        <CardContent>
          {productionData.length === 0 ? (
            <p className="text-center text-gray-500 py-4">
              No production data entries yet.
            </p>
          ) : (
            <div className="space-y-2">
              {productionData
                .slice(-5)
                .reverse()
                .map((entry) => (
                  <div
                    key={entry.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <div className="font-medium">
                        {new Date(entry.date).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-gray-500">
                        Entry at {entry.timestamp}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      {Object.keys(entry.positionLevels).length} measurements
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
