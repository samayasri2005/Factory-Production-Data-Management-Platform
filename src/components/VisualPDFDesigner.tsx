import React, { useState, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Type,
  Table,
  Calculator,
  FileText,
  Trash2,
  Move,
  Edit3,
  Download,
  Copy,
  Undo,
  Redo,
  Layers,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import { useProductionData } from "@/hooks/useProductionData";

interface PDFElement {
  id: string;
  type: "text" | "field" | "table" | "calculation";
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  style: {
    fontSize: number;
    fontWeight: "normal" | "bold";
    color: string;
    backgroundColor?: string;
    border?: boolean;
    textAlign: "left" | "center" | "right";
  };
  data?: {
    dbField?: string;
    formPath?: string;
    formula?: string;
    tableData?: { headers: string[]; fields: string[] };
  };
}

interface CanvasProps {
  width: number;
  height: number;
}

const CANVAS_CONFIG = {
  A4_PORTRAIT: { width: 595, height: 842 },
  A4_LANDSCAPE: { width: 842, height: 595 },
  LETTER_PORTRAIT: { width: 612, height: 792 },
  LETTER_LANDSCAPE: { width: 792, height: 612 },
};

const FIELD_OPTIONS = [
  {
    label: "ENA Production",
    dbField: "production_ena",
    formPath: "productionDetails.ena",
  },
  {
    label: "IS Production",
    dbField: "production_is",
    formPath: "productionDetails.is",
  },
  {
    label: "ETH Production",
    dbField: "production_eth",
    formPath: "productionDetails.ethValue",
  },
  { label: "CV-1 Level", dbField: "cv1", formPath: "positionLevels.cv1" },
  { label: "CV-2 Level", dbField: "cv2", formPath: "positionLevels.cv2" },
  { label: "F-1 Level", dbField: "f1", formPath: "positionLevels.f1" },
  {
    label: "Power Generation",
    dbField: "power_gen",
    formPath: "powerDetails.powerGen",
  },
  {
    label: "Steam Generation",
    dbField: "boiler_steam_gen",
    formPath: "boilerDetails.steamGen",
  },
  { label: "Coal Balance", dbField: "coal_cb", formPath: "coalDetails.cb" },
  {
    label: "Bagasse Balance",
    dbField: "bagasse_cb",
    formPath: "bagasseDetails.cb",
  },
];

const CALCULATION_FORMULAS = [
  {
    label: "Fermenter Total",
    formula:
      "SUM(fermenter_f1_result + fermenter_f2_result + fermenter_f3_result + fermenter_f4_result + fermenter_f5_result + fermenter_f6_result + fermenter_pf1_and_2_result + fermenter_pf3_result)",
  },
  {
    label: "Position Output",
    formula: "((f1 + f2 + f3 + f4 + f5 + f6 + wht) * 43870) / 2600",
  },
  {
    label: "Total Production",
    formula: "production_ena + production_is + production_eth",
  },
  { label: "Material Balance Coal", formula: "coal_ob + coal_rec - coal_cons" },
];

export const VisualPDFDesigner = () => {
  const { entries } = useProductionData();
  const [elements, setElements] = useState<PDFElement[]>([]);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [canvasConfig, setCanvasConfig] = useState<CanvasProps>(
    CANVAS_CONFIG.A4_PORTRAIT,
  );
  const [pageOrientation, setPageOrientation] = useState<
    "portrait" | "landscape"
  >("portrait");
  const [pageSize, setPageSize] = useState<"A4" | "LETTER">("A4");
  const [draggedElement, setDraggedElement] = useState<PDFElement | null>(null);
  const [history, setHistory] = useState<PDFElement[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Update canvas when page settings change
  const updateCanvas = useCallback(() => {
    const configKey =
      `${pageSize}_${pageOrientation.toUpperCase()}` as keyof typeof CANVAS_CONFIG;
    setCanvasConfig(CANVAS_CONFIG[configKey]);
  }, [pageSize, pageOrientation]);

  React.useEffect(() => {
    updateCanvas();
  }, [updateCanvas]);

  // Add to history for undo/redo
  const addToHistory = useCallback(
    (newElements: PDFElement[]) => {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push([...newElements]);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    },
    [history, historyIndex],
  );

  // Undo/Redo functionality
  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setElements([...history[historyIndex - 1]]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setElements([...history[historyIndex + 1]]);
    }
  };

  // Handle drag start from sidebar
  const handleDragStart = (
    elementType: PDFElement["type"],
    content: string,
    data?: any,
  ) => {
    const newElement: PDFElement = {
      id: `element_${Date.now()}`,
      type: elementType,
      x: 50,
      y: 50,
      width: elementType === "table" ? 200 : 150,
      height: elementType === "table" ? 100 : 30,
      content,
      style: {
        fontSize: 12,
        fontWeight: "normal",
        color: "#000000",
        textAlign: "left",
      },
      data,
    };
    setDraggedElement(newElement);
  };

  // Handle drop on canvas
  const handleCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedElement || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const scale = canvasRef.current.offsetWidth / canvasConfig.width;

    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    const newElement = {
      ...draggedElement,
      x: Math.max(0, Math.min(x, canvasConfig.width - draggedElement.width)),
      y: Math.max(0, Math.min(y, canvasConfig.height - draggedElement.height)),
    };

    const newElements = [...elements, newElement];
    setElements(newElements);
    addToHistory(newElements);
    setDraggedElement(null);
    toast.success(`${newElement.type} element added to canvas`);
  };

  // Handle element selection and dragging
  const handleElementMouseDown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedElement(id);

    const element = elements.find((el) => el.id === id);
    if (!element) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startElementX = element.x;
    const startElementY = element.y;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const scale = canvasRef.current!.offsetWidth / canvasConfig.width;
      const deltaX = (e.clientX - startX) / scale;
      const deltaY = (e.clientY - startY) / scale;

      const newX = Math.max(
        0,
        Math.min(startElementX + deltaX, canvasConfig.width - element.width),
      );
      const newY = Math.max(
        0,
        Math.min(startElementY + deltaY, canvasConfig.height - element.height),
      );

      setElements((prev) =>
        prev.map((el) => (el.id === id ? { ...el, x: newX, y: newY } : el)),
      );
    };

    const handleMouseUp = () => {
      addToHistory(elements);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  // Delete selected element
  const deleteSelectedElement = () => {
    if (!selectedElement) return;
    const newElements = elements.filter((el) => el.id !== selectedElement);
    setElements(newElements);
    addToHistory(newElements);
    setSelectedElement(null);
    toast.success("Element deleted");
  };

  // Duplicate selected element
  const duplicateSelectedElement = () => {
    if (!selectedElement) return;
    const element = elements.find((el) => el.id === selectedElement);
    if (!element) return;

    const newElement = {
      ...element,
      id: `element_${Date.now()}`,
      x: element.x + 20,
      y: element.y + 20,
    };

    const newElements = [...elements, newElement];
    setElements(newElements);
    addToHistory(newElements);
    setSelectedElement(newElement.id);
    toast.success("Element duplicated");
  };

  // Update selected element properties
  const updateSelectedElement = (updates: Partial<PDFElement>) => {
    if (!selectedElement) return;
    setElements((prev) =>
      prev.map((el) =>
        el.id === selectedElement ? { ...el, ...updates } : el,
      ),
    );
  };

  // Generate PDF
  const generatePDF = async () => {
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation: pageOrientation,
        unit: "pt",
        format: pageSize.toLowerCase() as any,
      });

      // Get latest data for field values
      const latestData = entries.length > 0 ? entries[0] : null;

      // Helper to get field value
      const getFieldValue = (dbField?: string, formPath?: string) => {
        if (!latestData) return "0";
        if (dbField && latestData[dbField as keyof typeof latestData]) {
          return String(latestData[dbField as keyof typeof latestData]);
        }
        return "0";
      };

      // Render each element
      elements.forEach((element) => {
        doc.setFontSize(element.style.fontSize);
        doc.setTextColor(element.style.color);

        if (element.style.fontWeight === "bold") {
          doc.setFont("helvetica", "bold");
        } else {
          doc.setFont("helvetica", "normal");
        }

        let content = element.content;

        // Replace field values
        if (element.type === "field" && element.data?.dbField) {
          const value = getFieldValue(
            element.data.dbField,
            element.data.formPath,
          );
          content = `${element.content}: ${value}`;
        }

        // Handle calculations
        if (element.type === "calculation" && element.data?.formula) {
          // Simple calculation evaluation (would need more complex parser for real formulas)
          content = `${element.content}: [Calculated Value]`;
        }

        // Render based on type
        if (element.type === "table") {
          // Simple table rendering
          doc.text("Table Data", element.x, element.y + 15);
        } else {
          doc.text(content, element.x, element.y + element.style.fontSize);
        }

        // Add border if enabled
        if (element.style.border) {
          doc.rect(element.x, element.y, element.width, element.height);
        }
      });

      doc.save(`custom-report-${new Date().toISOString().split("T")[0]}.pdf`);
      toast.success("PDF generated successfully!");
    } catch (error) {
      toast.error("Failed to generate PDF");
    }
  };

  const selectedElementData = selectedElement
    ? elements.find((el) => el.id === selectedElement)
    : null;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar - Component Library */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">PDF Designer</h2>
          <p className="text-sm text-gray-600">
            Drag elements to design your PDF
          </p>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-6">
            {/* Page Settings */}
            <div>
              <h3 className="font-medium mb-3">Page Settings</h3>
              <div className="space-y-3">
                <div>
                  <Label>Page Size</Label>
                  <Select
                    value={pageSize}
                    onValueChange={(value: "A4" | "LETTER") =>
                      setPageSize(value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A4">A4</SelectItem>
                      <SelectItem value="LETTER">Letter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Orientation</Label>
                  <Select
                    value={pageOrientation}
                    onValueChange={(value: "portrait" | "landscape") =>
                      setPageOrientation(value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="portrait">Portrait</SelectItem>
                      <SelectItem value="landscape">Landscape</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            {/* Text Elements */}
            <div>
              <h3 className="font-medium mb-3 flex items-center gap-2">
                <Type className="h-4 w-4" />
                Text Elements
              </h3>
              <div className="space-y-2">
                <div
                  draggable
                  onDragStart={() => handleDragStart("text", "Heading Text")}
                  className="p-3 border border-gray-200 rounded cursor-move hover:bg-gray-50"
                >
                  <div className="font-medium text-sm">Heading</div>
                  <div className="text-xs text-gray-600">Large title text</div>
                </div>
                <div
                  draggable
                  onDragStart={() => handleDragStart("text", "Body Text")}
                  className="p-3 border border-gray-200 rounded cursor-move hover:bg-gray-50"
                >
                  <div className="font-medium text-sm">Paragraph</div>
                  <div className="text-xs text-gray-600">
                    Regular text content
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Data Fields */}
            <div>
              <h3 className="font-medium mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Data Fields
              </h3>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {FIELD_OPTIONS.map((field, index) => (
                  <div
                    key={index}
                    draggable
                    onDragStart={() =>
                      handleDragStart("field", field.label, {
                        dbField: field.dbField,
                        formPath: field.formPath,
                      })
                    }
                    className="p-2 border border-gray-200 rounded cursor-move hover:bg-gray-50 text-sm"
                  >
                    {field.label}
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Tables */}
            <div>
              <h3 className="font-medium mb-3 flex items-center gap-2">
                <Table className="h-4 w-4" />
                Tables
              </h3>
              <div className="space-y-2">
                <div
                  draggable
                  onDragStart={() =>
                    handleDragStart("table", "Production Summary", {
                      tableData: {
                        headers: ["Product", "YTD Prod", "Stock", "Sales"],
                        fields: [
                          "production_ena",
                          "ena_ytd_prod",
                          "ena_stock",
                          "sales_ena",
                        ],
                      },
                    })
                  }
                  className="p-3 border border-gray-200 rounded cursor-move hover:bg-gray-50"
                >
                  <div className="font-medium text-sm">Production Summary</div>
                  <div className="text-xs text-gray-600">
                    4-column production table
                  </div>
                </div>
                <div
                  draggable
                  onDragStart={() =>
                    handleDragStart("table", "Tank Levels", {
                      tableData: {
                        headers: ["Tank", "Level", "Unit"],
                        fields: ["cv1", "cv2", "f1"],
                      },
                    })
                  }
                  className="p-3 border border-gray-200 rounded cursor-move hover:bg-gray-50"
                >
                  <div className="font-medium text-sm">Tank Levels</div>
                  <div className="text-xs text-gray-600">
                    3-column tank table
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Calculations */}
            <div>
              <h3 className="font-medium mb-3 flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                Calculations
              </h3>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {CALCULATION_FORMULAS.map((calc, index) => (
                  <div
                    key={index}
                    draggable
                    onDragStart={() =>
                      handleDragStart("calculation", calc.label, {
                        formula: calc.formula,
                      })
                    }
                    className="p-2 border border-gray-200 rounded cursor-move hover:bg-gray-50 text-sm"
                  >
                    {calc.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="bg-white border-b border-gray-200 p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={undo}
              disabled={historyIndex === 0}
            >
              <Undo className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={redo}
              disabled={historyIndex === history.length - 1}
            >
              <Redo className="h-4 w-4" />
            </Button>
            <Separator orientation="vertical" className="mx-2 h-6" />
            <Button
              variant="outline"
              size="sm"
              onClick={duplicateSelectedElement}
              disabled={!selectedElement}
            >
              <Copy className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={deleteSelectedElement}
              disabled={!selectedElement}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Separator orientation="vertical" className="mx-2 h-6" />
            <span className="text-sm text-gray-600">
              {elements.length} elements
            </span>
          </div>
          <Button onClick={generatePDF} className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Generate PDF
          </Button>
        </div>

        {/* Canvas */}
        <div className="flex-1 p-8 overflow-auto bg-gray-100">
          <div className="flex justify-center">
            <div
              ref={canvasRef}
              className="bg-white shadow-lg relative"
              style={{
                width: `${Math.min(canvasConfig.width * 0.8, 800)}px`,
                height: `${(canvasConfig.height * Math.min(canvasConfig.width * 0.8, 800)) / canvasConfig.width}px`,
              }}
              onDrop={handleCanvasDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => setSelectedElement(null)}
            >
              {/* Render elements */}
              {elements.map((element) => {
                const scale =
                  Math.min(canvasConfig.width * 0.8, 800) / canvasConfig.width;
                return (
                  <div
                    key={element.id}
                    className={`absolute cursor-move border-2 ${
                      selectedElement === element.id
                        ? "border-blue-500 bg-blue-50/50"
                        : "border-transparent hover:border-gray-300"
                    }`}
                    style={{
                      left: `${element.x * scale}px`,
                      top: `${element.y * scale}px`,
                      width: `${element.width * scale}px`,
                      height: `${element.height * scale}px`,
                      fontSize: `${element.style.fontSize * scale}px`,
                      fontWeight: element.style.fontWeight,
                      color: element.style.color,
                      backgroundColor: element.style.backgroundColor,
                      textAlign: element.style.textAlign,
                    }}
                    onMouseDown={(e) => handleElementMouseDown(element.id, e)}
                  >
                    <div className="p-1 truncate">
                      {element.content}
                      {element.type === "field" && ": [Value]"}
                      {element.type === "calculation" && ": [Calc]"}
                    </div>
                    {selectedElement === element.id && (
                      <div className="absolute -top-6 -right-6 bg-blue-500 text-white text-xs px-1 rounded">
                        <Move className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Grid overlay */}
              <div
                className="absolute inset-0 pointer-events-none opacity-10"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, #000 1px, transparent 1px),
                    linear-gradient(to bottom, #000 1px, transparent 1px)
                  `,
                  backgroundSize: "20px 20px",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Properties Panel */}
      {selectedElementData && (
        <div className="w-80 bg-white border-l border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-4">
            <Settings className="h-4 w-4" />
            <h3 className="font-medium">Element Properties</h3>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Content</Label>
              <Input
                value={selectedElementData.content}
                onChange={(e) =>
                  updateSelectedElement({ content: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Width</Label>
                <Input
                  type="number"
                  value={selectedElementData.width}
                  onChange={(e) =>
                    updateSelectedElement({
                      width: parseInt(e.target.value) || 150,
                    })
                  }
                />
              </div>
              <div>
                <Label>Height</Label>
                <Input
                  type="number"
                  value={selectedElementData.height}
                  onChange={(e) =>
                    updateSelectedElement({
                      height: parseInt(e.target.value) || 30,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>X Position</Label>
                <Input
                  type="number"
                  value={Math.round(selectedElementData.x)}
                  onChange={(e) =>
                    updateSelectedElement({ x: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <Label>Y Position</Label>
                <Input
                  type="number"
                  value={Math.round(selectedElementData.y)}
                  onChange={(e) =>
                    updateSelectedElement({ y: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <div>
              <Label>Font Size</Label>
              <Input
                type="number"
                value={selectedElementData.style.fontSize}
                onChange={(e) =>
                  updateSelectedElement({
                    style: {
                      ...selectedElementData.style,
                      fontSize: parseInt(e.target.value) || 12,
                    },
                  })
                }
              />
            </div>

            <div>
              <Label>Font Weight</Label>
              <Select
                value={selectedElementData.style.fontWeight}
                onValueChange={(value: "normal" | "bold") =>
                  updateSelectedElement({
                    style: { ...selectedElementData.style, fontWeight: value },
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="bold">Bold</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Text Color</Label>
              <Input
                type="color"
                value={selectedElementData.style.color}
                onChange={(e) =>
                  updateSelectedElement({
                    style: {
                      ...selectedElementData.style,
                      color: e.target.value,
                    },
                  })
                }
              />
            </div>

            <div>
              <Label>Text Align</Label>
              <Select
                value={selectedElementData.style.textAlign}
                onValueChange={(value: "left" | "center" | "right") =>
                  updateSelectedElement({
                    style: { ...selectedElementData.style, textAlign: value },
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="left">Left</SelectItem>
                  <SelectItem value="center">Center</SelectItem>
                  <SelectItem value="right">Right</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
