import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Quote } from "@/lib/types";
import QuoteList from "@/components/QuoteList";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: quotes } = await supabase
    .from("quotes")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, quotes_this_month")
    .eq("id", user!.id)
    .single();

  const limitReached = profile?.plan === "free" && (profile?.quotes_this_month ?? 0) >= 3;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tus presupuestos</h1>
          <p className="text-sm text-slate-500">
            {profile?.plan === "free"
              ? `${profile?.quotes_this_month ?? 0} / 3 usados este mes en el plan Free`
              : "Presupuestos ilimitados — Plan Pro"}
          </p>
        </div>
        {limitReached ? (
          <Link href="/dashboard/upgrade" className="btn-primary">
            Mejora a Pro para seguir creando
          </Link>
        ) : (
          <Link href="/dashboard/quotes/new" className="btn-primary">
            + Nuevo presupuesto
          </Link>
        )}
      </div>

      <div className="mt-8">
        <QuoteList quotes={(quotes as Quote[]) ?? []} />
      </div>
    </div>
  );
}
