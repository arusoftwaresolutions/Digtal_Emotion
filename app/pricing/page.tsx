import Link from "next/link";
import { Check, Heart, ArrowLeft } from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function Pricing() {
  const { data } = await supabaseAdmin()
    .from("platform_settings")
    .select("monthly_price_etb,yearly_price_etb")
    .eq("id", true)
    .maybeSingle();
  return (
    <main className="pricing-page">
      <nav className="nav wrap">
        <Link className="brand" href="/">
          yelebe<span>♥</span>
        </Link>
        <Link className="back-link" href="/dashboard">
          <ArrowLeft size={15} /> Dashboard
        </Link>
      </nav>
      <section className="pricing-content">
        <div className="eyebrow">SOMETHING MORE PERSONAL</div>
        <h1>
          Make more room
          <br />
          for <em>meaning.</em>
        </h1>
        <p>
          Start free. Upgrade when you need more ways to express what matters.
        </p>
        <div className="pricing-grid">
          <article className="price-card">
            <span>FREE</span>
            <h2>0 ETB</h2>
            <p>For little moments that deserve to be shared.</p>
            <ul>
              {[
                "Interactive mini-websites",
                "Personal messages and names",
                "Animated effects and reveals",
                "All core occasions and themes",
                "Yelebe branding",
                "Up to 7 days online",
                "No photo uploads",
              ].map((x) => (
                <li key={x}>
                  <Check size={15} />
                  {x}
                </li>
              ))}
            </ul>
            <Link
              className="button button-secondary full"
              href="/login?plan=free"
            >
              Start creating
            </Link>
          </article>
          <article className="price-card price-premium">
            <span>PREMIUM</span>
            <h2>
              {data?.monthly_price_etb ?? "—"} ETB <small>/ month</small>
            </h2>
            <p>For people who want the whole creative canvas.</p>
            <ul>
              {[
                "Everything in Free",
                "AI-assisted custom experiences",
                "Advanced motion and visual effects",
                "Up to 30 days online",
                "Personal photo gallery (up to 12 photos)",
                "Background audio",
                "Premium ends automatically after the selected term",
              ].map((x) => (
                <li key={x}>
                  <Check size={15} />
                  {x}
                </li>
              ))}
            </ul>
            <p>Yearly: {data?.yearly_price_etb ?? "—"} ETB</p>
            <Link className="button button-primary full" href="/upgrade">
              Request Premium
            </Link>
            <small>Payment is reviewed manually. No automatic renewal.</small>
          </article>
        </div>
      </section>
    </main>
  );
}
