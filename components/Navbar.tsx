"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

export default function Navbar({ profile }: { profile: Profile | null }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/dashboard" className="text-lg font-bold text-brand-600">
          PresupuestoFlash
        </Link>
        <div className="flex items-center gap-4">
          {profile && (
            <span
              className={
                "rounded-full px-3 py-1 text-xs font-medium " +
                (profile.plan === "pro"
                  ? "bg-brand-100 text-brand-700"
                  : "bg-slate-100 text-slate-600")
              }
            >
              {profile.plan === "pro" ? "Plan Pro" : "Plan Free"}
            </span>
          )}
          {profile?.plan !== "pro" && (
            <Link href="/dashboard/upgrade" className="btn-secondary text-xs">
              Mejorar plan
            </Link>
          )}
          <button onClick={handleLogout} className="text-sm text-slate-500 hover:text-slate-800">
            Salir
          </button>
        </div>
      </div>
    </header>
  );
}
