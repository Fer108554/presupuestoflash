import { createClient } from "@/lib/supabase/server";
import QuoteForm from "@/components/QuoteForm";
import type { Quote } from "@/lib/types";
import { notFound } from "next/navigation";

export default async function EditQuotePage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: quote } = await supabase
    .from("quotes")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user!.id)
    .single();

  if (!quote) notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, business_name")
    .eq("id", user!.id)
    .single();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Presupuesto para {quote.client_name}</h1>
        <a
          href={`/p/${quote.public_id}`}
          target="_blank"
          className="text-sm text-brand-600 hover:underline"
        >
          Ver link público ↗
        </a>
      </div>
      <QuoteForm
        userId={user!.id}
        existing={quote as Quote}
        isPro={profile?.plan === "pro"}
        businessName={profile?.business_name ?? ""}
      />
    </div>
  );
}
