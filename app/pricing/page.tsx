import type { Metadata } from "next";
import { supabaseAdmin } from "@/lib/supabase/server";
import PricingClient from "./PricingClient";

export const metadata: Metadata = {
  title: "Pricing — Digital Gifts in Ethiopia",
  description:
    "Explore Yelebe's Free and Premium plans for personalized digital gifts, interactive birthday websites, romantic surprises and memorable experiences. Compare plans and create your special gift.",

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
    siteName: "Yelebe",
    title: "Yelebe Pricing — Free and Premium Digital Gifts",
    description:
      "Discover Yelebe's plans for creating personalized digital gifts, interactive mini-websites and meaningful surprises.",
    locale: "en_ET",
  },

  twitter: {
    card: "summary_large_image",
    title: "Yelebe Pricing — Free and Premium Plans",
    description:
      "Find the right plan for creating personalized digital gifts and unforgettable experiences.",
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
