import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Download,
  Upload,
  RotateCcw,
  Archive,
  Search,
  Eye,
  Edit,
  FileText,
  Calendar,
  Database,
  ArrowLeft,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { useProductionData } from "@/hooks/useProductionData";
import { format, parseISO } from "date-fns";
import { FormLayoutPDFGenerator } from "./FormLayoutPDFGenerator";
import { toast } from "sonner";

interface BackupRecoveryPageProps {
  onViewDetails?: (entryId: string) => void;
  onEdit?: (entryId: string) => void;
  onBack: () => void;
}

export const BackupRecoveryPage = ({
  onViewDetails,
  onEdit,
  onBack,
}: BackupRecoveryPageProps) => {
  const { entries, saveEntry, deleteEntry } = useProductionData();
  const [searchDate, setSearchDate] = useState<string>("");
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<any>(null);

  // Filter for backup entries only
  const backupEntries = useMemo(() => {
    const allBackups = entries.filter((entry) =>
      entry.date.includes("_backup_") ||
      entry.sales_daily_figures?.startsWith("BACKUP_OF_") ||
      entry.sales_product_type === "BACKUP_ENTRY"
    );
    console.log("Total entries:", entries.length);
    console.log("Backup entries found:", allBackups.length);
    console.log(
      "Backup entries:",
      allBackups.map((e) => e.date),
    );

    return allBackups
      .filter((entry) => {
        if (!searchDate) return true;
        return entry.date.toLowerCase().includes(searchDate.toLowerCase());
      })
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
  }, [entries, searchDate]);

  const exportBackupsData = () => {
    try {
      const dataStr = JSON.stringify(backupEntries, null, 2);
      const dataUri =
        "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
      const exportFileDefaultName = `backup_entries_${new Date().toISOString().split("T")[0]}.json`;
      const linkElement = document.createElement("a");
      linkElement.setAttribute("href", dataUri);
      linkElement.setAttribute("download", exportFileDefaultName);
      linkElement.click();
      toast.success("Backup data exported successfully!");
    } catch (error) {
      toast.error("Failed to export backup data");
    }
  };

  // Restore backup by creating a new entry with the original date
  const restoreBackup = async (backupEntry: any) => {
    try {
      // Extract original date from backup identifier
      const originalDate = backupEntry.sales_daily_figures?.match(/BACKUP_OF_(.+?)_/)?.[1] ||
                          backupEntry.date.split('_backup_')[0] ||
                          new Date().toISOString().split('T')[0];

      // Create a new entry with the backup data but using the original date
      const restoreData = {
        ...backupEntry,
        id: undefined, // Remove ID to create new entry
        date: originalDate, // Use original date
        sales_daily_figures: null, // Remove backup identifier
        sales_product_type: null, // Remove backup marker
        created_at: undefined,
        updated_at: undefined,
      };

      await saveEntry(restoreData);
      toast.success(`Data restored successfully to ${originalDate}!`);
      setShowRestoreDialog(false);
      setSelectedBackup(null);
    } catch (error: any) {
      toast.error(`Failed to restore backup: ${error.message}`);
    }
  };

  // Delete backup entry
  const deleteBackup = async (backupEntry: any) => {
    try {
      await deleteEntry(backupEntry.id);
      setShowDeleteDialog(false);
      setSelectedBackup(null);
    } catch (error: any) {
      toast.error(`Failed to delete backup: ${error.message}`);
    }
  };

  const getBackupInfo = (entry: any) => {
    try {
      // Try to extract original date from backup metadata first
      if (entry.sales_daily_figures?.startsWith("BACKUP_OF_")) {
        const match = entry.sales_daily_figures.match(/BACKUP_OF_(.+?)_/);
        if (match) {
          return {
            originalDate: match[1],
            storageDate: entry.date,
            createdAt: new Date(entry.created_at),
          };
        }
      }

      // Fallback: try to parse from date field if it has the old format
      if (entry.date.includes("_backup_")) {
        const parts = entry.date.split("_backup_");
        return {
          originalDate: parts[0],
          storageDate: entry.date,
          createdAt: new Date(entry.created_at),
        };
      }

      // If we can't determine the original date, use a fallback
      return {
        originalDate: "Unknown",
        storageDate: entry.date,
        createdAt: new Date(entry.created_at),
      };
    } catch {
      return {
        originalDate: "Unknown",
        storageDate: entry.date,
        createdAt: new Date(entry.created_at),
      };
    }
  };

  return (
    <div className="space-y-4 p-2 md:p-4">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to View Entries
        </Button>
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Backup & Recovery</h1>
          <p className="text-sm text-muted-foreground">
            Manage and restore production data backups
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Database className="h-4 w-4" />
              Total Backups
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{backupEntries.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Latest Backup
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm">
              {backupEntries.length > 0
                ? format(new Date(backupEntries[0].created_at), "MMM dd, yyyy")
                : "No backups"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Archive className="h-4 w-4" />
              Storage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm">Database</div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Export */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🔍 Search & Export Backups
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="searchDate">
                Search by Date or Original Date
              </Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="searchDate"
                  type="text"
                  placeholder="e.g., 2024-01-15 or backup"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={exportBackupsData}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export All Backups
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Backup Information */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            ℹ️ About Backups
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-700 space-y-3">
          <div>
            <strong>How backups work:</strong>
            <ul className="mt-1 ml-4 space-y-1 list-disc">
              <li>When you override existing production data, an automatic backup is created</li>
              <li>Backup contains a complete snapshot of all data before it was overridden</li>
              <li>You can restore the backup to recover the original data</li>
            </ul>
          </div>

          <div>
            <strong>About backup dates:</strong>
            <ul className="mt-1 ml-4 space-y-1 list-disc">
              <li><strong>Original Date:</strong> The actual production date that was backed up (e.g., 2024-08-07)</li>
              <li><strong>Storage Date:</strong> Internal storage date (1900+ years) used to avoid conflicts with real production dates</li>
              <li><strong>Created At:</strong> When the backup was actually created</li>
            </ul>
          </div>

          <div>
            <strong>Available actions:</strong>
            <ul className="mt-1 ml-4 space-y-1 list-disc">
              <li><strong>Restore:</strong> Replace current data with backup data</li>
              <li><strong>Delete:</strong> Permanently remove the backup</li>
              <li><strong>View/Edit:</strong> Examine or modify backup data</li>
              <li><strong>Export PDF:</strong> Generate report from backup data</li>
            </ul>
          </div>

          <div className="bg-blue-100 border border-blue-300 rounded p-2 mt-3">
            <strong>💡 Tip:</strong> Focus on the "Original Date" - this is the production date that was backed up. The storage date is just for internal database organization.
          </div>
        </CardContent>
      </Card>

      {/* Backup Entries List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📁 Backup Entries ({backupEntries.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {backupEntries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Archive className="mx-auto h-12 w-12 mb-4 text-gray-300" />
              <p>No backup entries found</p>
              <p className="text-sm">
                Backups are created automatically when you override existing
                data
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {backupEntries.map((entry) => {
                const backupInfo = getBackupInfo(entry);
                return (
                  <Card
                    key={entry.id}
                    className="border-l-4 border-l-amber-400"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Archive className="h-4 w-4 text-amber-600" />
                            <span className="font-medium text-amber-700">
                              Backup Entry
                            </span>
                          </div>
                          <div className="text-sm space-y-1">
                            <div className="flex items-center gap-2">
                              <strong>Original Production Date:</strong>
                              <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-medium">
                                {backupInfo.originalDate}
                              </span>
                            </div>
                            <p>
                              <strong>Backup Created:</strong>{" "}
                              {format(
                                backupInfo.createdAt,
                                "MMM dd, yyyy 'at' h:mm a",
                              )}
                            </p>
                            <p className="text-xs text-gray-500">
                              <strong>Storage ID:</strong> {backupInfo.storageDate} (internal use only)
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => {
                              setSelectedBackup(entry);
                              setShowRestoreDialog(true);
                            }}
                            className="flex items-center gap-1 bg-green-600 hover:bg-green-700"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Restore
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              setSelectedBackup(entry);
                              setShowDeleteDialog(true);
                            }}
                            className="flex items-center gap-1"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </Button>
                          {onViewDetails && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onViewDetails(entry.id)}
                              className="flex items-center gap-1"
                            >
                              <Eye className="h-3 w-3" />
                              View Details
                            </Button>
                          )}
                          {onEdit && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onEdit(entry.id)}
                              className="flex items-center gap-1"
                            >
                              <Edit className="h-3 w-3" />
                              Edit Data
                            </Button>
                          )}
                          <FormLayoutPDFGenerator
                            data={entry}
                            date={entry.date}
                            size="sm"
                            variant="outline"
                          />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      {/* Key Backup Data Preview */}
                      <div className="bg-amber-50 p-3 rounded border border-amber-200">
                        <h4 className="font-medium text-sm mb-2 text-amber-800">
                          Backup Data Preview
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                          <div>
                            <span className="text-gray-600">ENA YTD:</span>{" "}
                            <span className="font-medium">
                              {entry.ena_ytd_prod || 0}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">ENA Stock:</span>{" "}
                            <span className="font-medium">
                              {entry.ena_stock || 0}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">
                              Production ENA:
                            </span>{" "}
                            <span className="font-medium">
                              {entry.production_ena || 0} BL
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Power Gen:</span>{" "}
                            <span className="font-medium">
                              {entry.power_gen || 0} MW
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Restore Confirmation Dialog */}
      <AlertDialog open={showRestoreDialog} onOpenChange={setShowRestoreDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5" />
              Restore Backup Data
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              {selectedBackup && (
                `This will restore the backup data to its original date: ${
                  selectedBackup.sales_daily_figures?.match(/BACKUP_OF_(.+?)_/)?.[1] ||
                  selectedBackup.date.split('_backup_')[0]
                }`
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {selectedBackup && (
            <div className="px-6 pb-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3 space-y-2">
                <div className="font-medium text-yellow-800">⚠️ Important Notes:</div>
                <div className="text-yellow-700 text-xs space-y-1">
                  <div>• If data exists for the original date, it will be overwritten</div>
                  <div>��� This may affect calculations for subsequent dates</div>
                  <div>• A new backup will be created if overwriting existing data</div>
                  <div>• Consider the impact on following day calculations</div>
                </div>
              </div>
            </div>
          )}
          <AlertDialogHeader>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedBackup && restoreBackup(selectedBackup)}
              className="bg-green-600 hover:bg-green-700"
            >
              Yes, Restore Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              Delete Backup
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Are you sure you want to delete this backup? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {selectedBackup && (
            <div className="px-6 pb-4">
              <div className="bg-red-50 border border-red-200 rounded p-3 space-y-2">
                <div className="font-medium text-red-800">⚠️ Warning:</div>
                <div className="text-red-700 text-xs space-y-1">
                  <div>• This action cannot be undone</div>
                  <div>• The backup data will be permanently lost</div>
                  <div>• You won't be able to recover this data later</div>
                </div>
              </div>
              <div className="mt-3 text-xs text-gray-600 space-y-1">
                <div><strong>Backup Date:</strong> {selectedBackup.date}</div>
                <div><strong>Original Date:</strong> {
                  selectedBackup.sales_daily_figures?.match(/BACKUP_OF_(.+?)_/)?.[1] ||
                  selectedBackup.date.split('_backup_')[0]
                }</div>
              </div>
            </div>
          )}
          <AlertDialogHeader>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedBackup && deleteBackup(selectedBackup)}
              className="bg-red-600 hover:bg-red-700"
            >
              Yes, Delete Backup
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
