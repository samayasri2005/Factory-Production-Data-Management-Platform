import React, { useEffect, useCallback, useMemo } from "react";
import { ProductionData } from "@/types/production";

interface UseProductionCalculationsProps {
  formData: Partial<ProductionData>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<ProductionData>>>;
  previousDayData: any;
}

export const useProductionCalculations = ({
  formData,
  setFormData,
  previousDayData,
}: UseProductionCalculationsProps) => {
  // Memoize production values to prevent unnecessary recalculations
  const productionValues = useMemo(
    () => ({
      ena: formData.productionDetails?.ena || 0,
      is: formData.productionDetails?.is || 0,
      ethValue: formData.productionDetails?.ethValue || 0,
      ethType: formData.productionDetails?.ethType,
      bhMol: formData.productionDetails?.bhMol || 0,
      chMol: formData.productionDetails?.chMol || 0,
      syMol: formData.productionDetails?.syMol || 0,
      alcohol: formData.productionDetails?.alcohol || 0,
    }),
    [
      formData.productionDetails?.ena,
      formData.productionDetails?.is,
      formData.productionDetails?.ethValue,
      formData.productionDetails?.ethType,
      formData.productionDetails?.bhMol,
      formData.productionDetails?.chMol,
      formData.productionDetails?.syMol,
      formData.productionDetails?.alcohol,
    ],
  );

  // Debounce YTD calculations with memoized values
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (formData.productionDetails && previousDayData) {
        const previousYTD = {
          ena: previousDayData?.ena_ytd_prod || 0,
          is: previousDayData?.is_ytd_prod || 0,
          cEth: previousDayData?.c_eth_ytd_prod || 0,
          sEth: previousDayData?.s_eth_ytd_prod || 0,
          bEth: previousDayData?.b_eth_ytd_prod || 0,
        };

        // Calculate new YTD values using memoized production values
        const newYTD = {
          ena: previousYTD.ena + productionValues.ena,
          is: previousYTD.is + productionValues.is,
          cEth:
            previousYTD.cEth +
            (productionValues.ethType === "C-ETH"
              ? productionValues.ethValue
              : 0),
          sEth:
            previousYTD.sEth +
            (productionValues.ethType === "S-ETH"
              ? productionValues.ethValue
              : 0),
          bEth:
            previousYTD.bEth +
            (productionValues.ethType === "B-ETH"
              ? productionValues.ethValue
              : 0),
        };

        setFormData((prev) => ({
          ...prev,
          productionSummary: {
            ...prev.productionSummary,
            ena: { ...prev.productionSummary?.ena, ytdProd: newYTD.ena },
            is: { ...prev.productionSummary?.is, ytdProd: newYTD.is },
            cEth: { ...prev.productionSummary?.cEth, ytdProd: newYTD.cEth },
            sEth: { ...prev.productionSummary?.sEth, ytdProd: newYTD.sEth },
            bEth: { ...prev.productionSummary?.bEth, ytdProd: newYTD.bEth },
          },
        }));
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [productionValues, previousDayData, setFormData]);

  // Debounced Yield and Wash Dist calculations
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (formData.productionDetails) {
        const totalProduction =
          productionValues.ena +
          productionValues.is +
          productionValues.ethValue;
        const totalMol =
          productionValues.bhMol +
          productionValues.chMol +
          productionValues.syMol;

        // Yield = (ENA + IS + ETH) ÷ (BH MOL + CH MOL + SY MOL)
        const yieldValue =
          totalMol > 0 ? Number((totalProduction / totalMol).toFixed(3)) : 0;

        // Wash Dist = ((ENA + IS + ETH) ÷ ALCOHOL) × 100, to 3 significant digits
        let washDist = 0;
        if (productionValues.alcohol > 0) {
          const washDistValue =
            (totalProduction / productionValues.alcohol) * 100;
          washDist = Number(washDistValue.toPrecision(3));
        }

        setFormData((prev) => ({
          ...prev,
          productionDetails: {
            ...prev.productionDetails,
            ["yield"]: yieldValue,
            washDist: washDist,
          },
        }));
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [productionValues, setFormData]);

  // Auto-calculate In House Consumption when power values change
  useEffect(() => {
    if (formData.powerDetails) {
      const inHouseConsumption = calculateInHouseConsumption();

      setFormData((prev) => ({
        ...prev,
        powerDetails: {
          ...prev.powerDetails,
          inHouseCons: Number(inHouseConsumption.toFixed(3)),
        },
      }));
    }
  }, [
    formData.powerDetails?.powerGen,
    formData.powerDetails?.fromDistToSugar,
    formData.powerDetails?.fromSugarToDist,
    formData.powerDetails?.fromKeb,
    setFormData,
  ]);

  // Calculate slop and return reading differences (always positive)
  const calculateSlopDifference = () => {
    const todayValue = formData.lagoonAndSlop?.slopReading || 0;
    const prevValue = previousDayData?.slop_reading || 0;
    return Math.abs(todayValue - prevValue);
  };

  const calculateReturnDifference = () => {
    const todayValue = formData.lagoonAndSlop?.returnReading || 0;
    const prevValue = previousDayData?.return_reading || 0;
    return Math.abs(todayValue - prevValue);
  };

  // Calculate final lagoon and slop result: |X - Y| * 1.23 (always positive)
  const calculateLagoonSlopResult = () => {
    const slopDiff = calculateSlopDifference(); // X (positive)
    const returnDiff = calculateReturnDifference(); // Y (positive)
    return Math.abs(slopDiff - returnDiff) * 1.23;
  };

  // Calculate sugar factory values with automatic calculation
  const calculateSugarFactoryToDate = () => {
    const todayOnDate = formData.sugarFactory?.onDate || 0;
    const prevToDate = previousDayData?.sugar_factory_to_date || 0;
    return prevToDate + todayOnDate;
  };

  const calculateSugarFactoryBalance = () => {
    const baseValue = formData.sugarFactory?.baseValue || 9000;
    const toDate = calculateSugarFactoryToDate();
    return baseValue - toDate;
  };

  // Calculate In House Consumption: Power Generation + From Dist to Sugar + From Sugar to Dist + From KEB
  const calculateInHouseConsumption = () => {
    const powerGen = formData.powerDetails?.powerGen || 0;
    const fromDistToSugar = formData.powerDetails?.fromDistToSugar || 0;
    const fromSugarToDist = formData.powerDetails?.fromSugarToDist || 0;
    const fromKeb = formData.powerDetails?.fromKeb || 0;

    return powerGen + fromDistToSugar + fromSugarToDist + fromKeb;
  };

  // Calculate fermenter total (sum of all 8 fermenter results) - return first 6 digits only
  const calculateFermenterTotal = () => {
    if (!formData.fermenterReadings || !previousDayData) return 0;

    const fields = ["f1", "f2", "f3", "f4", "f5", "f6", "pf1And2", "pf3"];
    const total = fields.reduce((sum, field) => {
      const todayValue =
        formData.fermenterReadings?.[
          field as keyof typeof formData.fermenterReadings
        ] || 0;
      const prevValue =
        previousDayData?.[
          `fermenter_${field === "pf1And2" ? "pf1_and_2" : field}`
        ] || 0;
      const result = Math.abs((todayValue - prevValue) * 1.4 * 2600);
      return sum + result;
    }, 0);

    // Return only first 6 digits
    const totalStr = Math.floor(total).toString();
    return parseInt(totalStr.slice(0, 6)) || 0;
  };

  return {
    calculateSlopDifference,
    calculateReturnDifference,
    calculateLagoonSlopResult,
    calculateSugarFactoryToDate,
    calculateSugarFactoryBalance,
    calculateInHouseConsumption,
    calculateFermenterTotal,
  };
};
