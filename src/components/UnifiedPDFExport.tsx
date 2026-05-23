import React from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";

interface UnifiedPDFExportProps {
  data: any;
  date: string;
  variant?: "default" | "outline";
  size?: "default" | "sm";
  className?: string;
}

export const UnifiedPDFExport = ({
  data,
  date,
  variant = "outline",
  size = "default",
  className = "",
}: UnifiedPDFExportProps) => {
  const generatePDF = async () => {
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();

      // Set up fonts and colors
      const primaryColor = [37, 99, 235]; // Blue
      const secondaryColor = [75, 85, 99]; // Gray
      const accentColor = [16, 185, 129]; // Green

      let yPos = 25;
      const margin = 20;
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      const contentWidth = pageWidth - margin * 2;

      // Helper functions
      const addNewPageIfNeeded = (requiredSpace: number) => {
        if (yPos + requiredSpace > pageHeight - 40) {
          doc.addPage();
          yPos = 25;
          return true;
        }
        return false;
      };

      const addSectionHeader = (title: string, size: number = 14) => {
        addNewPageIfNeeded(20);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(size);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text(title, margin, yPos);
        yPos += size === 16 ? 15 : 12;
      };

      const addField = (
        label: string,
        value: any,
        col: number = 1,
        totalCols: number = 2,
        decimalPlaces?: number,
      ) => {
        const colWidth = contentWidth / totalCols;
        const xPos = margin + (col - 1) * colWidth;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(
          secondaryColor[0],
          secondaryColor[1],
          secondaryColor[2],
        );

        let displayValue = value !== undefined && value !== null ? value : 0;

        // Format decimal places if specified
        if (decimalPlaces !== undefined && typeof displayValue === "number") {
          displayValue = displayValue.toFixed(decimalPlaces);
        } else if (decimalPlaces !== undefined && displayValue !== 0) {
          displayValue = parseFloat(displayValue || 0).toFixed(decimalPlaces);
        }

        const text = `${label}: ${displayValue}`;

        doc.text(text, xPos, yPos);
        if (col === totalCols) yPos += 8;
      };

      const addTable = (headers: string[], rows: any[][]) => {
        const tableStartY = yPos;
        const colWidth = contentWidth / headers.length;

        addNewPageIfNeeded(rows.length * 8 + 25);

        // Headers with background
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.setFillColor(240, 248, 255);
        doc.rect(margin, yPos - 4, contentWidth, 12, "F");

        headers.forEach((header, i) => {
          doc.text(header, margin + i * colWidth + 2, yPos + 2);
        });
        yPos += 12;

        // Rows
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(
          secondaryColor[0],
          secondaryColor[1],
          secondaryColor[2],
        );

        rows.forEach((row, rowIndex) => {
          if (rowIndex % 2 === 0) {
            doc.setFillColor(250, 250, 250);
            doc.rect(margin, yPos - 3, contentWidth, 10, "F");
          }

          row.forEach((cell, i) => {
            const cellValue = cell !== undefined && cell !== null ? cell : 0;
            doc.text(String(cellValue), margin + i * colWidth + 2, yPos + 2);
          });
          yPos += 10;
        });

        yPos += 8;
      };

      // DOCUMENT HEADER
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text("Production Report", margin, yPos);
      yPos += 12;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(12);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text(`Date: ${date}`, margin, yPos);
      doc.text(`Generated: ${new Date().toLocaleString()}`, margin + 80, yPos);
      yPos += 18;

      // Helper function to get value from both database fields and form data
      const getValue = (dbField: string, formPath: string) => {
        // Try database field first
        if (data[dbField] !== undefined && data[dbField] !== null) {
          return data[dbField];
        }

        // Try form data structure
        const pathParts = formPath.split(".");
        let value = data;
        for (const part of pathParts) {
          if (value && typeof value === "object") {
            value = value[part];
          } else {
            value = undefined;
            break;
          }
        }
        return value || 0;
      };

      // PRODUCTION SUMMARY TABLE
      addSectionHeader("Production Summary");
      const summaryHeaders = [
        "Product",
        "YTD Prod",
        "Stock",
        "Month Prod",
        "Sales",
      ];
      const summaryRows = [
        [
          "ENA",
          getValue("ena_ytd_prod", "productionSummary.ena.ytdProd"),
          getValue("ena_stock", "productionSummary.ena.stock"),
          getValue("ena_month_prodn", "productionSummary.ena.monthProdn"),
          getValue("sales_ena", "sales.enaSales"),
        ],
        [
          "C-ETH",
          getValue("c_eth_ytd_prod", "productionSummary.cEth.ytdProd"),
          getValue("c_eth_stock", "productionSummary.cEth.stock"),
          getValue("c_eth_month_prodn", "productionSummary.cEth.monthProdn"),
          getValue("sales_c_eth", "sales.cEthSales"),
        ],
        [
          "IS",
          getValue("is_ytd_prod", "productionSummary.is.ytdProd"),
          getValue("is_stock", "productionSummary.is.stock"),
          getValue("is_month_prodn", "productionSummary.is.monthProdn"),
          getValue("sales_is", "sales.isSales"),
        ],
        [
          "S-ETH",
          getValue("s_eth_ytd_prod", "productionSummary.sEth.ytdProd"),
          getValue("s_eth_stock", "productionSummary.sEth.stock"),
          getValue("s_eth_month_prodn", "productionSummary.sEth.monthProdn"),
          getValue("sales_s_eth", "sales.sEthSales"),
        ],
        [
          "B-ETH",
          getValue("b_eth_ytd_prod", "productionSummary.bEth.ytdProd"),
          getValue("b_eth_stock", "productionSummary.bEth.stock"),
          getValue("b_eth_month_prodn", "productionSummary.bEth.monthProdn"),
          getValue("sales_b_eth", "sales.bEthSales"),
        ],
      ];
      addTable(summaryHeaders, summaryRows);

      // SALES SECTION
      addSectionHeader("Sales Details");
      addField("ENA Sales", getValue("sales_ena", "sales.enaSales"), 1, 5);
      addField("C-ETH Sales", getValue("sales_c_eth", "sales.cEthSales"), 2, 5);
      addField("IS Sales", getValue("sales_is", "sales.isSales"), 3, 5);
      addField("S-ETH Sales", getValue("sales_s_eth", "sales.sEthSales"), 4, 5);
      addField("B-ETH Sales", getValue("sales_b_eth", "sales.bEthSales"), 5, 5);

      // PRODUCTION DETAILS
      addSectionHeader("Production Details");
      addField(
        "ENA (BL)",
        getValue("production_ena", "productionDetails.ena"),
        1,
        3,
      );
      addField(
        "IS (BL)",
        getValue("production_is", "productionDetails.is"),
        2,
        3,
      );
      addField(
        "ETH Type",
        getValue("production_eth_type", "productionDetails.ethType"),
        3,
        3,
      );
      addField(
        "ETH (BL)",
        getValue("production_eth", "productionDetails.ethValue"),
        1,
        3,
      );
      addField(
        "BH Mol",
        getValue("production_bh_mol", "productionDetails.bhMol"),
        2,
        3,
      );
      addField(
        "CH Mol",
        getValue("production_ch_mol", "productionDetails.chMol"),
        3,
        3,
      );
      addField(
        "SY Mol",
        getValue("production_sy_mol", "productionDetails.syMol"),
        1,
        3,
      );
      addField(
        "Alcohol (BL)",
        getValue("production_alcohol", "productionDetails.alcohol"),
        2,
        3,
      );
      addField(
        "Wash Dist (KL)",
        getValue("production_wash_dist", "productionDetails.washDist"),
        3,
        3,
      );
      addField(
        "Yield (%)",
        getValue("production_yield", "productionDetails.yield"),
        1,
        3,
      );
      addField("FE", getValue("production_fe", "productionDetails.fe"), 2, 3);
      addField("DE", getValue("production_de", "productionDetails.de"), 3, 3);
      addField(
        "TRS (%)",
        getValue("production_trs_percent", "productionDetails.trsPercent"),
        1,
        2,
      );
      addField(
        "FS (%)",
        getValue("production_fs_percent", "productionDetails.fsPercent"),
        2,
        2,
      );

      // POSITION LEVELS
      addSectionHeader("Position Levels & Tank Readings");
      addField("CV-1", getValue("cv1", "positionLevels.cv1"), 1, 4);
      addField("CV-2", getValue("cv2", "positionLevels.cv2"), 2, 4);
      addField("CV-3", getValue("cv3", "positionLevels.cv3"), 3, 4);
      addField("PF-1", getValue("pf1", "positionLevels.pf1"), 4, 4);
      addField("PF-2", getValue("pf2", "positionLevels.pf2"), 1, 4);
      addField("PF-3", getValue("pf3", "positionLevels.pf3"), 2, 4);
      addField("F-1", getValue("f1", "positionLevels.f1"), 3, 4);
      addField("F-2", getValue("f2", "positionLevels.f2"), 4, 4);
      addField("F-3", getValue("f3", "positionLevels.f3"), 1, 4);
      addField("F-4", getValue("f4", "positionLevels.f4"), 2, 4);
      addField("F-5", getValue("f5", "positionLevels.f5"), 3, 4);
      addField("F-6", getValue("f6", "positionLevels.f6"), 4, 4);
      addField("WHT", getValue("wht", "positionLevels.wht"), 1, 2);
      yPos += 4;

      // MOLASSES TANKS
      addSectionHeader("Molasses Tanks", 12);
      addField(
        "Storage Tank 1",
        getValue("molasses_storage_tank1", "molassesTanks.storageTask1"),
        1,
        4,
      );
      addField(
        "Storage Tank 2",
        getValue("molasses_storage_tank2", "molassesTanks.storageTask2"),
        2,
        4,
      );
      addField(
        "Day Tank",
        getValue("molasses_day_tank", "molassesTanks.dayTank"),
        3,
        4,
      );
      addField(
        "Receiving Tank",
        getValue("molasses_receiving_tank", "molassesTanks.receivingTank"),
        4,
        4,
      );

      // WTP & TOTALISERS
      addSectionHeader("WTP & Totalisers", 12);
      addField(
        "Raw Water Tank",
        getValue("raw_water_tank1", "wtpAndTotalisers.rawWaterTank"),
        1,
        4,
      );
      addField(
        "DM Water Tank",
        getValue("dm_water_tank1", "wtpAndTotalisers.dmWaterTank"),
        2,
        4,
      );
      addField(
        "Filter Water",
        getValue("filter_water", "wtpAndTotalisers.filterWater"),
        3,
        4,
      );
      addField(
        "Soft Water",
        getValue("soft_water", "wtpAndTotalisers.softWater"),
        4,
        4,
      );
      addField("C-Lye", getValue("c_lye", "wtpAndTotalisers.cLye"), 1, 4);
      addField(
        "Cartridge",
        getValue("cartridge", "wtpAndTotalisers.cartridge"),
        2,
        4,
      );
      addField(
        "Evap Feed Total",
        getValue("evap_feed_totaliser", "wtpAndTotalisers.evapFeedTotaliser"),
        3,
        4,
      );
      addField(
        "PCTP Inlet Total",
        getValue("pctp_inlet_totaliser", "wtpAndTotalisers.pctpInletTotaliser"),
        4,
        4,
      );

      // Check if we need page 2
      addNewPageIfNeeded(150);

      // FERMENTER READINGS
      addSectionHeader("Fermenter Readings");
      addField("F-1", getValue("fermenter_f1", "fermenterReadings.f1"), 1, 4);
      addField("F-2", getValue("fermenter_f2", "fermenterReadings.f2"), 2, 4);
      addField("F-3", getValue("fermenter_f3", "fermenterReadings.f3"), 3, 4);
      addField("F-4", getValue("fermenter_f4", "fermenterReadings.f4"), 4, 4);
      addField("F-5", getValue("fermenter_f5", "fermenterReadings.f5"), 1, 4);
      addField("F-6", getValue("fermenter_f6", "fermenterReadings.f6"), 2, 4);
      addField(
        "PF-1 & 2",
        getValue("fermenter_pf1_and_2", "fermenterReadings.pf1And2"),
        3,
        4,
      );
      addField(
        "PF-3",
        getValue("fermenter_pf3", "fermenterReadings.pf3"),
        4,
        4,
      );

      // WASH FEED TRACKING
      addSectionHeader("Wash Feed Tracking", 12);
      addField(
        "RS Feed Tank Dip",
        getValue("rs_feed_tank_dip", "washFeedTracking.rsFeedTankDip"),
        1,
        3,
      );
      addField(
        "Wash Feed PLC",
        getValue("wash_feed_as_per_plc", "washFeedTracking.washFeedAsPerPlc"),
        2,
        3,
      );
      addField(
        "Ferm Wash Near PHE",
        getValue("ferm_wash_near_phe", "washFeedTracking.fermWashNearPhe"),
        3,
        3,
      );
      addField(
        "SP Wash to Lagoon",
        getValue(
          "sp_wash_out_to_lagoon",
          "washFeedTracking.spWashOutToLagoonNearPhe",
        ),
        1,
        3,
      );
      addField(
        "CSW to Boiler",
        getValue("csw_to_boiler", "washFeedTracking.cswToBoiler"),
        2,
        3,
      );

      // MOLASSES BATCH READINGS
      addSectionHeader("Molasses Batch", 12);
      addField(
        "Batch Total (Dips)",
        getValue(
          "batch_total_in_dips",
          "molassesBatchReadings.batchTotalInDips",
        ),
        1,
        2,
      );
      addField(
        "Totaliser (Tons)",
        getValue(
          "totaliser_total_in_tons",
          "molassesBatchReadings.totaliserTotalInTons",
        ),
        2,
        2,
      );

      // MATERIAL BALANCE
      addSectionHeader("Material Balance (MT)");

      // Coal
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.text("Coal:", margin, yPos);
      yPos += 8;
      addField("Opening Balance", getValue("coal_ob", "coalDetails.ob"), 1, 4);
      addField("Received", getValue("coal_rec", "coalDetails.rec"), 2, 4);
      addField("Consumed", getValue("coal_cons", "coalDetails.cons"), 3, 4);
      addField("Closing Balance", getValue("coal_cb", "coalDetails.cb"), 4, 4);

      // Bagasse
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.text("Bagasse:", margin, yPos);
      yPos += 8;
      addField(
        "Opening Balance",
        getValue("bagasse_ob", "bagasseDetails.ob"),
        1,
        4,
      );
      addField("Received", getValue("bagasse_rec", "bagasseDetails.rec"), 2, 4);
      addField(
        "Consumed",
        getValue("bagasse_cons", "bagasseDetails.cons"),
        3,
        4,
      );
      addField(
        "Closing Balance",
        getValue("bagasse_cb", "bagasseDetails.cb"),
        4,
        4,
      );

      // B-HY
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.text("B-HY:", margin, yPos);
      yPos += 8;
      addField("Opening Balance", getValue("bhy_ob", "bhyDetails.ob"), 1, 4, 3);
      addField("Received", getValue("bhy_rec", "bhyDetails.rec"), 2, 4, 3);
      addField("Consumed", getValue("bhy_cons", "bhyDetails.cons"), 3, 4, 3);
      addField("Closing Balance", getValue("bhy_cb", "bhyDetails.cb"), 4, 4, 3);

      // POWER & UTILITIES
      addSectionHeader("Power & Utilities");
      addField(
        "Power Generation (MW)",
        getValue("power_gen", "powerDetails.powerGen"),
        1,
        3,
        3,
      );
      addField(
        "In-House Consumption",
        getValue("power_in_house_cons", "powerDetails.inHouseCons"),
        2,
        3,
        3,
      );
      addField(
        "From Dist to Sugar",
        getValue("power_from_dist_to_sugar", "powerDetails.fromDistToSugar"),
        3,
        3,
        3,
      );
      addField(
        "From Sugar to Dist",
        getValue("power_from_sugar_to_dist", "powerDetails.fromSugarToDist"),
        1,
        3,
        3,
      );
      addField(
        "From KEB",
        getValue("power_from_keb", "powerDetails.fromKeb"),
        2,
        3,
        3,
      );
      addField(
        "Steam Gen (TPH)",
        getValue("boiler_steam_gen", "boilerDetails.steamGen"),
        3,
        3,
        3,
      );
      addField(
        "Slop Consumption (KL)",
        getValue("boiler_slop_cons", "boilerDetails.sllopCons"),
        1,
        2,
        3,
      );
      addField(
        "Feed Water Consumption",
        getValue("boiler_feed_water_cons", "boilerDetails.feedWaterCons"),
        2,
        2,
        3,
      );

      // WASH & BRIX VALUES
      addSectionHeader("Wash & Brix Values", 12);
      addField(
        "Spent Wash Brix",
        getValue(
          "spent_wash_brix_from_plant",
          "washAndBrix.spentWashBrixFromPlant",
        ),
        1,
        4,
      );
      addField(
        "Conc SP Wash Brix",
        getValue("conc_sp_wash_brix", "washAndBrix.concSpWashBrix"),
        2,
        4,
      );
      addField(
        "SWST to Evapn Feed",
        getValue("from_swst_to_evapn_feed", "washAndBrix.fromSwstToEvapnFeed"),
        3,
        4,
      );
      addField(
        "Feed Rate",
        getValue("feed_rate", "washAndBrix.feedRate"),
        4,
        4,
      );

      // LAGOON & SLOP
      addSectionHeader("Lagoon & Slop Data", 12);
      addField(
        "Lagoon Level at 5AM",
        getValue("lagoon_level_at_5am", "lagoonAndSlop.lagoonLevelAt5am"),
        1,
        3,
        3,
      );
      addField(
        "Slop Reading",
        getValue("slop_reading", "lagoonAndSlop.slopReading"),
        2,
        3,
        3,
      );
      addField(
        "Return Reading",
        getValue("return_reading", "lagoonAndSlop.returnReading"),
        3,
        3,
        3,
      );

      // SUGAR FACTORY
      addSectionHeader("Sugar Factory", 12);
      addField(
        "On Date",
        getValue("sugar_factory_on_date", "sugarFactory.onDate"),
        1,
        4,
      );
      addField(
        "To Date",
        getValue("sugar_factory_to_date", "sugarFactory.toDate"),
        2,
        4,
      );
      addField(
        "Balance",
        getValue("sugar_factory_balance", "sugarFactory.balance"),
        3,
        4,
      );
      addField(
        "Base Value",
        getValue("sugar_factory_base_value", "sugarFactory.baseValue"),
        4,
        4,
      );

      // COMPREHENSIVE CALCULATED RESULTS
      addSectionHeader("Calculated Results & Formulas");

      // Position Levels Calculation
      const positionSum =
        (getValue("f1", "positionLevels.f1") || 0) +
        (getValue("f2", "positionLevels.f2") || 0) +
        (getValue("f3", "positionLevels.f3") || 0) +
        (getValue("f4", "positionLevels.f4") || 0) +
        (getValue("f5", "positionLevels.f5") || 0) +
        (getValue("f6", "positionLevels.f6") || 0) +
        (getValue("wht", "positionLevels.wht") || 0);
      const positionResult = (positionSum * 43870) / 2600;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.text("Position Levels Final Output:", margin, yPos);
      yPos += 8;
      addField("Sum (F1+F2+F3+F4+F5+F6+WHT)", positionSum.toFixed(2), 1, 2);
      addField("Result: (Sum × 43870) ÷ 2600", positionResult.toFixed(2), 2, 2);

      // Fermenter Calculations
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.text(
        "Fermenter Results (|Today - Previous| × 1.40 × 2600):",
        margin,
        yPos,
      );
      yPos += 8;

      if (
        getValue("fermenter_f1_result", "") ||
        getValue("fermenter_total", "")
      ) {
        addField(
          "F1 Result",
          getValue("fermenter_f1_result", "")
            ? Math.round(getValue("fermenter_f1_result", ""))
            : "-",
          1,
          4,
        );
        addField(
          "F2 Result",
          getValue("fermenter_f2_result", "")
            ? Math.round(getValue("fermenter_f2_result", ""))
            : "-",
          2,
          4,
        );
        addField(
          "F3 Result",
          getValue("fermenter_f3_result", "")
            ? Math.round(getValue("fermenter_f3_result", ""))
            : "-",
          3,
          4,
        );
        addField(
          "F4 Result",
          getValue("fermenter_f4_result", "")
            ? Math.round(getValue("fermenter_f4_result", ""))
            : "-",
          4,
          4,
        );
        addField(
          "F5 Result",
          getValue("fermenter_f5_result", "")
            ? Math.round(getValue("fermenter_f5_result", ""))
            : "-",
          1,
          4,
        );
        addField(
          "F6 Result",
          getValue("fermenter_f6_result", "")
            ? Math.round(getValue("fermenter_f6_result", ""))
            : "-",
          2,
          4,
        );
        addField(
          "PF1&2 Result",
          getValue("fermenter_pf1_and_2_result", "")
            ? Math.round(getValue("fermenter_pf1_and_2_result", ""))
            : "-",
          3,
          4,
        );
        addField(
          "PF3 Result",
          getValue("fermenter_pf3_result", "")
            ? Math.round(getValue("fermenter_pf3_result", ""))
            : "-",
          4,
          4,
        );

        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text(
          `Total Fermenter Result: ${getValue("fermenter_total", "") ? Math.round(getValue("fermenter_total", "")) : "0"}`,
          margin,
          yPos,
        );
        yPos += 12;
      }

      // Wash Feed Tracking Results
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.text(
        "Wash Feed Tracking Results (|Today - Previous|):",
        margin,
        yPos,
      );
      yPos += 8;

      if (
        getValue("ferm_wash_near_phe_result", "") ||
        getValue("sp_wash_out_to_lagoon_result", "") ||
        getValue("csw_to_boiler_result", "")
      ) {
        addField(
          "Ferm Wash Near PHE",
          getValue("ferm_wash_near_phe_result", "")
            ? Math.round(getValue("ferm_wash_near_phe_result", ""))
            : "-",
          1,
          3,
        );
        addField(
          "SP Wash to Lagoon",
          getValue("sp_wash_out_to_lagoon_result", "")
            ? Math.round(getValue("sp_wash_out_to_lagoon_result", ""))
            : "-",
          2,
          3,
        );
        addField(
          "CSW to Boiler",
          getValue("csw_to_boiler_result", "")
            ? Math.round(getValue("csw_to_boiler_result", ""))
            : "-",
          3,
          3,
        );
      }

      // Molasses Batch Results
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.text("Molasses Batch Results:", margin, yPos);
      yPos += 8;

      if (
        getValue("molasses_batch_diff", "") ||
        getValue("molasses_totaliser_diff", "") ||
        getValue("molasses_final_result", "")
      ) {
        addField(
          "Batch Difference",
          getValue("molasses_batch_diff", "")
            ? Math.round(getValue("molasses_batch_diff", ""))
            : "-",
          1,
          3,
        );
        addField(
          "Totaliser Difference",
          getValue("molasses_totaliser_diff", "")
            ? Math.round(getValue("molasses_totaliser_diff", ""))
            : "-",
          2,
          3,
        );
        addField(
          "Final Result: |(Batch - Total) × 1.23|",
          getValue("molasses_final_result", "")
            ? Math.round(getValue("molasses_final_result", ""))
            : "-",
          3,
          3,
        );
      }

      // Lagoon & Slop Results
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.text("Lagoon & Slop Results (|Today - Previous|):", margin, yPos);
      yPos += 8;

      if (
        getValue("slop_reading_result", "") ||
        getValue("return_reading_result", "")
      ) {
        addField(
          "Slop Reading Result",
          getValue("slop_reading_result", "")
            ? Math.round(getValue("slop_reading_result", ""))
            : "-",
          1,
          2,
        );
        addField(
          "Return Reading Result",
          getValue("return_reading_result", "")
            ? Math.round(getValue("return_reading_result", ""))
            : "-",
          2,
          2,
        );
      }

      // FOOTER
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - 40, pageHeight - 10);
        doc.text(
          "Production Pulse Reports - Generated automatically",
          margin,
          pageHeight - 10,
        );
      }

      // Save the PDF
      doc.save(`production-report-${date}.pdf`);
      toast.success("PDF report generated successfully!");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF report");
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={generatePDF}
      className={`flex items-center gap-2 ${className}`}
    >
      <Download className="h-4 w-4" />
      PDF Report
    </Button>
  );
};
