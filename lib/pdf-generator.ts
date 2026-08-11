import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { calcTotals, type QuoteItem } from "@/lib/types";

type PdfInput = {
  businessName: string;
  clientName: string;
  clientEmail?: string | null;
  currency: string;
  items: QuoteItem[];
  taxRate: number;
  discount: number;
  notes?: string;
  watermark: boolean;
};

export function downloadQuotePdf(data: PdfInput) {
  const doc = new jsPDF();
  const { subtotal, tax, total } = calcTotals(data.items, data.taxRate, data.discount);

  doc.setFontSize(18);
  doc.text(data.businessName || "Presupuesto", 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Cliente: ${data.clientName}`, 14, 30);
  if (data.clientEmail) doc.text(`Email: ${data.clientEmail}`, 14, 36);
  doc.text(`Fecha: ${new Date().toLocaleDateString("es")}`, 14, 42);

  autoTable(doc, {
    startY: 50,
    head: [["Descripción", "Cantidad", "Precio unit.", "Subtotal"]],
    body: data.items.map((item) => [
      item.description,
      String(item.quantity),
      `${data.currency} ${item.unit_price.toFixed(2)}`,
      `${data.currency} ${(item.quantity * item.unit_price).toFixed(2)}`
    ]),
    theme: "striped",
    headStyles: { fillColor: [59, 91, 253] }
  });

  const finalY = (doc as any).lastAutoTable.finalY + 10;

  doc.setFontSize(10);
  doc.text(`Subtotal: ${data.currency} ${subtotal.toFixed(2)}`, 140, finalY);
  doc.text(`Descuento: -${data.currency} ${data.discount.toFixed(2)}`, 140, finalY + 6);
  doc.text(`Impuesto: ${data.currency} ${tax.toFixed(2)}`, 140, finalY + 12);
  doc.setFontSize(12);
  doc.text(`Total: ${data.currency} ${total.toFixed(2)}`, 140, finalY + 20);

  if (data.notes) {
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(doc.splitTextToSize(data.notes, 180), 14, finalY + 30);
  }

  if (data.watermark) {
    doc.setFontSize(9);
    doc.setTextColor(180);
    doc.text("Creado con PresupuestoFlash", 14, 285);
  }

  doc.save(`presupuesto-${data.clientName.replace(/\s+/g, "-").toLowerCase()}.pdf`);
}
