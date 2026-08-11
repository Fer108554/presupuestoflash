# PresupuestoFlash

Generador de presupuestos/cotizaciones profesionales para freelancers y pequeños negocios. Crea presupuestos con líneas de servicio, impuestos y descuentos, genera un PDF con marca propia, comparte un link público para que el cliente lo apruebe, y trackea el estado (borrador / enviado / aceptado / rechazado).

**Modelo de negocio:** Free (3 presupuestos/mes, con marca de agua) → Pro $9/mes o $79 pago único (ilimitado, sin marca de agua, marca propia), vía Stripe Checkout.

**Stack:** Next.js 14 (App Router) + TypeScript + Tailwind CSS + Supabase (auth + Postgres) + Stripe + jsPDF. Deploy en Vercel (capa gratuita).

---

## 1. Requisitos previos

- Node.js 18+
- Cuenta gratuita en [Supabase](https://supabase.com)
- Cuenta en [Stripe](https://stripe.com)
- Cuenta en [Vercel](https://vercel.com)

---

## 2. Configurar Supabase (10 min)

1. Crea un proyecto nuevo en [supabase.com/dashboard](https://supabase.com/dashboard).
2. Ve a **SQL Editor** → pega el contenido de `supabase/schema.sql` → **Run**. Esto crea las tablas `profiles` y `quotes`, los triggers y las políticas de Row Level Security.
3. Ve a **Authentication → Providers** → confirma que **Email** esté habilitado (magic link, sin contraseña — ya viene activo por defecto).
4. Ve a **Authentication → URL Configuration** → agrega tu dominio de producción (y `http://localhost:3000` en desarrollo) a **Redirect URLs**, incluyendo `/auth/callback`.
5. Ve a **Project Settings → API** → copia:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (secreta, solo servidor)

---

## 3. Configurar Stripe (10 min)

1. En el [Dashboard de Stripe](https://dashboard.stripe.com), crea dos productos:
   - **PresupuestoFlash Pro Mensual** → precio recurrente $9/mes → copia el `price_id` → `STRIPE_PRICE_ID_MONTHLY`
   - **PresupuestoFlash Pro Lifetime** → precio único $79 → copia el `price_id` → `STRIPE_PRICE_ID_LIFETIME`
2. Ve a **Developers → API keys** → copia la `Secret key` → `STRIPE_SECRET_KEY`.
3. Ve a **Developers → Webhooks → Add endpoint**:
   - URL: `https://tu-dominio.vercel.app/api/stripe/webhook`
   - Eventos a escuchar: `checkout.session.completed`, `customer.subscription.deleted`, `invoice.payment_failed`
   - Copia el **Signing secret** → `STRIPE_WEBHOOK_SECRET`

> Mientras desarrollas en local, usa `stripe listen --forward-to localhost:3000/api/stripe/webhook` (Stripe CLI) para probar el webhook.

---

## 4. Variables de entorno

Copia `.env.example` a `.env.local` y completa todos los valores obtenidos en los pasos 2 y 3:

```bash
cp .env.example .env.local
```

---

## 5. Correr en local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`. Regístrate con tu email (recibirás un link mágico), crea un presupuesto de prueba y descarga el PDF.

---

## 6. Desplegar en Vercel (menos de 15 min)

1. Sube el proyecto a un repositorio de GitHub.
2. En [vercel.com/new](https://vercel.com/new), importa el repositorio.
3. En **Environment Variables**, agrega las mismas variables de `.env.local` (usa las keys **live** de Stripe para producción, no las de test).
4. Actualiza `NEXT_PUBLIC_SITE_URL` con tu dominio real de Vercel (ej. `https://presupuestoflash.vercel.app`).
5. Despliega. Vercel te dará una URL en producción en ~2 minutos.
6. Vuelve a Supabase → **Authentication → URL Configuration** y agrega la URL final de producción.
7. Vuelve a Stripe → actualiza la URL del webhook con el dominio de producción.

Listo: la app queda 100% funcional, con auth, base de datos, cobros y generación de PDF, sin servidores que mantener (todo corre en el free tier de Vercel + Supabase hasta que tengas tráfico real).

---

## 7. Estructura del proyecto

```
presupuestoflash/
├── app/
│   ├── page.tsx                  # Landing page con pricing
│   ├── login/page.tsx            # Login con magic link
│   ├── auth/callback/route.ts    # Callback de Supabase Auth
│   ├── p/[publicId]/page.tsx     # Vista pública del presupuesto (para el cliente)
│   ├── dashboard/
│   │   ├── layout.tsx            # Layout protegido + navbar
│   │   ├── page.tsx              # Lista de presupuestos
│   │   ├── upgrade/page.tsx      # Página de precios / upgrade a Pro
│   │   └── quotes/
│   │       ├── new/page.tsx      # Crear presupuesto
│   │       └── [id]/page.tsx     # Editar presupuesto
│   └── api/stripe/
│       ├── checkout/route.ts     # Crea sesión de Stripe Checkout
│       └── webhook/route.ts      # Recibe eventos de Stripe y actualiza el plan
├── components/
│   ├── Navbar.tsx
│   ├── QuoteForm.tsx              # Formulario de líneas, totales y guardado
│   ├── QuoteList.tsx
│   └── UpgradeButton.tsx
├── lib/
│   ├── supabase/client.ts        # Cliente Supabase (browser)
│   ├── supabase/server.ts        # Cliente Supabase (server + service role)
│   ├── stripe.ts
│   ├── pdf-generator.ts          # Generación de PDF con jsPDF (100% client-side, sin costo de servidor)
│   └── types.ts
├── supabase/schema.sql           # Esquema completo + RLS
├── middleware.ts                 # Protege rutas /dashboard
└── .env.example
```

---

## 8. Ideas para escalar después

- Reemplazar el magic link por login con Google/Apple (Supabase lo soporta out-of-the-box).
- Agregar recordatorios automáticos por email cuando un presupuesto lleva X días sin respuesta (cron job de Vercel + Resend).
- Permitir múltiples usuarios por cuenta (equipos) añadiendo una tabla `teams`.
- Analítica de conversión (% de presupuestos enviados que terminan aceptados) en el dashboard.
