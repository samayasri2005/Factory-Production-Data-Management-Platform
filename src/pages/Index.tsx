import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  FileText,
  TrendingUp,
  Plus,
  LogOut,
  User,
  Edit,
  Eye,
  X,
} from "lucide-react";
import { ProductionEntryForm } from "@/components/ProductionEntryForm";
import { ProductionDashboard } from "@/components/ProductionDashboard";

import { DashboardOverview } from "@/components/DashboardOverview";
import { HistoricalAnalysis } from "@/components/HistoricalAnalysis";
import { ProductionEditPage } from "@/components/ProductionEditPage";
import { ViewEntriesPage } from "@/components/ViewEntriesPage";
import { ViewDetailsPage } from "@/components/ViewDetailsPage";
import { FormLayoutPDFGenerator } from "@/components/FormLayoutPDFGenerator";
import { LandingPage } from "@/components/LandingPage";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import { useProductionData } from "@/hooks/useProductionData";

const Index = () => {
  const { user, loading, signOut } = useAuth();
  const { entries, refreshData } = useProductionData();
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "entry" | "analysis" | "view" | "edit" | "view-details"
  >("dashboard");
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);

  // Handler for navigating to data entry with automatic refresh
  const handleNavigateToEntry = () => {
    // Refresh data cache to prevent stale data and calculation errors
    refreshData(false); // Silent refresh without toast
    setActiveTab("entry");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LandingPage />;
  }

  const handleViewEntry = (entryId: string) => {
    setSelectedEntryId(entryId);
    setActiveTab("view-details");
  };

  const handleEditEntry = (entryId: string) => {
    setSelectedEntryId(entryId);
    setActiveTab("edit");
  };

  const handleBackToViewEntries = () => {
    setActiveTab("view");
    setSelectedEntryId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-2 md:px-3 py-2 md:py-4">
        <header className="mb-3 md:mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 md:gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground mb-1">
              Production Pulse Reports
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground">
              Daily production tracking and comprehensive dashboard
            </p>
          </div>
          <div className="flex items-center gap-1 md:gap-2">
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-1 md:gap-2 text-xs px-2 py-1"
            >
              <User className="h-3 w-3" />
              <span className="hidden sm:inline">
                {user.email?.split("@")[0]}
              </span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={signOut}
              className="flex items-center gap-1 md:gap-2 text-xs px-2 py-1"
            >
              <LogOut className="h-3 w-3" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </header>

        {/* Navigation - Mobile Optimized */}
        <div className="grid grid-cols-2 md:flex gap-1 md:gap-2 mb-3 md:mb-4">
          <Button
            onClick={() => setActiveTab("dashboard")}
            variant={activeTab === "dashboard" ? "default" : "outline"}
            size="sm"
            className="flex items-center gap-1 text-xs px-2 py-1 h-auto"
          >
            <TrendingUp className="h-3 w-3" />
            <span className="hidden sm:inline">Dashboard</span>
          </Button>

          <Button
            onClick={() => setActiveTab("analysis")}
            variant={activeTab === "analysis" ? "default" : "outline"}
            size="sm"
            className="flex items-center gap-1 text-xs px-2 py-1 h-auto"
          >
            <TrendingUp className="h-3 w-3" />
            <span className="hidden sm:inline">Analysis</span>
          </Button>
          <Button
            onClick={handleNavigateToEntry}
            variant={activeTab === "entry" ? "default" : "outline"}
            size="sm"
            className="flex items-center gap-1 text-xs px-2 py-1 h-auto"
          >
            <Plus className="h-3 w-3" />
            <span className="hidden sm:inline">Data Entry</span>
          </Button>

          <Button
            onClick={() => setActiveTab("view")}
            variant={
              activeTab === "view" ||
              activeTab === "edit" ||
              activeTab === "view-details"
                ? "default"
                : "outline"
            }
            size="sm"
            className="flex items-center gap-1 text-xs px-2 py-1 h-auto"
          >
            <Eye className="h-3 w-3" />
            <span className="hidden sm:inline">View</span>
          </Button>
        </div>

        {/* Content */}
        {activeTab === "dashboard" && (
          <div className="space-y-4">
            <DashboardOverview onNavigate={setActiveTab} />
          </div>
        )}

        {activeTab === "analysis" && <HistoricalAnalysis />}
        {activeTab === "entry" && <ProductionEntryForm />}

        {activeTab === "view" && (
          <ViewEntriesPage
            onViewDetails={handleViewEntry}
            onEdit={handleEditEntry}
          />
        )}

        {activeTab === "edit" && selectedEntryId && (
          <div className="w-full">
            <div className="mb-4 flex items-center gap-4">
              <Button
                variant="outline"
                onClick={handleBackToViewEntries}
                className="flex items-center gap-2"
              >
                <X className="h-4 w-4" />
                Back to View Entries
              </Button>
              <h2 className="text-xl font-semibold">Edit Production Data</h2>
            </div>
            <ProductionEditPage
              entryId={selectedEntryId}
              onBack={handleBackToViewEntries}
            />
          </div>
        )}

        {activeTab === "view-details" && selectedEntryId && (
          <div className="w-full">
            <div className="mb-4 flex items-center gap-4">
              <Button
                variant="outline"
                onClick={handleBackToViewEntries}
                className="flex items-center gap-2"
              >
                <X className="h-4 w-4" />
                Back to View Entries
              </Button>
              <h2 className="text-xl font-semibold">
                View Production Data Details
              </h2>
            </div>
            <ViewDetailsPage
              entryId={selectedEntryId}
              onBack={handleBackToViewEntries}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
