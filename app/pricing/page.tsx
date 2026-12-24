import type { Metadata } from "next";
import { supabaseAdmin } from "@/lib/supabase/server";
import PricingClient from "./PricingClient";

export const metadata: Metadata = {
  title: "Pricing — Yelebe Digital Gifts",
  description:
    "Explore Yelebe pricing for personalized digital gifts, interactive birthday websites, romantic surprises and meaningful experiences. Choose a plan that fits.",
  alternates: {
    canonical: "/pricing",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    url: "/pricing",
    title: "Pricing — Yelebe Digital Gifts",
    description:
      "Explore Yelebe pricing for personalized digital gifts, interactive birthday websites, romantic surprises and meaningful experiences. Choose a plan that fits.",
  },
};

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
