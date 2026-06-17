import { useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { useQueryClient } from "@tanstack/react-query";
import {
  useImportListings,
  getGetListingsQueryKey,
  getGetListingsStatsQueryKey,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import {
  FileUp,
  File,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Loader2,
  ArrowRight,
  Download,
} from "lucide-react";
import type { ListingInput } from "@workspace/api-client-react";

const TEMPLATE_HEADERS = [
  "title",
  "description",
  "type",
  "listingType",
  "status",
  "price",
  "size",
  "bedrooms",
  "bathrooms",
  "emirate",
  "community",
  "address",
  "agentName",
  "agentPhone",
  "agentEmail",
  "imageUrl",
  "features",
];

const TEMPLATE_SAMPLE = [
  "Luxury 2BR Apartment in Downtown Dubai",
  "Stunning views of Burj Khalifa with modern finishes throughout.",
  "apartment",
  "sale",
  "available",
  2500000,
  1200,
  2,
  2,
  "Dubai",
  "Downtown Dubai",
  "Boulevard Point Tower, Sheikh Mohammed Bin Rashid Blvd",
  "Ahmed Hassan",
  "+971501234567",
  "ahmed@agency.ae",
  "",
  "Parking, Gym, Pool, Sea View",
];

const TYPE_OPTIONS = [
  "apartment",
  "villa",
  "townhouse",
  "penthouse",
  "office",
  "shop",
  "land",
  "warehouse",
  "residential",
  "commercial",
  "joint_venture",
];

const LISTING_TYPE_OPTIONS = ["sale", "rent"];
const STATUS_OPTIONS = ["available", "under_offer", "sold", "rented"];
const EMIRATE_OPTIONS = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Ras Al Khaimah",
  "Fujairah",
  "Umm Al Quwain",
];

async function downloadTemplate() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "UAE Real Estate Listings";

  const ws = wb.addWorksheet("Listings");

  const columns: ExcelJS.Column[] = [
    { header: "title",        key: "title",        width: 40 },
    { header: "description",  key: "description",  width: 45 },
    { header: "type",         key: "type",         width: 20 },
    { header: "listingType",  key: "listingType",  width: 15 },
    { header: "status",       key: "status",       width: 16 },
    { header: "price",        key: "price",        width: 16 },
    { header: "size",         key: "size",         width: 12 },
    { header: "bedrooms",     key: "bedrooms",     width: 12 },
    { header: "bathrooms",    key: "bathrooms",    width: 12 },
    { header: "emirate",      key: "emirate",      width: 20 },
    { header: "community",    key: "community",    width: 28 },
    { header: "address",      key: "address",      width: 38 },
    { header: "agentName",    key: "agentName",    width: 22 },
    { header: "agentPhone",   key: "agentPhone",   width: 20 },
    { header: "agentEmail",   key: "agentEmail",   width: 28 },
    { header: "imageUrl",     key: "imageUrl",     width: 35 },
    { header: "features",     key: "features",     width: 45 },
  ] as ExcelJS.Column[];
  ws.columns = columns;

  const headerRow = ws.getRow(1);
  headerRow.eachCell((cell, colNumber) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1A1A2E" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
    cell.border = {
      bottom: { style: "medium", color: { argb: "FFCCA62E" } },
    };

    const dropdownCols = [3, 4, 5, 10];
    if (dropdownCols.includes(colNumber)) {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF2D2D5A" },
      };
      cell.note = {
        texts: [{ font: { bold: true }, text: "Dropdown field — select from list" }],
      };
    }
  });
  headerRow.height = 22;

  ws.addRow([
    "Luxury 2BR Apartment in Downtown Dubai",
    "Stunning views of Burj Khalifa with modern finishes throughout.",
    "apartment",
    "sale",
    "available",
    2500000,
    1200,
    2,
    2,
    "Dubai",
    "Downtown Dubai",
    "Boulevard Point Tower, Sheikh Mohammed Bin Rashid Blvd",
    "Ahmed Hassan",
    "+971501234567",
    "ahmed@agency.ae",
    "",
    "Parking, Gym, Pool, Sea View",
  ]);

  const sampleRow = ws.getRow(2);
  sampleRow.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF5F5F0" },
    };
    cell.font = { color: { argb: "FF666666" }, italic: true };
    cell.alignment = { vertical: "middle" };
  });
  sampleRow.height = 18;

  const DATA_ROWS = "2:1000";

  ws.dataValidations.add(`C${DATA_ROWS}`, {
    type: "list",
    allowBlank: false,
    formulae: [`"${TYPE_OPTIONS.join(",")}"`],
    showErrorMessage: true,
    errorStyle: "stop",
    errorTitle: "Invalid Property Type",
    error: `Please select one of: ${TYPE_OPTIONS.join(", ")}`,
    showInputMessage: true,
    promptTitle: "Property Type",
    prompt: `Choose: ${TYPE_OPTIONS.join(", ")}`,
  });

  ws.dataValidations.add(`D${DATA_ROWS}`, {
    type: "list",
    allowBlank: false,
    formulae: [`"${LISTING_TYPE_OPTIONS.join(",")}"`],
    showErrorMessage: true,
    errorStyle: "stop",
    errorTitle: "Invalid Listing Type",
    error: "Please select: sale or rent",
    showInputMessage: true,
    promptTitle: "Listing Type",
    prompt: "sale = For Sale, rent = For Rent",
  });

  ws.dataValidations.add(`E${DATA_ROWS}`, {
    type: "list",
    allowBlank: false,
    formulae: [`"${STATUS_OPTIONS.join(",")}"`],
    showErrorMessage: true,
    errorStyle: "stop",
    errorTitle: "Invalid Status",
    error: `Please select one of: ${STATUS_OPTIONS.join(", ")}`,
    showInputMessage: true,
    promptTitle: "Status",
    prompt: `Choose: ${STATUS_OPTIONS.join(", ")}`,
  });

  ws.dataValidations.add(`J${DATA_ROWS}`, {
    type: "list",
    allowBlank: false,
    formulae: [`"${EMIRATE_OPTIONS.join(",")}"`],
    showErrorMessage: true,
    errorStyle: "stop",
    errorTitle: "Invalid Emirate",
    error: `Please select one of: ${EMIRATE_OPTIONS.join(", ")}`,
    showInputMessage: true,
    promptTitle: "Emirate",
    prompt: `Choose: ${EMIRATE_OPTIONS.join(", ")}`,
  });

  ws.dataValidations.add(`F${DATA_ROWS}`, {
    type: "decimal",
    operator: "greaterThan",
    allowBlank: true,
    formulae: [0],
    showErrorMessage: true,
    errorStyle: "warning",
    errorTitle: "Invalid Price",
    error: "Price should be a positive number (AED).",
    showInputMessage: true,
    promptTitle: "Price (AED)",
    prompt: "Enter the price in AED. Numbers only, no commas.",
  });

  ws.dataValidations.add(`G${DATA_ROWS}`, {
    type: "decimal",
    operator: "greaterThan",
    allowBlank: true,
    formulae: [0],
    showErrorMessage: true,
    errorStyle: "warning",
    errorTitle: "Invalid Size",
    error: "Size should be a positive number (sqft).",
    showInputMessage: true,
    promptTitle: "Size (sqft)",
    prompt: "Enter the area in square feet.",
  });

  ws.dataValidations.add(`H${DATA_ROWS}`, {
    type: "whole",
    operator: "greaterThanOrEqual",
    allowBlank: true,
    formulae: [0],
    showErrorMessage: true,
    errorStyle: "warning",
    errorTitle: "Invalid Bedrooms",
    error: "Bedrooms must be a whole number (0 for offices/shops).",
    showInputMessage: true,
    promptTitle: "Bedrooms",
    prompt: "Enter number of bedrooms. Use 0 for offices, shops, land.",
  });

  ws.dataValidations.add(`I${DATA_ROWS}`, {
    type: "whole",
    operator: "greaterThanOrEqual",
    allowBlank: true,
    formulae: [0],
    showErrorMessage: true,
    errorStyle: "warning",
    errorTitle: "Invalid Bathrooms",
    error: "Bathrooms must be a whole number.",
    showInputMessage: true,
    promptTitle: "Bathrooms",
    prompt: "Enter number of bathrooms.",
  });

  ws.views = [{ state: "frozen", xSplit: 0, ySplit: 1 }];

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "UAE_Property_Listings_Template.xlsx";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ImportExcel() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ListingInput[] | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const importListings = useImportListings();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.match(/\.(xlsx|xls|csv)$/i)) {
      setError("Please upload a valid Excel file (.xlsx, .xls) or .csv");
      setFile(null);
      setParsedData(null);
      return;
    }

    setFile(selectedFile);
    setError(null);
    parseFile(selectedFile);
  };

  const parseFile = (fileToParse: File) => {
    setIsParsing(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        const json = XLSX.utils.sheet_to_json(worksheet);

        if (json.length === 0) {
          throw new Error("The uploaded file is empty.");
        }

        const mappedData: ListingInput[] = json.map((row: any, index) => {
          const priceStr = String(row.price || row.Price || 0).replace(
            /[^0-9.]/g,
            ""
          );
          const sizeStr = String(row.size || row.Size || 0).replace(
            /[^0-9.]/g,
            ""
          );

          return {
            title:
              row.title || row.Title || `Imported Listing ${index + 1}`,
            description: row.description || row.Description || undefined,
            type: (row.type || row.Type || "apartment").toLowerCase(),
            listingType: (
              row.listingType ||
              row["Listing Type"] ||
              "sale"
            ).toLowerCase(),
            status: (row.status || row.Status || "available").toLowerCase(),
            price: parseFloat(priceStr) || 0,
            size: parseFloat(sizeStr) || 0,
            bedrooms: parseInt(row.bedrooms || row.Bedrooms || 0, 10),
            bathrooms: parseInt(row.bathrooms || row.Bathrooms || 0, 10),
            emirate: row.emirate || row.Emirate || "Dubai",
            community: row.community || row.Community || "Unknown",
            address: row.address || row.Address || undefined,
            agentName:
              row.agentName || row["Agent Name"] || "System Import",
            agentPhone:
              row.agentPhone || row["Agent Phone"] || undefined,
            agentEmail:
              row.agentEmail || row["Agent Email"] || undefined,
            features: row.features || row.Features || undefined,
          };
        });

        setParsedData(mappedData);
      } catch (err: any) {
        setError(
          err.message || "Failed to parse the file. Please check the format."
        );
        setParsedData(null);
      } finally {
        setIsParsing(false);
      }
    };

    reader.onerror = () => {
      setError("Failed to read the file.");
      setIsParsing(false);
      setParsedData(null);
    };

    reader.readAsBinaryString(fileToParse);
  };

  const handleImport = () => {
    if (!parsedData || parsedData.length === 0) return;

    importListings.mutate(
      { data: { listings: parsedData } },
      {
        onSuccess: (result) => {
          queryClient.invalidateQueries({ queryKey: getGetListingsQueryKey() });
          queryClient.invalidateQueries({
            queryKey: getGetListingsStatsQueryKey(),
          });

          if (result.failed > 0) {
            toast({
              title: "Import Partially Completed",
              description: `Successfully imported ${result.imported} listings. ${result.failed} failed.`,
              variant: "destructive",
            });
          } else {
            toast({
              title: "Import Successful",
              description: `Successfully imported ${result.imported} listings into the portfolio.`,
            });
            setLocation("/listings");
          }
        },
        onError: () => {
          toast({
            title: "Import Failed",
            description:
              "An error occurred while communicating with the server.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/listings"
          className="text-gray-500 hover:text-gray-900 transition-colors p-2 -ml-2 rounded-md hover:bg-gray-100"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Import from Excel
          </h1>
          <p className="text-gray-500 mt-1">
            Bulk upload properties using an Excel or CSV file.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => { downloadTemplate(); }}
          className="gap-2 shrink-0"
          data-testid="button-download-template"
        >
          <Download className="h-4 w-4" />
          Download Template
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">1. Upload File</h2>
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                file
                  ? "border-primary bg-primary/5"
                  : "border-gray-200 hover:border-primary/50 hover:bg-gray-50"
              }`}
              onClick={() => fileInputRef.current?.click()}
              data-testid="dropzone-upload"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx, .xls, .csv"
                className="hidden"
                data-testid="input-file"
              />

              {file ? (
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center mb-3">
                    <File className="h-6 w-6 text-primary" />
                  </div>
                  <p className="font-medium text-gray-900 truncate max-w-full px-4">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                  <Button
                    variant="link"
                    size="sm"
                    className="mt-2 text-primary"
                  >
                    Change File
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                    <FileUp className="h-6 w-6 text-gray-400" />
                  </div>
                  <p className="font-medium text-gray-900">Click to upload</p>
                  <p className="text-xs text-gray-500 mt-1">
                    .xlsx, .xls, or .csv formats
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-md flex items-start gap-2 border border-red-100">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}
          </div>

          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">
              Required Columns
            </h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />{" "}
                <span>
                  <span className="font-medium text-gray-800">title</span> —
                  Property name
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />{" "}
                <span>
                  <span className="font-medium text-gray-800">type</span> —{" "}
                  {TYPE_OPTIONS.join(", ")}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />{" "}
                <span>
                  <span className="font-medium text-gray-800">listingType</span>{" "}
                  — sale or rent
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />{" "}
                <span>
                  <span className="font-medium text-gray-800">price</span> —
                  Amount in AED
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />{" "}
                <span>
                  <span className="font-medium text-gray-800">emirate</span> —
                  Dubai, Abu Dhabi, etc.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />{" "}
                <span>
                  <span className="font-medium text-gray-800">community</span> —
                  Area/community name
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />{" "}
                <span>
                  <span className="font-medium text-gray-800">agentName</span> —
                  Responsible agent
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />{" "}
                <span>
                  <span className="font-medium text-gray-800">agentPhone</span>{" "}
                  — Enables WhatsApp links
                </span>
              </li>
            </ul>
            <p className="text-xs text-gray-400 mt-4">
              Download the template above for all column names and a sample row.
            </p>
          </div>
        </div>

        <div className="md:col-span-2 space-y-4">
          <h2 className="font-semibold text-gray-900">2. Preview & Confirm</h2>

          {isParsing ? (
            <div className="bg-white border border-gray-100 rounded-xl p-12 flex flex-col items-center justify-center text-gray-500 shadow-sm h-64">
              <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
              <p>Parsing spreadsheet data...</p>
            </div>
          ) : parsedData ? (
            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm flex flex-col h-[500px]">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <p className="font-medium text-gray-900">
                  Ready to import{" "}
                  <span className="text-primary">{parsedData.length}</span>{" "}
                  listings
                </p>
                <Button
                  onClick={handleImport}
                  disabled={importListings.isPending}
                  className="gap-2"
                  data-testid="button-confirm-import"
                >
                  {importListings.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Importing...
                    </>
                  ) : (
                    <>
                      Confirm Import <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>

              <div className="overflow-auto flex-1">
                <table className="w-full text-sm text-left whitespace-nowrap">
                  <thead className="bg-white text-gray-500 font-medium sticky top-0 border-b border-gray-100 z-10 shadow-sm">
                    <tr>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Agent</th>
                      <th className="px-4 py-3">WhatsApp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {parsedData.map((row, i) => {
                      const phone = row.agentPhone
                        ? row.agentPhone
                            .replace(/[\s\-()]/g, "")
                            .replace(/^\+/, "")
                        : null;
                      const waUrl = phone
                        ? `https://wa.me/${phone}?text=${encodeURIComponent(`Hello, I am interested in: *${row.title}* — AED ${row.price?.toLocaleString()} | ${row.community}, ${row.emirate}`)}`
                        : null;

                      return (
                        <tr
                          key={i}
                          className="hover:bg-gray-50/50"
                          data-testid={`row-preview-${i}`}
                        >
                          <td
                            className="px-4 py-3 font-medium text-gray-900 max-w-[200px] truncate"
                            title={row.title}
                          >
                            {row.title}
                          </td>
                          <td className="px-4 py-3 capitalize text-gray-600">
                            {row.type} / {row.listingType}
                          </td>
                          <td className="px-4 py-3 font-medium text-gray-900">
                            {formatPrice(row.price)}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {row.community}, {row.emirate}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {row.agentName}
                          </td>
                          <td className="px-4 py-3">
                            {waUrl ? (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-green-600 hover:text-green-700 text-xs font-medium underline underline-offset-2"
                                data-testid={`link-preview-whatsapp-${i}`}
                              >
                                Open Chat
                              </a>
                            ) : (
                              <span className="text-gray-300 text-xs">
                                No phone
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-100 border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-gray-400 h-64">
              <FileUp className="h-10 w-10 mb-4 opacity-50" />
              <p>Upload a file to preview the data here.</p>
              <p className="text-xs mt-2 text-gray-300">
                Download the template to get started quickly.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
