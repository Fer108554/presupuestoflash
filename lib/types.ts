export type QuoteItem = {
  description: string;
  quantity: number;
  unit_price: number;
};

export type QuoteStatus = "draft" | "sent" | "accepted" | "rejected";

export type Quote = {
  id: string;
  user_id: string;
  public_id: string;
  client_name: string;
  client_email: string | null;
  currency: string;
  items: QuoteItem[];
  tax_rate: number;
  discount: number;
  notes: string;
  status: QuoteStatus;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  email: string;
  business_name: string;
  logo_url: string | null;
  brand_color: string;
  plan: "free" | "pro";
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  quotes_this_month: number;
  quotes_month_reset: string;
  created_at: string;
};

export function calcTotals(items: QuoteItem[], taxRate: number, discount: number) {
  const subtotal = items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);
  const afterDiscount = subtotal - discount;
  const tax = afterDiscount * (taxRate / 100);
  const total = afterDiscount + tax;
  return { subtotal, tax, total };
}
