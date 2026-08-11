"use client";

import { useState } from "react";

export default function UpgradeButton({
  plan,
  label,
  className
}: {
  plan: "monthly" | "lifetime";
  label: string;
  className?: string;
}) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan })
    });
    const { url, error } = await res.json();
    if (url) {
      window.location.href = url;
    } else {
      alert(error ?? "No se pudo iniciar el pago");
      setLoading(false);
    }
  }

  return (
    <button onClick={handleClick} disabled={loading} className={className}>
      {loading ? "Redirigiendo..." : label}
    </button>
  );
}
