import UpgradeButton from "@/components/UpgradeButton";

export default function UpgradePage() {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h1 className="text-2xl font-bold">Mejora a PresupuestoFlash Pro</h1>
      <p className="mt-2 text-slate-600">
        Presupuestos ilimitados, sin marca de agua, y tu logo en cada PDF.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="card p-8">
          <h3 className="text-lg font-semibold">Mensual</h3>
          <p className="mt-2 text-3xl font-bold">
            $9<span className="text-base font-normal text-slate-500">/mes</span>
          </p>
          <UpgradeButton plan="monthly" label="Suscribirme" className="btn-primary mt-8 w-full" />
        </div>

        <div className="card border-brand-500 p-8 ring-2 ring-brand-500">
          <h3 className="text-lg font-semibold text-brand-600">De por vida</h3>
          <p className="mt-2 text-3xl font-bold">$79</p>
          <UpgradeButton plan="lifetime" label="Pagar una vez" className="btn-primary mt-8 w-full" />
        </div>
      </div>
    </div>
  );
}
