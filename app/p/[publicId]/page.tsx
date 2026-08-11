import { createClient } from "@/lib/supabase/server";
import { calcTotals } from "@/lib/types";
import { notFound } from "next/navigation";

export default async function PublicQuotePage({ params }: { params: { publicId: string } }) {
  const supabase = createClient();

  const { data: quote } = await supabase
    .from("quotes")
    .select("*, profiles!quotes_user_id_fkey(business_name, brand_color, logo_url, plan)")
    .eq("public_id", params.publicId)
    .single();

  if (!quote) notFound();

  const { subtotal, tax, total } = calcTotals(quote.items, quote.tax_rate, quote.discount);
  const business = quote.profiles;
  const isPro = business?.plan === "pro";

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-xl font-bold">{business?.business_name || "Presupuesto"}</h1>
            <p className="text-sm text-slate-500">Para: {quote.client_name}</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
            {quote.status}
          </span>
        </div>

        <table className="mt-6 w-full text-sm">
          <thead className="text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="pb-2">Descripción</th>
              <th className="pb-2">Cant.</th>
              <th className="pb-2">Precio</th>
              <th className="pb-2 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {quote.items.map((item: any, i: number) => (
              <tr key={i}>
                <td className="py-2">{item.description}</td>
                <td className="py-2">{item.quantity}</td>
                <td className="py-2">
                  {quote.currency} {item.unit_price.toFixed(2)}
                </td>
                <td className="py-2 text-right">
                  {quote.currency} {(item.quantity * item.unit_price).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 ml-auto max-w-xs space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Subtotal</span>
            <span>
              {quote.currency} {subtotal.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Impuesto</span>
            <span>
              {quote.currency} {tax.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold">
            <span>Total</span>
            <span>
              {quote.currency} {total.toFixed(2)}
            </span>
          </div>
        </div>

        {quote.notes && (
          <p className="mt-6 whitespace-pre-line rounded-lg bg-slate-50 p-4 text-xs text-slate-600">
            {quote.notes}
          </p>
        )}

        {!isPro && (
          <p className="mt-6 text-center text-xs text-slate-400">
            Creado con PresupuestoFlash
          </p>
        )}
      </div>
    </main>
  );
}
