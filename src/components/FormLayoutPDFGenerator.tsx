import React from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { useProductionData } from "@/hooks/useProductionData";
import { useAuth } from "@/hooks/useAuth";

interface FormLayoutPDFGeneratorProps {
  data?: any;
  date?: string;
  variant?: "default" | "outline";
  size?: "default" | "sm";
  className?: string;
}

export const FormLayoutPDFGenerator = ({
  data,
  date,
  variant = "outline",
  size = "default",
  className = "",
}: FormLayoutPDFGeneratorProps) => {
  const { entries, getPreviousDayData } = useProductionData();
  const { user } = useAuth();

  const generateFormLayoutPDF = async () => {
    try {
      const { jsPDF } = await import("jspdf");

      // Use provided data or latest entry
      const pdfData = data || (entries.length > 0 ? entries[0] : null);
      const pdfDate = date || new Date().toISOString().split("T")[0];

      if (!pdfData) {
        toast.error("No data available to generate PDF");
        return;
      }

      console.log("PDF Data Structure:", pdfData);
      console.log("Available keys:", Object.keys(pdfData));

      // Get previous day data for calculations
      const previousDayData = await getPreviousDayData(pdfDate);

      const doc = new jsPDF("p", "mm", "a4");
      const pageWidth = 210;
      const pageHeight = 297;
      let yPos = 20;
      const leftMargin = 15;
      const rightMargin = pageWidth - 15;
      const contentWidth = rightMargin - leftMargin;

      // Helper functions
      const addNewPageIfNeeded = (requiredSpace: number) => {
        if (yPos + requiredSpace > pageHeight - 20) {
          doc.addPage();
          yPos = 20;
          return true;
        }
        return false;
      };

      const addSectionHeader = (title: string) => {
        addNewPageIfNeeded(12);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(37, 99, 235); // Blue color
        doc.text(title, leftMargin, yPos);
        yPos += 8;
      };

      const addField = (
        label: string,
        value: any,
        colPos: number = 1,
        totalCols: number = 2,
        decimalPlaces?: number,
      ) => {
        const colWidth = contentWidth / totalCols;
        const xPos = leftMargin + (colPos - 1) * colWidth;

        addNewPageIfNeeded(8);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);

        let displayValue =
          value !== undefined && value !== null && value !== ""
            ? typeof value === "number"
              ? decimalPlaces !== undefined
                ? Number(value).toFixed(decimalPlaces)
                : Number(value).toLocaleString()
              : String(value)
            : "0";

        // Format decimal places for string numbers if specified
        if (
          decimalPlaces !== undefined &&
          typeof value === "string" &&
          value !== "" &&
          !isNaN(parseFloat(value))
        ) {
          displayValue = parseFloat(value).toFixed(decimalPlaces);
        }

        const fieldText = `${label}: ${displayValue}`;
        doc.text(fieldText, xPos, yPos);

        if (colPos === totalCols) yPos += 6;
      };

      // Enhanced getValue function matching UnifiedPDFExport logic
      const getValue = (dbField: string, formPath?: string) => {
        // Try database field first
        if (
          pdfData[dbField] !== undefined &&
          pdfData[dbField] !== null &&
          pdfData[dbField] !== ""
        ) {
          return pdfData[dbField];
        }

        // Try form data structure if formPath provided
        if (formPath) {
          const pathParts = formPath.split(".");
          let value = pdfData;
          for (const part of pathParts) {
            if (value && typeof value === "object") {
              value = value[part];
            } else {
              value = undefined;
              break;
            }
          }
          if (value !== undefined && value !== null && value !== "") {
            return value;
          }
        }

        return 0;
      };

      // PDF Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(37, 99, 235);
      doc.text("Production Pulse Reports", leftMargin, yPos);
      yPos += 6;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Date: ${pdfDate}`, leftMargin, yPos);
      doc.text(
        `Generated: ${new Date().toLocaleString()}`,
        leftMargin + 60,
        yPos,
      );
      doc.text(
        `User: ${user?.email?.split("@")[0] || "Unknown"}`,
        leftMargin + 120,
        yPos,
      );
      yPos += 12;

      // SECTION 1: Entry Details
      addSectionHeader("Entry Details");
      addField("Date", pdfDate, 1, 2);
      addField("Time", getValue("timestamp", "timestamp") || "05:00:00", 2, 2);
      yPos += 4;

      // SECTION 2: Position Levels with Calculations (First in form order)
      addSectionHeader("Position Levels");
      addField("CV-1 (m)", getValue("cv1", "positionLevels.cv1"), 1, 4);
      addField("CV-2 (m)", getValue("cv2", "positionLevels.cv2"), 2, 4);
      addField("CV-3 (m)", getValue("cv3", "positionLevels.cv3"), 3, 4);
      addField("PF-1 (m)", getValue("pf1", "positionLevels.pf1"), 4, 4);
      addField("PF-2 (m)", getValue("pf2", "positionLevels.pf2"), 1, 4);
      addField("PF-3 (m)", getValue("pf3", "positionLevels.pf3"), 2, 4);
      addField("F-1 (m)", getValue("f1", "positionLevels.f1"), 3, 4);
      addField("F-2 (m)", getValue("f2", "positionLevels.f2"), 4, 4);
      addField("F-3 (m)", getValue("f3", "positionLevels.f3"), 1, 4);
      addField("F-4 (m)", getValue("f4", "positionLevels.f4"), 2, 4);
      addField("F-5 (m)", getValue("f5", "positionLevels.f5"), 3, 4);
      addField("F-6 (m)", getValue("f6", "positionLevels.f6"), 4, 4);
      addField("WHT (m)", getValue("wht", "positionLevels.wht"), 1, 2);

      // Position Levels Calculation
      if (previousDayData) {
        const f1Today = Number(getValue("f1", "positionLevels.f1")) || 0;
        const f2Today = Number(getValue("f2", "positionLevels.f2")) || 0;
        const f3Today = Number(getValue("f3", "positionLevels.f3")) || 0;
        const f4Today = Number(getValue("f4", "positionLevels.f4")) || 0;
        const f5Today = Number(getValue("f5", "positionLevels.f5")) || 0;
        const f6Today = Number(getValue("f6", "positionLevels.f6")) || 0;
        const whtToday = Number(getValue("wht", "positionLevels.wht")) || 0;

        const f1Prev = Number(previousDayData.f1) || 0;
        const f2Prev = Number(previousDayData.f2) || 0;
        const f3Prev = Number(previousDayData.f3) || 0;
        const f4Prev = Number(previousDayData.f4) || 0;
        const f5Prev = Number(previousDayData.f5) || 0;
        const f6Prev = Number(previousDayData.f6) || 0;
        const whtPrev = Number(previousDayData.wht) || 0;

        const positionSum =
          Math.abs(f1Today - f1Prev) +
          Math.abs(f2Today - f2Prev) +
          Math.abs(f3Today - f3Prev) +
          Math.abs(f4Today - f4Prev) +
          Math.abs(f5Today - f5Prev) +
          Math.abs(f6Today - f6Prev) +
          Math.abs(whtToday - whtPrev);
        const positionOutput = (positionSum * 43870) / 2600;
        addField("Calculated Output", positionOutput.toFixed(2), 2, 2);
      }
      yPos += 4;

      // SECTION 3: Molasses Tanks
      addSectionHeader("Molasses Tanks");
      addField(
        "Storage Tank 1 (MT)",
        getValue("molasses_storage_tank1", "molassesTanks.storageTask1"),
        1,
        4,
      );
      addField(
        "Storage Tank 2 (MT)",
        getValue("molasses_storage_tank2", "molassesTanks.storageTask2"),
        2,
        4,
      );
      addField(
        "Day Tank (MT)",
        getValue("molasses_day_tank", "molassesTanks.dayTank"),
        3,
        4,
      );
      addField(
        "Receiving Tank (MT)",
        getValue("molasses_receiving_tank", "molassesTanks.receivingTank"),
        4,
        4,
      );
      yPos += 4;

      // SECTION 4: Wash and Brix Values
      addSectionHeader("Wash and Brix Values");
      addField(
        "Spent Wash Brix From Plant",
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
        "From SWST to Evapn Feed",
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
      yPos += 4;

      // SECTION 5: WTP Details & Totalisers
      addSectionHeader("WTP Details & Totalisers");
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
        "Evap Feed Totaliser",
        getValue("evap_feed_totaliser", "wtpAndTotalisers.evapFeedTotaliser"),
        3,
        4,
      );
      addField(
        "PCTP Inlet Totaliser",
        getValue("pctp_inlet_totaliser", "wtpAndTotalisers.pctpInletTotaliser"),
        4,
        4,
      );
      addField(
        "WTP Raw Water Totaliser",
        getValue(
          "wtp_raw_water_totaliser",
          "wtpAndTotalisers.wtpRawWaterTotaliser",
        ),
        1,
        1,
      );
      yPos += 4;

      // Wash Feed Tracking
      addSectionHeader("Wash Feed Tracking");
      addField(
        "RS Feed Tank Dip",
        getValue("rs_feed_tank_dip", "washFeedTracking.rsFeedTankDip"),
        1,
        3,
      );
      addField(
        "Wash Feed as per PLC",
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
        "SP Wash Out to Lagoon Near PHE",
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

      // Wash Feed Results
      if (previousDayData) {
        yPos += 2;
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text("Results (|Today - Previous|):", leftMargin, yPos);
        yPos += 4;

        const fermWashResult = Math.abs(
          (getValue("ferm_wash_near_phe") || 0) -
            (previousDayData.ferm_wash_near_phe || 0),
        );
        const spWashResult = Math.abs(
          (getValue("sp_wash_out_to_lagoon") || 0) -
            (previousDayData.sp_wash_out_to_lagoon || 0),
        );
        const cswResult = Math.abs(
          (getValue("csw_to_boiler") || 0) -
            (previousDayData.csw_to_boiler || 0),
        );

        addField("Ferm Wash Result", Math.round(fermWashResult), 1, 3);
        addField("SP Wash Result", Math.round(spWashResult), 2, 3);
        addField("CSW Result", Math.round(cswResult), 3, 3);
      }
      yPos += 4;

      // Fermenter Readings Section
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

      // Fermenter Results
      if (previousDayData) {
        yPos += 2;
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(
          "Results (|Today - Previous| x 1.40 x 2600):",
          leftMargin,
          yPos,
        );
        yPos += 4;

        const fermenterFields = [
          { key: "fermenter_f1", dbKey: "fermenter_f1", label: "F1 Result" },
          { key: "fermenter_f2", dbKey: "fermenter_f2", label: "F2 Result" },
          { key: "fermenter_f3", dbKey: "fermenter_f3", label: "F3 Result" },
          { key: "fermenter_f4", dbKey: "fermenter_f4", label: "F4 Result" },
          { key: "fermenter_f5", dbKey: "fermenter_f5", label: "F5 Result" },
          { key: "fermenter_f6", dbKey: "fermenter_f6", label: "F6 Result" },
          {
            key: "fermenter_pf1_and_2",
            dbKey: "fermenter_pf1_and_2",
            label: "PF1&2 Result",
          },
          { key: "fermenter_pf3", dbKey: "fermenter_pf3", label: "PF3 Result" },
        ];

        let fermenterTotal = 0;
        fermenterFields.forEach((field, index) => {
          const todayValue =
            getValue(
              field.dbKey,
              `fermenterReadings.${field.key.replace("fermenter_", "").replace("pf1_and_2", "pf1And2")}`,
            ) || 0;
          const prevValue = previousDayData[field.dbKey] || 0;
          const result = Math.abs((todayValue - prevValue) * 1.4 * 2600);
          fermenterTotal += result;

          const col = (index % 4) + 1;
          addField(field.label, Math.round(result), col, 4);
        });

        addField("TOTAL FERMENTER RESULT", Math.round(fermenterTotal), 1, 2);
      }
      yPos += 4;

      // Molasses Batch Readings
      addSectionHeader("Molasses Batch Readings");
      addField(
        "Batch Total in Dips",
        getValue(
          "batch_total_in_dips",
          "molassesBatchReadings.batchTotalInDips",
        ),
        1,
        2,
      );
      addField(
        "Totaliser Total in Tons",
        getValue(
          "totaliser_total_in_tons",
          "molassesBatchReadings.totaliserTotalInTons",
        ),
        2,
        2,
      );

      // Molasses Results
      if (previousDayData) {
        yPos += 2;
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text("Results:", leftMargin, yPos);
        yPos += 4;

        const todayBatch = getValue("batch_total_in_dips") || 0;
        const prevBatch = previousDayData.batch_total_in_dips || 0;
        const todayTotaliser = getValue("totaliser_total_in_tons") || 0;
        const prevTotaliser = previousDayData.totaliser_total_in_tons || 0;

        const batchDiff = Math.abs(todayBatch - prevBatch);
        const totaliserDiff = Math.abs(todayTotaliser - prevTotaliser);
        const finalResult = Math.abs(batchDiff - totaliserDiff);

        addField("Batch Diff", Math.round(batchDiff), 1, 3);
        addField("Totaliser Diff", Math.round(totaliserDiff), 2, 3);
        addField("Final Result", Math.round(finalResult), 3, 3);
      }
      yPos += 4;

      // Production Summary Table
      addSectionHeader("Production Summary");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(37, 99, 235);
      doc.text("Product", leftMargin, yPos);
      doc.text("YTD PROD", leftMargin + 35, yPos);
      doc.text("STOCK", leftMargin + 70, yPos);
      doc.text("MONTH PROD", leftMargin + 100, yPos);
      doc.text("SALES", leftMargin + 140, yPos);
      yPos += 6;

      const products = ["ENA", "C-ETH", "IS", "S-ETH", "B-ETH"];
      const productData = [
        {
          ytd: getValue("ena_ytd_prod", "productionSummary.ena.ytdProd"),
          stock: getValue("ena_stock", "productionSummary.ena.stock"),
          month: getValue(
            "ena_month_prodn",
            "productionSummary.ena.monthProdn",
          ),
          sales: getValue("sales_ena", "sales.enaSales"),
        },
        {
          ytd: getValue("c_eth_ytd_prod", "productionSummary.cEth.ytdProd"),
          stock: getValue("c_eth_stock", "productionSummary.cEth.stock"),
          month: getValue(
            "c_eth_month_prodn",
            "productionSummary.cEth.monthProdn",
          ),
          sales: getValue("sales_c_eth", "sales.cEthSales"),
        },
        {
          ytd: getValue("is_ytd_prod", "productionSummary.is.ytdProd"),
          stock: getValue("is_stock", "productionSummary.is.stock"),
          month: getValue("is_month_prodn", "productionSummary.is.monthProdn"),
          sales: getValue("sales_is", "sales.isSales"),
        },
        {
          ytd: getValue("s_eth_ytd_prod", "productionSummary.sEth.ytdProd"),
          stock: getValue("s_eth_stock", "productionSummary.sEth.stock"),
          month: getValue(
            "s_eth_month_prodn",
            "productionSummary.sEth.monthProdn",
          ),
          sales: getValue("sales_s_eth", "sales.sEthSales"),
        },
        {
          ytd: getValue("b_eth_ytd_prod", "productionSummary.bEth.ytdProd"),
          stock: getValue("b_eth_stock", "productionSummary.bEth.stock"),
          month: getValue(
            "b_eth_month_prodn",
            "productionSummary.bEth.monthProdn",
          ),
          sales: getValue("sales_b_eth", "sales.bEthSales"),
        },
      ];

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(0, 0, 0);

      productData.forEach((product, index) => {
        doc.text(products[index], leftMargin, yPos);
        doc.text(String(product.ytd || 0), leftMargin + 35, yPos);
        doc.text(String(product.stock || 0), leftMargin + 70, yPos);
        doc.text(String(product.month || 0), leftMargin + 100, yPos);
        doc.text(String(product.sales || 0), leftMargin + 140, yPos);
        yPos += 5;
      });

      // Add separator line
      doc.line(leftMargin, yPos, leftMargin + 175, yPos);
      yPos += 3;

      // Add totals row
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      const totalYtd = productData.reduce(
        (sum, product) => sum + (Number(product.ytd) || 0),
        0,
      );
      const totalStock = productData.reduce(
        (sum, product) => sum + (Number(product.stock) || 0),
        0,
      );
      const totalMonth = productData.reduce(
        (sum, product) => sum + (Number(product.month) || 0),
        0,
      );
      const totalSales = productData.reduce(
        (sum, product) => sum + (Number(product.sales) || 0),
        0,
      );

      doc.text("TOTAL", leftMargin, yPos);
      doc.text(String(Math.round(totalYtd)), leftMargin + 35, yPos);
      doc.text(String(Math.round(totalStock)), leftMargin + 70, yPos);
      doc.text(String(Math.round(totalMonth)), leftMargin + 100, yPos);
      doc.text(String(Math.round(totalSales)), leftMargin + 140, yPos);
      yPos += 8;

      // Production Details Section
      addSectionHeader("Production Details");
      addField(
        "ENA (BL)",
        getValue("production_ena", "productionDetails.ena"),
        1,
        4,
      );
      addField(
        "IS (BL)",
        getValue("production_is", "productionDetails.is"),
        2,
        4,
      );
      addField(
        "ETH Type",
        getValue("production_eth_type", "productionDetails.ethType") || "C-ETH",
        3,
        4,
      );
      addField(
        "ETH (BL)",
        getValue("production_eth", "productionDetails.ethValue"),
        4,
        4,
      );
      addField(
        "BH Mol",
        getValue("production_bh_mol", "productionDetails.bhMol"),
        1,
        4,
      );
      addField(
        "CH Mol",
        getValue("production_ch_mol", "productionDetails.chMol"),
        2,
        4,
      );
      addField(
        "SY Mol",
        getValue("production_sy_mol", "productionDetails.syMol"),
        3,
        4,
      );
      addField(
        "Alcohol (BL)",
        getValue("production_alcohol", "productionDetails.alcohol"),
        4,
        4,
      );
      addField(
        "Wash Dist (KL)",
        getValue("production_wash_dist", "productionDetails.washDist"),
        1,
        4,
      );
      addField(
        "Yield (%)",
        getValue("production_yield", "productionDetails.yield"),
        2,
        4,
      );
      addField("FE", getValue("production_fe", "productionDetails.fe"), 3, 4);
      addField("DE", getValue("production_de", "productionDetails.de"), 4, 4);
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
      yPos += 4;

      // Sales Section
      addSectionHeader("Sales");
      addField("ENA Sales", getValue("sales_ena", "sales.enaSales"), 1, 5);
      addField("C-ETH Sales", getValue("sales_c_eth", "sales.cEthSales"), 2, 5);
      addField("IS Sales", getValue("sales_is", "sales.isSales"), 3, 5);
      addField("S-ETH Sales", getValue("sales_s_eth", "sales.sEthSales"), 4, 5);
      addField("B-ETH Sales", getValue("sales_b_eth", "sales.bEthSales"), 5, 5);
      yPos += 4;

      // Sugar Factory Section
      addSectionHeader("Sugar Factory");
      addField(
        "On Date",
        getValue("sugar_factory_on_date", "sugarFactory.onDate"),
        1,
        4,
      );

      // Sugar Factory calculations
      const onDate =
        getValue("sugar_factory_on_date", "sugarFactory.onDate") || 0;
      const baseValue =
        getValue("sugar_factory_base_value", "sugarFactory.baseValue") || 9000;
      let toDate =
        getValue("sugar_factory_to_date", "sugarFactory.toDate") || 0;
      let balance =
        getValue("sugar_factory_balance", "sugarFactory.balance") || 0;

      if (previousDayData) {
        const prevToDate = previousDayData.sugar_factory_to_date || 0;
        toDate = prevToDate + onDate;
        balance = baseValue - toDate;
      }

      addField("To Date", toDate, 2, 4);
      addField("Balance", balance, 3, 4);
      addField("Base Value", baseValue, 4, 4);
      yPos += 4;

      // Material Balance Section
      addSectionHeader("Material Balance");

      // Coal
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(37, 99, 235);
      doc.text("Coal (MT):", leftMargin, yPos);
      yPos += 5;
      addField("Opening Balance", getValue("coal_ob", "coalDetails.ob"), 1, 4);
      addField("Received", getValue("coal_rec", "coalDetails.rec"), 2, 4);
      addField("Consumed", getValue("coal_cons", "coalDetails.cons"), 3, 4);
      addField("Closing Balance", getValue("coal_cb", "coalDetails.cb"), 4, 4);

      // Bagasse
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(37, 99, 235);
      doc.text("Bagasse (MT):", leftMargin, yPos);
      yPos += 5;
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
      doc.setFontSize(9);
      doc.setTextColor(37, 99, 235);
      doc.text("B-HY (MT):", leftMargin, yPos);
      yPos += 5;
      addField("Opening Balance", getValue("bhy_ob", "bhyDetails.ob"), 1, 4);
      addField("Received", getValue("bhy_rec", "bhyDetails.rec"), 2, 4);
      addField("Consumed", getValue("bhy_cons", "bhyDetails.cons"), 3, 4);
      addField("Closing Balance", getValue("bhy_cb", "bhyDetails.cb"), 4, 4);
      yPos += 4;

      // Boiler Details
      addSectionHeader("Boiler Details");
      addField(
        "Steam Generation (TPH)",
        getValue("boiler_steam_gen", "boilerDetails.steamGen"),
        1,
        3,
        3,
      );
      addField(
        "Slop Consumption (KL)",
        getValue("boiler_slop_cons", "boilerDetails.sllopCons"),
        2,
        3,
        3,
      );
      addField(
        "Feed Water Consumption",
        getValue("boiler_feed_water_cons", "boilerDetails.feedWaterCons"),
        3,
        3,
        3,
      );
      yPos += 4;

      // Power Details
      addSectionHeader("Power Details");
      addField(
        "Power Generation (MW)",
        getValue("power_gen", "powerDetails.powerGen"),
        1,
        4,
      );
      addField(
        "In-House Consumption (MW)",
        getValue("power_in_house_cons", "powerDetails.inHouseCons"),
        2,
        4,
      );
      addField(
        "From Dist to Sugar (MW)",
        getValue("power_from_dist_to_sugar", "powerDetails.fromDistToSugar"),
        3,
        4,
      );
      addField(
        "From Sugar to Dist (MW)",
        getValue("power_from_sugar_to_dist", "powerDetails.fromSugarToDist"),
        4,
        4,
      );
      addField(
        "From KEB (MW)",
        getValue("power_from_keb", "powerDetails.fromKeb"),
        1,
        1,
      );
      yPos += 4;

      // Lagoon & Slop Data
      addSectionHeader("Lagoon & Slop Data");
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

      // Lagoon Results
      if (previousDayData) {
        yPos += 2;
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text("Results (|Today - Previous|):", leftMargin, yPos);
        yPos += 4;

        const slopResult = Math.abs(
          (getValue("slop_reading") || 0) - (previousDayData.slop_reading || 0),
        );
        const returnResult = Math.abs(
          (getValue("return_reading") || 0) -
            (previousDayData.return_reading || 0),
        );

        addField("Slop Result", Math.round(slopResult), 1, 2);
        addField("Return Result", Math.round(returnResult), 2, 2);
      }

      // Footer
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - 40, pageHeight - 10);
        doc.text(
          `Production Pulse Reports - ${pdfDate}`,
          leftMargin,
          pageHeight - 10,
        );
      }

      doc.save(`Production-Report-${pdfDate}.pdf`);
      toast.success("PDF report generated successfully!");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF report");
    }
  };

  return (
    <Button
      onClick={generateFormLayoutPDF}
      variant={variant}
      size={size}
      className={`flex items-center gap-2 ${className}`}
    >
      <Download className="h-4 w-4" />
      Download PDF
    </Button>
  );
};
