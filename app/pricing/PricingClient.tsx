"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  ArrowLeft,
  Crown,
  Heart,
  Sparkles,
  Share2,
  Clock,
} from "lucide-react";
import { authFetch } from "@/lib/supabase/client";

type Props = {
  monthlyPrice: number | null;
  yearlyPrice: number | null;
};

type AccountData = {
  plan: "free" | "premium";
  premiumUntil: string | null;
  email?: string;
  displayName?: string | null;
  emailVerified?: boolean;
  premiumStartedAt?: string | null;
};

export default function PricingClient({ monthlyPrice, yearlyPrice }: Props) {
  const [account, setAccount] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      try {
        const response = await authFetch("/api/account");

        if (!response.ok) return;

        const data: AccountData = await response.json();

        if (active) {
          setAccount(data);
        }
      } catch (error) {
        console.error("Failed to load account:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAccount();

    return () => {
      active = false;
    };
  }, []);

  const premiumExpiry = account?.premiumUntil
    ? new Date(account.premiumUntil)
    : null;

  const premiumActive =
    account?.plan === "premium" &&
    premiumExpiry !== null &&
    !Number.isNaN(premiumExpiry.getTime()) &&
    premiumExpiry.getTime() > Date.now();

  const formatPrice = (price: number | null) =>
    price !== null && Number.isFinite(price)
      ? `${price.toLocaleString()} ETB`
      : "Not configured";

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
                {premiumExpiry?.toLocaleString()}. You don't need to purchase
                another subscription.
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
                "No personal photo uploads",
              ].map((feature) => (
                <li key={feature}>
                  <Check size={15} />
                  {feature}
                </li>
              ))}
            </ul>

            <Link className="button button-secondary full" href="/create">
              Start creating
            </Link>
          </article>

          <article className="price-card price-premium">
            <span>PREMIUM</span>

            <h2>
              {formatPrice(monthlyPrice)} <small>/ month</small>
            </h2>

            <p>For people who want the whole creative canvas.</p>

            <ul>
              {[
                "Everything in Free",
                "AI-assisted custom experiences",
                "Advanced motion and visual effects",
                "Up to 30 days online",
                "Personal photo galleries",
                "Background audio",
                "Premium ends automatically after the selected term",
              ].map((feature) => (
                <li key={feature}>
                  <Check size={15} />
                  {feature}
                </li>
              ))}
            </ul>

            <p>Yearly: {formatPrice(yearlyPrice)}</p>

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

      {/* Additional useful pricing information */}
      <section
        className="pricing-content"
        style={{ maxWidth: "1000px", margin: "0 auto", paddingTop: "60px" }}
      >
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div className="eyebrow">MORE THAN A DIGITAL MESSAGE</div>

          <h2>
            What makes <em>Yelebe</em> different?
          </h2>

          <p>
            Yelebe helps you turn personal feelings into interactive digital
            experiences. Instead of sending an ordinary text message, create a
            special mini-website that someone can open through a personal link.
          </p>
        </div>

        <div className="pricing-grid">
          <article className="price-card">
            <Heart size={25} />
            <h3>Personal and meaningful</h3>
            <p>
              Create experiences for birthdays, love, friendship,
              congratulations, apologies, appreciation, proposals and special
              memories. Add personal names and messages to make each experience
              meaningful.
            </p>
          </article>

          <article className="price-card">
            <Sparkles size={25} />
            <h3>Interactive and animated</h3>
            <p>
              Yelebe mini-websites bring messages to life with animated reveals,
              visual effects and creative interactions. Premium also gives you
              access to personal photo galleries and additional creative
              features.
            </p>
          </article>

          <article className="price-card">
            <Share2 size={25} />
            <h3>One special link to share</h3>
            <p>
              After creating and publishing your experience, share its personal
              link with the recipient. They can open the experience and enjoy
              your message on their device.
            </p>
          </article>

          <article className="price-card">
            <Clock size={25} />
            <h3>Temporary experiences</h3>
            <p>
              Yelebe experiences are designed to remain online for a limited
              period. Free experiences are available for up to 7 days. Premium
              availability depends on the selected subscription term.
            </p>
          </article>
        </div>

        <div style={{ textAlign: "center", marginTop: "48px" }}>
          <div className="eyebrow">HOW IT WORKS</div>

          <h2>
            Create a moment worth <em>remembering.</em>
          </h2>
        </div>

        <div className="pricing-grid" style={{ marginTop: "28px" }}>
          <article className="price-card">
            <span>01</span>
            <h3>Choose an occasion</h3>
            <p>
              Select the kind of experience you want to create, such as a
              birthday surprise, romantic message, friendship memory or
              heartfelt apology.
            </p>
          </article>

          <article className="price-card">
            <span>02</span>
            <h3>Personalize your experience</h3>
            <p>
              Add the sender and recipient names, write your message, and
              customize the available visual and interactive features according
              to your plan.
            </p>
          </article>

          <article className="price-card">
            <span>03</span>
            <h3>Publish and share</h3>
            <p>
              Publish your completed experience and share its unique link with
              the person you want to surprise.
            </p>
          </article>
        </div>

        <div style={{ textAlign: "center", marginTop: "42px" }}>
          <p>Ready to turn your feelings into something special?</p>

          <Link className="button button-primary" href="/create">
            Create your Yelebe experience
          </Link>
        </div>
      </section>
    </main>
  );
}
