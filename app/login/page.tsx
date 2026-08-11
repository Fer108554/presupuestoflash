"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });

    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="card w-full max-w-sm p-8">
        <h1 className="text-xl font-bold">Entra a PresupuestoFlash</h1>
        <p className="mt-1 text-sm text-slate-600">
          Te enviamos un link mágico, sin contraseñas.
        </p>

        {sent ? (
          <p className="mt-6 rounded-lg bg-brand-50 p-4 text-sm text-brand-700">
            Revisa tu correo <strong>{email}</strong> y haz clic en el enlace para entrar.
          </p>
        ) : (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="email"
              required
              placeholder="tucorreo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Enviando..." : "Enviar link mágico"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
