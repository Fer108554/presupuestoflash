import { createClient } from "@/lib/supabase/server";
import QuoteForm from "@/components/QuoteForm";

export default async function NewQuotePage() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, business_name")
    .eq("id", user!.id)
    .single();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Nuevo presupuesto</h1>
      <QuoteForm
        userId={user!.id}
        isPro={profile?.plan === "pro"}
        businessName={profile?.business_name ?? ""}
      />
    </div>
  );
}
