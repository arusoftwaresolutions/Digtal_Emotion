"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, ArrowLeft, Crown } from "lucide-react";
import { authFetch } from "@/lib/supabase/client";

type Props = {
  monthlyPrice: number | null;
  yearlyPrice: number | null;
};

export default function PricingClient({ monthlyPrice, yearlyPrice }: Props) {
  const [account, setAccount] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch("/api/account")
      .then(async (r) => {
        if (!r.ok) return;
        const data = await r.json();
        setAccount(data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const premiumActive =
    account?.plan === "premium" &&
    account?.premiumUntil &&
    new Date(account.premiumUntil).getTime() > Date.now();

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

        {!loading && premiumActive && (
          <div className="premium-active-notice">
            <Crown size={22} />
            <div>
              <strong>Your Premium subscription is active.</strong>
              <p>
                You already have access to Premium until{" "}
                {new Date(account.premiumUntil).toLocaleString()}. You don't
                need to purchase another subscription.
              </p>
            </div>
          </div>
        )}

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
              {monthlyPrice ?? "—"} ETB <small>/ month</small>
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

            <p>Yearly: {yearlyPrice ?? "—"} ETB</p>

            {loading ? (
              <button className="button button-primary full" disabled>
                Checking subscription...
              </button>
            ) : premiumActive ? (
              <Link className="button button-primary full" href="/create">
                Explore your Premium dashboard
              </Link>
            ) : (
              <Link className="button button-primary full" href="/upgrade">
                Request Premium
              </Link>
            )}

            <small>Payment is reviewed manually. No automatic renewal.</small>
          </article>
        </div>
      </section>
    </main>
  );
}
