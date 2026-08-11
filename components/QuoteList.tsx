"use client";

import Link from "next/link";
import type { Quote } from "@/lib/types";
import { calcTotals } from "@/lib/types";

const statusLabels: Record<Quote["status"], string> = {
  draft: "Borrador",
  sent: "Enviado",
  accepted: "Aceptado",
  rejected: "Rechazado"
};

const statusColors: Record<Quote["status"], string> = {
  draft: "bg-slate-100 text-slate-600",
  sent: "bg-amber-100 text-amber-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700"
};

export default function QuoteList({ quotes }: { quotes: Quote[] }) {
  if (quotes.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center p-16 text-center">
        <p className="text-slate-500">Aún no tienes presupuestos.</p>
        <Link href="/dashboard/quotes/new" className="btn-primary mt-4">
          Crear el primero
        </Link>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Cliente</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Estado</th>
            <th className="px-4 py-3">Fecha</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {quotes.map((q) => {
            const { total } = calcTotals(q.items, q.tax_rate, q.discount);
            return (
              <tr key={q.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{q.client_name}</td>
                <td className="px-4 py-3">
                  {q.currency} {total.toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs ${statusColors[q.status]}`}>
                    {statusLabels[q.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(q.created_at).toLocaleDateString("es")}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/dashboard/quotes/${q.id}`} className="text-brand-600 hover:underline">
                    Ver / editar
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
