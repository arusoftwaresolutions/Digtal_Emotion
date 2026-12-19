import { supabaseAdmin } from "@/lib/supabase/server";
import PricingClient from "./PricingClient";

export const dynamic = "force-dynamic";

export default async function Pricing() {
  const { data } = await supabaseAdmin()
    .from("platform_settings")
    .select("monthly_price_etb,yearly_price_etb")
    .eq("id", true)
    .maybeSingle();

  return (
    <PricingClient
      monthlyPrice={data?.monthly_price_etb ?? null}
      yearlyPrice={data?.yearly_price_etb ?? null}
    />
  );
}
