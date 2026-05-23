import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

interface PDFExportProps {
  data: any;
  date: string;
}

export const PDFExport = ({ data, date }: PDFExportProps) => {
  const { user } = useAuth();

  const generatePDF = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow popups to generate PDF");
      return;
    }

    const formattedDate = format(new Date(date), "dd/MM/yyyy");
    const userName = user?.email?.split("@")[0] || "User";

    // Handle both database entries and form data structures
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
      return value;
    };

    const formatValue = (value: any) => {
      if (value === null || value === undefined || value === "") return "-";
      return typeof value === "number"
        ? value.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        : value;
    };

    const formatPercentage = (value: any) => {
      const numValue = parseFloat(value);
      return isNaN(numValue) ? "-" : `${numValue}%`;
    };

    const formatCalculation = (value: any) => {
      const numValue = parseFloat(value);
      return isNaN(numValue)
        ? "0.00"
        : numValue.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });
    };

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Production Report - ${formattedDate}</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          @page {
            margin: 15mm;
            size: A4;
          }
          body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            font-size: 12px;
            color: #333;
            line-height: 1.4;
          }
          .header {
            text-align: center;
            margin-bottom: 15px;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 8px;
          }
          .header h1 {
            color: #2563eb;
            margin: 0;
            font-size: 20px;
            font-weight: bold;
          }
          .header .user-info {
            font-size: 12px;
            color: #666;
            margin: 3px 0;
          }
          .header .date-info {
            font-size: 14px;
            color: #333;
            font-weight: 600;
            margin: 3px 0;
          }
          .section {
            margin-bottom: 12px;
            break-inside: avoid;
            border: 1px solid #ddd;
            border-radius: 4px;
            padding: 8px;
            background: #fafafa;
          }
          .two-column {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
          }
          @media print {
            .two-column {
              grid-template-columns: 1fr 1fr;
            }
          }
          .section-title {
            font-weight: bold;
            font-size: 14px;
            background: linear-gradient(135deg, #e3f2fd, #bbdefb);
            padding: 8px 12px;
            margin: -8px -8px 10px -8px;
            border-radius: 4px 4px 0 0;
            border-bottom: 2px solid #2196f3;
            text-align: center;
          }
          .data-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 4px;
            margin-bottom: 6px;
          }
          .data-grid-4 {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 4px;
            margin-bottom: 6px;
          }
          .data-item {
            display: flex;
            justify-content: space-between;
            padding: 4px 6px;
            border-bottom: 1px dotted #ccc;
            background: #fff;
            border-radius: 2px;
            font-size: 11px;
          }
          .data-label {
            font-weight: 600;
            color: #374151;
            flex: 1;
          }
          .data-value {
            text-align: right;
            color: #1f2937;
            font-family: 'Courier New', monospace;
            min-width: 35px;
          }
          .production-table {
            width: 100%;
            border-collapse: collapse;
            margin: 8px 0;
            background: #fff;
            font-size: 11px;
          }
          .production-table th,
          .production-table td {
            border: 1px solid #ddd;
            padding: 4px 6px;
            text-align: center;
          }
          .production-table th {
            background: #f0f9ff;
            font-weight: bold;
          }
          .production-table .total-row {
            background: #e8f5e8;
            font-weight: bold;
          }
          .calc-section {
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 4px;
            padding: 8px;
            margin: 8px 0;
          }
          .calc-title {
            font-weight: bold;
            font-size: 13px;
            color: #495057;
            margin-bottom: 6px;
          }
          .calc-result {
            font-size: 14px;
            font-weight: bold;
            color: #007bff;
          }
          @media print {
            body { font-size: 11px; }
            .section { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <!-- HEADER -->
        <div class="header">
          <h1>📊 Daily Production Report</h1>
          <div class="user-info">Generated by: ${userName} | ${new Date().toLocaleString()}</div>
          <div class="date-info">Date: ${formattedDate}</div>
        </div>

        <!-- PRIMARY PRODUCTION DATA -->
        <div class="two-column">
          <div class="section">
            <div class="section-title">🏭 NEW FERMENTER FIELDS</div>
            <div class="data-grid">
              <div class="data-item"><span class="data-label">PF1:</span><span class="data-value">${formatValue(getValue("new_pf1", "newFermenterFields.pf1"))}</span></div>
              <div class="data-item"><span class="data-label">PF2:</span><span class="data-value">${formatValue(getValue("new_pf2", "newFermenterFields.pf2"))}</span></div>
              <div class="data-item"><span class="data-label">PF3:</span><span class="data-value">${formatValue(getValue("new_pf3", "newFermenterFields.pf3"))}</span></div>
              <div class="data-item"><span class="data-label">F-1:</span><span class="data-value">${formatValue(getValue("new_f1", "newFermenterFields.f1"))}</span></div>
              <div class="data-item"><span class="data-label">F-2:</span><span class="data-value">${formatValue(getValue("new_f2", "newFermenterFields.f2"))}</span></div>
              <div class="data-item"><span class="data-label">F-3:</span><span class="data-value">${formatValue(getValue("new_f3", "newFermenterFields.f3"))}</span></div>
              <div class="data-item"><span class="data-label">F-4:</span><span class="data-value">${formatValue(getValue("new_f4", "newFermenterFields.f4"))}</span></div>
              <div class="data-item"><span class="data-label">F-5:</span><span class="data-value">${formatValue(getValue("new_f5", "newFermenterFields.f5"))}</span></div>
              <div class="data-item"><span class="data-label">F-6:</span><span class="data-value">${formatValue(getValue("new_f6", "newFermenterFields.f6"))}</span></div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">📊 POSITION LEVELS</div>
            <div class="data-grid-4">
              <div class="data-item"><span class="data-label">CV-1:</span><span class="data-value">${formatValue(getValue("cv1", "positionLevels.cv1"))}m</span></div>
              <div class="data-item"><span class="data-label">CV-2:</span><span class="data-value">${formatValue(getValue("cv2", "positionLevels.cv2"))}m</span></div>
              <div class="data-item"><span class="data-label">CV-3:</span><span class="data-value">${formatValue(getValue("cv3", "positionLevels.cv3"))}m</span></div>
              <div class="data-item"><span class="data-label">PF-1:</span><span class="data-value">${formatValue(getValue("pf1", "positionLevels.pf1"))}m</span></div>
              <div class="data-item"><span class="data-label">PF-2:</span><span class="data-value">${formatValue(getValue("pf2", "positionLevels.pf2"))}m</span></div>
              <div class="data-item"><span class="data-label">PF-3:</span><span class="data-value">${formatValue(getValue("pf3", "positionLevels.pf3"))}m</span></div>
              <div class="data-item"><span class="data-label">F-1:</span><span class="data-value">${formatValue(getValue("f1", "positionLevels.f1"))}m</span></div>
              <div class="data-item"><span class="data-label">F-2:</span><span class="data-value">${formatValue(getValue("f2", "positionLevels.f2"))}m</span></div>
              <div class="data-item"><span class="data-label">F-3:</span><span class="data-value">${formatValue(getValue("f3", "positionLevels.f3"))}m</span></div>
              <div class="data-item"><span class="data-label">F-4:</span><span class="data-value">${formatValue(getValue("f4", "positionLevels.f4"))}m</span></div>
              <div class="data-item"><span class="data-label">F-5:</span><span class="data-value">${formatValue(getValue("f5", "positionLevels.f5"))}m</span></div>
              <div class="data-item"><span class="data-label">F-6:</span><span class="data-value">${formatValue(getValue("f6", "positionLevels.f6"))}m</span></div>
              <div class="data-item"><span class="data-label">WHT:</span><span class="data-value">${formatValue(getValue("wht", "positionLevels.wht"))}m</span></div>
            </div>
            <div class="calc-section">
              <div class="calc-title">Position Levels Final Output Calculation:</div>
              <div class="calc-result">${formatCalculation((((getValue("f1", "positionLevels.f1") || 0) + (getValue("f2", "positionLevels.f2") || 0) + (getValue("f3", "positionLevels.f3") || 0) + (getValue("f4", "positionLevels.f4") || 0) + (getValue("f5", "positionLevels.f5") || 0) + (getValue("f6", "positionLevels.f6") || 0) + (getValue("wht", "positionLevels.wht") || 0)) * 43870) / 2600)}</div>
              <div style="font-size: 10px; color: #666;">Formula: ((F1+F2+F3+F4+F5+F6+WHT) × 43870) ÷ 2600</div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Molasses Tanks</h4>
            <div class="data-grid-4">
              <div class="data-item"><span class="data-label">Storage Tank 1:</span><span class="data-value">${formatValue(data.molasses_storage_tank1)}</span></div>
              <div class="data-item"><span class="data-label">Storage Tank 2:</span><span class="data-value">${formatValue(data.molasses_storage_tank2)}</span></div>
              <div class="data-item"><span class="data-label">Day Tank:</span><span class="data-value">${formatValue(data.molasses_day_tank)}</span></div>
              <div class="data-item"><span class="data-label">Receiving Tank:</span><span class="data-value">${formatValue(data.molasses_receiving_tank)}</span></div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Wash and Brix Values</h4>
            <div class="data-grid-4">
              <div class="data-item"><span class="data-label">Spent Wash Brix:</span><span class="data-value">${formatValue(data.spent_wash_brix_from_plant)}</span></div>
              <div class="data-item"><span class="data-label">Conc Sp Wash Brix:</span><span class="data-value">${formatValue(data.conc_sp_wash_brix)}</span></div>
              <div class="data-item"><span class="data-label">SWST to Evapn Feed:</span><span class="data-value">${formatValue(data.from_swst_to_evapn_feed)}</span></div>
              <div class="data-item"><span class="data-label">Feed Rate:</span><span class="data-value">${formatValue(data.feed_rate)}</span></div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">WTP Details & Totalisers</h4>
            <div class="data-grid">
              <div class="data-item"><span class="data-label">Raw Water Tank:</span><span class="data-value">${formatValue(data.raw_water_tank1)}</span></div>
              <div class="data-item"><span class="data-label">DM Water Tank:</span><span class="data-value">${formatValue(data.dm_water_tank1)}</span></div>
              <div class="data-item"><span class="data-label">Filter Water:</span><span class="data-value">${formatValue(data.filter_water)}</span></div>
              <div class="data-item"><span class="data-label">Soft Water:</span><span class="data-value">${formatValue(data.soft_water)}</span></div>
              <div class="data-item"><span class="data-label">C-Lye:</span><span class="data-value">${formatValue(data.c_lye)}</span></div>
              <div class="data-item"><span class="data-label">Cartridge:</span><span class="data-value">${formatValue(data.cartridge || 0)}</span></div>
              <div class="data-item"><span class="data-label">Evap Feed Tot:</span><span class="data-value">${formatValue(data.evap_feed_totaliser)}</span></div>
              <div class="data-item"><span class="data-label">PCTP Inlet Tot:</span><span class="data-value">${formatValue(data.pctp_inlet_totaliser)}</span></div>
              <div class="data-item"><span class="data-label">WTP Raw Water Tot:</span><span class="data-value">${formatValue(data.wtp_raw_water_totaliser)}</span></div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Fermenter Readings & Results</h4>
            <div class="data-grid-4">
              <div class="data-item"><span class="data-label">F1:</span><span class="data-value">${formatValue(data.fermenter_f1)}</span></div>
              <div class="data-item"><span class="data-label">F2:</span><span class="data-value">${formatValue(data.fermenter_f2)}</span></div>
              <div class="data-item"><span class="data-label">F3:</span><span class="data-value">${formatValue(data.fermenter_f3)}</span></div>
              <div class="data-item"><span class="data-label">F4:</span><span class="data-value">${formatValue(data.fermenter_f4)}</span></div>
              <div class="data-item"><span class="data-label">F5:</span><span class="data-value">${formatValue(data.fermenter_f5)}</span></div>
              <div class="data-item"><span class="data-label">F6:</span><span class="data-value">${formatValue(data.fermenter_f6)}</span></div>
              <div class="data-item"><span class="data-label">PF1&2:</span><span class="data-value">${formatValue(data.fermenter_pf1_and_2)}</span></div>
              <div class="data-item"><span class="data-label">PF3:</span><span class="data-value">${formatValue(data.fermenter_pf3)}</span></div>
            </div>
            <div class="calc-section">
              <div class="calc-title">Fermenter Calculation Results:</div>
              <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-bottom: 4px;">
                <div style="font-size: 11px;"><strong>F1:</strong> ${formatCalculation(data.fermenter_f1_result)}</div>
                <div style="font-size: 11px;"><strong>F2:</strong> ${formatCalculation(data.fermenter_f2_result)}</div>
                <div style="font-size: 11px;"><strong>F3:</strong> ${formatCalculation(data.fermenter_f3_result)}</div>
                <div style="font-size: 11px;"><strong>F4:</strong> ${formatCalculation(data.fermenter_f4_result)}</div>
                <div style="font-size: 11px;"><strong>F5:</strong> ${formatCalculation(data.fermenter_f5_result)}</div>
                <div style="font-size: 11px;"><strong>F6:</strong> ${formatCalculation(data.fermenter_f6_result)}</div>
                <div style="font-size: 11px;"><strong>PF1&2:</strong> ${formatCalculation(data.fermenter_pf1_and_2_result)}</div>
                <div style="font-size: 11px;"><strong>PF3:</strong> ${formatCalculation(data.fermenter_pf3_result)}</div>
              </div>
              <div class="calc-result">Total: ${formatCalculation(data.fermenter_total)}</div>
              <div style="font-size: 10px; color: #666;">Formula: |Today - Previous| × 1.40 × 2600 (each fermenter)</div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Wash Feed Tracking & Results</h4>
            <div class="data-grid">
              <div class="data-item"><span class="data-label">RS Feed Tank Dip:</span><span class="data-value">${formatValue(data.rs_feed_tank_dip)}</span></div>
              <div class="data-item"><span class="data-label">Wash Feed PLC:</span><span class="data-value">${formatValue(data.wash_feed_as_per_plc)}</span></div>
              <div class="data-item"><span class="data-label">Ferm Wash PHE:</span><span class="data-value">${formatValue(data.ferm_wash_near_phe)}</span></div>
              <div class="data-item"><span class="data-label">Sp Wash Lagoon:</span><span class="data-value">${formatValue(data.sp_wash_out_to_lagoon)}</span></div>
              <div class="data-item"><span class="data-label">CSW Boiler:</span><span class="data-value">${formatValue(data.csw_to_boiler)}</span></div>
            </div>
            <div class="calc-section">
              <div class="calc-title">Wash Feed Results:</div>
              <div style="font-size: 11px;">
                <strong>Ferm Wash PHE:</strong> ${formatCalculation(data.ferm_wash_near_phe_result)} |
                <strong>Sp Wash Lagoon:</strong> ${formatCalculation(data.sp_wash_out_to_lagoon_result)} |
                <strong>CSW Boiler:</strong> ${formatCalculation(data.csw_to_boiler_result)}
              </div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Molasses Batch Readings & Results</h4>
            <div class="data-grid">
              <div class="data-item"><span class="data-label">Batch Total Dips:</span><span class="data-value">${formatValue(data.batch_total_in_dips)}</span></div>
              <div class="data-item"><span class="data-label">Totaliser Tons:</span><span class="data-value">${formatValue(data.totaliser_total_in_tons)}</span></div>
            </div>
            <div class="calc-section">
              <div class="calc-title">Molasses Batch Results:</div>
              <div style="font-size: 11px;">
                <strong>Batch Diff:</strong> ${formatCalculation(data.molasses_batch_diff)} |
                <strong>Totaliser Diff:</strong> ${formatCalculation(data.molasses_totaliser_diff)}
              </div>
              <div class="calc-result">Final Result: ${formatCalculation(data.molasses_final_result)}</div>
              <div style="font-size: 10px; color: #666;">Formula: |(Batch Diff - Totaliser Diff) × 1.23|</div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Lagoon & Slop Data & Results</h4>
            <div class="data-grid">
              <div class="data-item"><span class="data-label">Lagoon Level 5AM:</span><span class="data-value">${formatValue(data.lagoon_level_at_5am)}</span></div>
              <div class="data-item"><span class="data-label">Slop Reading:</span><span class="data-value">${formatValue(data.slop_reading)}</span></div>
              <div class="data-item"><span class="data-label">Return Reading:</span><span class="data-value">${formatValue(data.return_reading)}</span></div>
            </div>
            <div class="calc-section">
              <div class="calc-title">Lagoon & Slop Results:</div>
              <div style="font-size: 11px;">
                <strong>Slop Result:</strong> ${formatCalculation(data.slop_reading_result)} |
                <strong>Return Result:</strong> ${formatCalculation(data.return_reading_result)}
              </div>
            </div>
          </div>

          <div>
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Production Summary</h4>
            <table class="production-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>YTD PROD</th>
                  <th>STOCK</th>
                  <th>MONTH PRODN</th>
                  <th>SALES</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>ENA</td>
                  <td>${formatValue(getValue("ena_ytd_prod", "productionSummary.ena.ytdProd"))}</td>
                  <td>${formatValue(getValue("ena_stock", "productionSummary.ena.stock"))}</td>
                  <td>${formatValue(getValue("ena_month_prodn", "productionSummary.ena.monthProdn"))}</td>
                  <td>${formatValue(getValue("ena_sales", "productionSummary.ena.sales"))}</td>
                </tr>
                <tr>
                  <td>C-ETH</td>
                  <td>${formatValue(getValue("c_eth_ytd_prod", "productionSummary.cEth.ytdProd"))}</td>
                  <td>${formatValue(getValue("c_eth_stock", "productionSummary.cEth.stock"))}</td>
                  <td>${formatValue(getValue("c_eth_month_prodn", "productionSummary.cEth.monthProdn"))}</td>
                  <td>${formatValue(getValue("c_eth_sales", "productionSummary.cEth.sales"))}</td>
                </tr>
                <tr>
                  <td>IS</td>
                  <td>${formatValue(getValue("is_ytd_prod", "productionSummary.is.ytdProd"))}</td>
                  <td>${formatValue(getValue("is_stock", "productionSummary.is.stock"))}</td>
                  <td>${formatValue(getValue("is_month_prodn", "productionSummary.is.monthProdn"))}</td>
                  <td>${formatValue(getValue("is_sales", "productionSummary.is.sales"))}</td>
                </tr>
                <tr>
                  <td>S-ETH</td>
                  <td>${formatValue(getValue("s_eth_ytd_prod", "productionSummary.sEth.ytdProd"))}</td>
                  <td>${formatValue(getValue("s_eth_stock", "productionSummary.sEth.stock"))}</td>
                  <td>${formatValue(getValue("s_eth_month_prodn", "productionSummary.sEth.monthProdn"))}</td>
                  <td>${formatValue(getValue("s_eth_sales", "productionSummary.sEth.sales"))}</td>
                </tr>
                <tr>
                  <td>B-ETH</td>
                  <td>${formatValue(getValue("b_eth_ytd_prod", "productionSummary.bEth.ytdProd"))}</td>
                  <td>${formatValue(getValue("b_eth_stock", "productionSummary.bEth.stock"))}</td>
                  <td>${formatValue(getValue("b_eth_month_prodn", "productionSummary.bEth.monthProdn"))}</td>
                  <td>${formatValue(getValue("b_eth_sales", "productionSummary.bEth.sales"))}</td>
                </tr>
                <tr class="total-row">
                  <td>TOTAL</td>
                  <td>${((getValue("ena_ytd_prod", "productionSummary.ena.ytdProd") || 0) + (getValue("c_eth_ytd_prod", "productionSummary.cEth.ytdProd") || 0) + (getValue("is_ytd_prod", "productionSummary.is.ytdProd") || 0) + (getValue("s_eth_ytd_prod", "productionSummary.sEth.ytdProd") || 0) + (getValue("b_eth_ytd_prod", "productionSummary.bEth.ytdProd") || 0)).toFixed(2)}</td>
                  <td>${((getValue("ena_stock", "productionSummary.ena.stock") || 0) + (getValue("c_eth_stock", "productionSummary.cEth.stock") || 0) + (getValue("is_stock", "productionSummary.is.stock") || 0) + (getValue("s_eth_stock", "productionSummary.sEth.stock") || 0) + (getValue("b_eth_stock", "productionSummary.bEth.stock") || 0)).toFixed(2)}</td>
                  <td>${((getValue("ena_month_prodn", "productionSummary.ena.monthProdn") || 0) + (getValue("c_eth_month_prodn", "productionSummary.cEth.monthProdn") || 0) + (getValue("is_month_prodn", "productionSummary.is.monthProdn") || 0) + (getValue("s_eth_month_prodn", "productionSummary.sEth.monthProdn") || 0) + (getValue("b_eth_month_prodn", "productionSummary.bEth.monthProdn") || 0)).toFixed(2)}</td>
                  <td>${((getValue("ena_sales", "productionSummary.ena.sales") || 0) + (getValue("c_eth_sales", "productionSummary.cEth.sales") || 0) + (getValue("is_sales", "productionSummary.is.sales") || 0) + (getValue("s_eth_sales", "productionSummary.sEth.sales") || 0) + (getValue("b_eth_sales", "productionSummary.bEth.sales") || 0)).toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>



        <!-- OPERATIONS & SUPPORT DATA -->
        <div class="section">
          <div class="section-title">🏭 OPERATIONS & SUPPORT DATA</div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Production Details</h4>
            <div class="data-grid">
              <div class="data-item"><span class="data-label">ENA (BL):</span><span class="data-value">${formatValue(data.production_ena)}</span></div>
              <div class="data-item"><span class="data-label">IS (BL):</span><span class="data-value">${formatValue(data.production_is)}</span></div>
              <div class="data-item"><span class="data-label">ETH Type:</span><span class="data-value">${data.production_eth_type || "C-ETH"}</span></div>
              <div class="data-item"><span class="data-label">ETH (BL):</span><span class="data-value">${formatValue(data.production_eth)}</span></div>
              <div class="data-item"><span class="data-label">BH Mol:</span><span class="data-value">${formatValue(data.production_bh_mol)}</span></div>
              <div class="data-item"><span class="data-label">CH Mol:</span><span class="data-value">${formatValue(data.production_ch_mol)}</span></div>
              <div class="data-item"><span class="data-label">SY Mol:</span><span class="data-value">${formatValue(data.production_sy_mol)}</span></div>
              <div class="data-item"><span class="data-label">Alcohol (BL):</span><span class="data-value">${formatValue(data.production_alcohol)}</span></div>
              <div class="data-item"><span class="data-label">Wash Dist (KL):</span><span class="data-value">${formatValue(data.production_wash_dist)}</span></div>
              <div class="data-item"><span class="data-label">Yield:</span><span class="data-value">${formatValue(data.production_yield)}</span></div>
              <div class="data-item"><span class="data-label">FE:</span><span class="data-value">${formatValue(data.production_fe)}</span></div>
              <div class="data-item"><span class="data-label">DE:</span><span class="data-value">${formatValue(data.production_de)}</span></div>
              <div class="data-item"><span class="data-label">TRS (%):</span><span class="data-value">${formatPercentage(data.production_trs_percent)}</span></div>
              <div class="data-item"><span class="data-label">FS (%):</span><span class="data-value">${formatPercentage(data.production_fs_percent)}</span></div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Sugar Factory</h4>
            <div class="data-grid-4">
              <div class="data-item"><span class="data-label">On Date:</span><span class="data-value">${formatValue(data.sugar_factory_on_date)}</span></div>
              <div class="data-item"><span class="data-label">To Date:</span><span class="data-value">${formatValue(data.sugar_factory_to_date)}</span></div>
              <div class="data-item"><span class="data-label">Balance:</span><span class="data-value">${formatValue(data.sugar_factory_balance)}</span></div>
              <div class="data-item"><span class="data-label">Base Value:</span><span class="data-value">${formatValue(data.sugar_factory_base_value)}</span></div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Material Balance</h4>
            <div class="data-grid-4">
              <div class="data-item"><span class="data-label">Coal OB:</span><span class="data-value">${formatValue(data.coal_ob)} MT</span></div>
              <div class="data-item"><span class="data-label">Coal REC:</span><span class="data-value">${formatValue(data.coal_rec)} MT</span></div>
              <div class="data-item"><span class="data-label">Coal CONS:</span><span class="data-value">${formatValue(data.coal_cons)} MT</span></div>
              <div class="data-item"><span class="data-label">Coal CB:</span><span class="data-value">${formatValue(data.coal_cb)} MT</span></div>
              <div class="data-item"><span class="data-label">Bagasse OB:</span><span class="data-value">${formatValue(data.bagasse_ob)} MT</span></div>
              <div class="data-item"><span class="data-label">Bagasse REC:</span><span class="data-value">${formatValue(data.bagasse_rec)} MT</span></div>
              <div class="data-item"><span class="data-label">Bagasse CONS:</span><span class="data-value">${formatValue(data.bagasse_cons)} MT</span></div>
              <div class="data-item"><span class="data-label">Bagasse CB:</span><span class="data-value">${formatValue(data.bagasse_cb)} MT</span></div>
              <div class="data-item"><span class="data-label">BHY OB:</span><span class="data-value">${formatValue(data.bhy_ob)} MT</span></div>
              <div class="data-item"><span class="data-label">BHY REC:</span><span class="data-value">${formatValue(data.bhy_rec)} MT</span></div>
              <div class="data-item"><span class="data-label">BHY CONS:</span><span class="data-value">${formatValue(data.bhy_cons)} MT</span></div>
              <div class="data-item"><span class="data-label">BHY CB:</span><span class="data-value">${formatValue(data.bhy_cb)} MT</span></div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Boiler & Power Details</h4>
            <div class="data-grid">
              <div class="data-item"><span class="data-label">Steam Gen:</span><span class="data-value">${formatValue(data.boiler_steam_gen)}</span></div>
              <div class="data-item"><span class="data-label">Slop Cons:</span><span class="data-value">${formatValue(data.boiler_slop_cons)}</span></div>
              <div class="data-item"><span class="data-label">Feed Water Cons:</span><span class="data-value">${formatValue(data.boiler_feed_water_cons)}</span></div>
              <div class="data-item"><span class="data-label">Power Gen (MW):</span><span class="data-value">${formatValue(data.power_gen)}</span></div>
              <div class="data-item"><span class="data-label">Dist to Sugar:</span><span class="data-value">${formatValue(data.power_from_dist_to_sugar)}</span></div>
              <div class="data-item"><span class="data-label">Sugar to Dist:</span><span class="data-value">${formatValue(data.power_from_sugar_to_dist)}</span></div>
              <div class="data-item"><span class="data-label">From KEB:</span><span class="data-value">${formatValue(data.power_from_keb)}</span></div>
              <div class="data-item"><span class="data-label">In-House Cons:</span><span class="data-value">${formatValue(data.power_in_house_cons)}</span></div>
            </div>
          </div>
        </div>

        <script>
          window.onload = function() {
            window.print();
            window.onafterprint = function() {
              window.close();
            };
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    toast.success("PDF generation started");
  };

  return (
    <Button
      onClick={generatePDF}
      size="sm"
      className="flex items-center gap-2"
      variant="outline"
    >
      <FileDown className="h-4 w-4" />
      PDF
    </Button>
  );
};
