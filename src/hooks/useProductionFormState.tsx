import React, { useState, useEffect, useCallback, useMemo } from "react";
import { ProductionData } from "@/types/production";
import { useProductionData } from "@/hooks/useProductionData";
import { toast } from "sonner";

export const useProductionFormState = () => {
  const {
    entries,
    saveEntry,
    isSaving,
    autoFillOpeningBalances,
    getPreviousDayData,
  } = useProductionData();
  const [formData, setFormData] = useState<Partial<ProductionData>>({});
  const [previousDayData, setPreviousDayData] = useState<any>(null);

  // Initialize form with today's date - only run once on mount
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setFormData({
      date: today,
      timestamp: "05:00:00",
      sales: {
        enaSales: undefined,
        cEthSales: undefined,
        isSales: undefined,
        sEthSales: undefined,
        bEthSales: undefined,
      },
    });
  }, []); // Empty dependency array - only run on mount

  // Fetch previous day data using the proper function
  useEffect(() => {
    const fetchPreviousDayData = async () => {
      // Use form date instead of today's date for getting previous day data
      const currentFormDate =
        formData.date || new Date().toISOString().split("T")[0];
      try {
        const prevData = await getPreviousDayData(currentFormDate);
        setPreviousDayData(prevData);
      } catch (error) {
        console.log("No previous day data found for calculations");
        setPreviousDayData(null);
      }
    };

    if (formData.date) {
      fetchPreviousDayData();
    }
  }, [getPreviousDayData, formData.date]); // Also depend on formData.date

  // Memoize the auto-fill condition to prevent unnecessary re-renders
  const shouldAutoFill = useMemo(() => {
    return (
      formData.date &&
      previousDayData !== undefined &&
      (!formData.coalDetails || formData.coalDetails.ob === 0)
    );
  }, [formData.date, previousDayData, formData.coalDetails?.ob]);

  // Auto-fill opening balances and other previous day values when conditions are met
  useEffect(() => {
    if (shouldAutoFill) {
      if (previousDayData) {
        // Use previous day's closing balances as today's opening balances
        const autoFillData = {
          coalOb: previousDayData.coal_cb || 0,
          bagasseOb: previousDayData.bagasse_cb || 0,
          bhyOb: previousDayData.bhy_cb || 0,
        };

        console.log(
          `🔄 Auto-filling OB from previous day CB values:`,
          autoFillData,
        );

        setFormData((prev) => ({
          ...prev,
          coalDetails: {
            ob: autoFillData.coalOb,
            rec: prev.coalDetails?.rec || 0,
            cons: prev.coalDetails?.cons || 0,
            cb:
              autoFillData.coalOb +
              (prev.coalDetails?.rec || 0) -
              (prev.coalDetails?.cons || 0),
          },
          bagasseDetails: {
            ob: autoFillData.bagasseOb,
            rec: prev.bagasseDetails?.rec || 0,
            cons: prev.bagasseDetails?.cons || 0,
            cb:
              autoFillData.bagasseOb +
              (prev.bagasseDetails?.rec || 0) -
              (prev.bagasseDetails?.cons || 0),
          },
          bhyDetails: {
            ob: autoFillData.bhyOb,
            rec: prev.bhyDetails?.rec || 0,
            cons: prev.bhyDetails?.cons || 0,
            cb:
              autoFillData.bhyOb +
              (prev.bhyDetails?.rec || 0) -
              (prev.bhyDetails?.cons || 0),
          },
          // Initialize sugar factory with previous day's to_date
          sugarFactory: {
            onDate: prev.sugarFactory?.onDate || 0,
            toDate: previousDayData.sugar_factory_to_date || 0,
            balance:
              (previousDayData.sugar_factory_base_value || 9000) -
              (previousDayData.sugar_factory_to_date || 0),
            baseValue: previousDayData.sugar_factory_base_value || 9000,
          },
        }));
      } else {
        // No previous day data, initialize with zeros only if not already set
        console.log("🆕 No previous day data found, initializing with zeros");
        setFormData((prev) => ({
          ...prev,
          coalDetails: prev.coalDetails || {
            ob: 0,
            rec: 0,
            cons: 0,
            cb: 0,
          },
          bagasseDetails: prev.bagasseDetails || {
            ob: 0,
            rec: 0,
            cons: 0,
            cb: 0,
          },
          bhyDetails: prev.bhyDetails || {
            ob: 0,
            rec: 0,
            cons: 0,
            cb: 0,
          },
          sugarFactory: prev.sugarFactory || {
            onDate: 0,
            toDate: 0,
            balance: 9000,
            baseValue: 9000,
          },
        }));
      }
    }
  }, [shouldAutoFill, previousDayData]); // Use memoized shouldAutoFill

  return {
    formData,
    setFormData,
    previousDayData,
    saveEntry,
    isSaving,
  };
};
