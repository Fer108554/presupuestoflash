import Link from "next/link";

const features = [
  {
    title: "Presupuestos en 2 minutos",
    desc: "Agrega líneas, impuestos y descuentos. Genera el PDF al instante, sin plantillas de Word."
  },
  {
    title: "Tu marca, no la nuestra",
    desc: "Logo, colores y datos de tu negocio en cada documento (plan Pro)."
  },
  {
    title: "Link para el cliente",
    desc: "Comparte un enlace donde tu cliente ve y aprueba el presupuesto online."
  },
  {
    title: "Seguimiento de estado",
    desc: "Borrador, enviado, aceptado o rechazado — todo en un solo panel."
  }
];

export default function LandingPage() {
  return (
    <main>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-lg font-bold text-brand-600">PresupuestoFlash</span>
          <nav className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Iniciar sesión
            </Link>
            <Link href="/login" className="btn-primary">
              Empezar gratis
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          Presupuestos profesionales para freelancers,{" "}
          <span className="text-brand-600">en minutos, no en Excel</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          Crea presupuestos con tu marca, compártelos con un link y trackea si el cliente los aceptó.
          Gratis para tus primeros 3 presupuestos al mes.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/login" className="btn-primary px-6 py-3 text-base">
            Crear mi primer presupuesto
          </Link>
          <a href="#precios" className="btn-secondary px-6 py-3 text-base">
            Ver precios
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card p-6">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="precios" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold">Precios simples</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          <div className="card p-8">
            <h3 className="text-lg font-semibold">Free</h3>
            <p className="mt-2 text-3xl font-bold">$0</p>
            <ul className="mt-6 space-y-2 text-sm text-slate-600">
              <li>3 presupuestos / mes</li>
              <li>PDF con marca de agua</li>
              <li>Link compartible</li>
            </ul>
            <Link href="/login" className="btn-secondary mt-8 w-full">
              Empezar gratis
            </Link>
          </div>

          <div className="card border-brand-500 p-8 ring-2 ring-brand-500">
            <h3 className="text-lg font-semibold text-brand-600">Pro mensual</h3>
            <p className="mt-2 text-3xl font-bold">
              $9<span className="text-base font-normal text-slate-500">/mes</span>
            </p>
            <ul className="mt-6 space-y-2 text-sm text-slate-600">
              <li>Presupuestos ilimitados</li>
              <li>Sin marca de agua</li>
              <li>Logo y colores propios</li>
            </ul>
            <Link href="/login?plan=monthly" className="btn-primary mt-8 w-full">
              Empezar Pro
            </Link>
          </div>

          <div className="card p-8">
            <h3 className="text-lg font-semibold">Pro de por vida</h3>
            <p className="mt-2 text-3xl font-bold">$79</p>
            <ul className="mt-6 space-y-2 text-sm text-slate-600">
              <li>Pago único, acceso de por vida</li>
              <li>Todo lo del plan Pro</li>
              <li>Actualizaciones futuras incluidas</li>
            </ul>
            <Link href="/login?plan=lifetime" className="btn-secondary mt-8 w-full">
              Pagar una vez
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} PresupuestoFlash
      </footer>
    </main>
  );
}
