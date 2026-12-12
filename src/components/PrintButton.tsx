"use client";
import { Download } from "lucide-react";

/** Opens the browser's print dialog; "Save as PDF" uses the print stylesheet in globals.css. */
export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-secondary">
      <Download size={14} /> Download PDF
    </button>
  );
}
