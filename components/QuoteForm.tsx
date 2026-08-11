"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { calcTotals, type Quote, type QuoteItem } from "@/lib/types";
import { downloadQuotePdf } from "@/lib/pdf-generator";

type Props = {
  userId: string;
  existing?: Quote | null;
  isPro: boolean;
  businessName: string;
};

const emptyItem: QuoteItem = { description: "", quantity: 1, unit_price: 0 };

export default function QuoteForm({ userId, existing, isPro, businessName }: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [clientName, setClientName] = useState(existing?.client_name ?? "");
  const [clientEmail, setClientEmail] = useState(existing?.client_email ?? "");
  const [currency, setCurrency] = useState(existing?.currency ?? "USD");
  const [items, setItems] = useState<QuoteItem[]>(existing?.items?.length ? existing.items : [emptyItem]);
  const [taxRate, setTaxRate] = useState(existing?.tax_rate ?? 0);
  const [discount, setDiscount] = useState(existing?.discount ?? 0);
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [status, setStatus] = useState(existing?.status ?? "draft");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { subtotal, tax, total } = calcTotals(items, taxRate, discount);

  function updateItem(index: number, field: keyof QuoteItem, value: string | number) {
    setItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  }

  function addItem() {
    setItems((prev) => [...prev, { ...emptyItem }]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      user_id: userId,
      client_name: clientName,
      client_email: clientEmail || null,
      currency,
      items,
      tax_rate: taxRate,
      discount,
      notes,
      status
    };

    if (existing) {
      const { error } = await supabase.from("quotes").update(payload).eq("id", existing.id);
      if (error) setError(error.message);
    } else {
      // Verifica límite del plan free antes de insertar
      const { data: profile } = await supabase
        .from("profiles")
        .select("plan, quotes_this_month")
        .eq("id", userId)
        .single();

      if (profile?.plan === "free" && (profile?.quotes_this_month ?? 0) >= 3) {
        setError("Alcanzaste el límite de 3 presupuestos este mes. Mejora a Pro para continuar.");
        setSaving(false);
        return;
      }

      const { error } = await supabase.from("quotes").insert(payload);
      if (error) {
        setError(error.message);
      } else {
        await supabase
          .from("profiles")
          .update({ quotes_this_month: (profile?.quotes_this_month ?? 0) + 1 })
          .eq("id", userId);
      }
    }

    setSaving(false);
    if (!error) {
      router.push("/dashboard");
      router.refresh();
    }
  }

  function handleDownloadPdf() {
    downloadQuotePdf({
      businessName,
      clientName,
      clientEmail,
      currency,
      items,
      taxRate,
      discount,
      notes,
      watermark: !isPro
    });
  }

  return (
    <form onSubmit={handleSave} className="grid gap-8 lg:grid-cols-3">
      <div className="card space-y-4 p-6 lg:col-span-2">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium">Cliente</label>
            <input
              className="input mt-1"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Nombre del cliente o empresa"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Email del cliente</label>
            <input
              className="input mt-1"
              type="email"
              value={clientEmail ?? ""}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="cliente@empresa.com"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Líneas del presupuesto</label>
          <div className="mt-2 space-y-2">
            {items.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  className="input flex-1"
                  placeholder="Descripción del servicio"
                  value={item.description}
                  onChange={(e) => updateItem(idx, "description", e.target.value)}
                />
                <input
                  className="input w-20"
                  type="number"
                  min={0}
                  value={item.quantity}
                  onChange={(e) => updateItem(idx, "quantity", Number(e.target.value))}
                />
                <input
                  className="input w-28"
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.unit_price}
                  onChange={(e) => updateItem(idx, "unit_price", Number(e.target.value))}
                />
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="text-slate-400 hover:text-red-500"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={addItem} className="btn-secondary mt-3 text-xs">
            + Agregar línea
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="text-sm font-medium">Moneda</label>
            <input className="input mt-1" value={currency} onChange={(e) => setCurrency(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Impuesto (%)</label>
            <input
              className="input mt-1"
              type="number"
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Descuento ($)</label>
            <input
              className="input mt-1"
              type="number"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Notas</label>
          <textarea
            className="input mt-1"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Condiciones de pago, validez del presupuesto, etc."
          />
        </div>

        {existing && (
          <div>
            <label className="text-sm font-medium">Estado</label>
            <select
              className="input mt-1"
              value={status}
              onChange={(e) => setStatus(e.target.value as Quote["status"])}
            >
              <option value="draft">Borrador</option>
              <option value="sent">Enviado</option>
              <option value="accepted">Aceptado</option>
              <option value="rejected">Rechazado</option>
            </select>
          </div>
        )}
      </div>

      <div className="card h-fit space-y-4 p-6">
        <h3 className="font-semibold">Resumen</h3>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Subtotal</span>
            <span>
              {currency} {subtotal.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Descuento</span>
            <span>
              -{currency} {discount.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Impuesto</span>
            <span>
              {currency} {tax.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold">
            <span>Total</span>
            <span>
              {currency} {total.toFixed(2)}
            </span>
          </div>
        </div>

        {!isPro && (
          <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
            El PDF incluirá la marca de agua "Creado con PresupuestoFlash". Mejora a Pro para quitarla.
          </p>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? "Guardando..." : "Guardar presupuesto"}
        </button>
        <button type="button" onClick={handleDownloadPdf} className="btn-secondary w-full">
          Descargar PDF
        </button>
      </div>
    </form>
  );
}
