import type { Metadata } from "next";
import Link from "next/link";
import { Mail, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Yelebe Support",
  description:
    "Contact the Yelebe support team for account access, payment assistance, digital gift links, technical issues and questions about our services.",

  alternates: {
    canonical: "/support",
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    type: "website",
    url: "/support",
    siteName: "Yelebe",
    title: "Yelebe Support — We're Here to Help",
    description:
      "Get help with your Yelebe account, payments, shared experiences and technical questions.",
    locale: "en_ET",
  },

  twitter: {
    card: "summary",
    title: "Yelebe Support",
    description: "Contact Yelebe for account, payment and technical support.",
  },
};

export default function Support() {
  const email =
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "yelebeemotion@gmail.com";

  return (
    <main className="auth-page">
      <Link href="/" className="brand auth-brand">
        yelebe<span>♥</span>
      </Link>

      <section className="auth-card">
        <div className="eyebrow">WE'RE HERE TO HELP</div>

        <h1>
          Need a little <em>help?</em>
        </h1>

        <p>
          For account access, payment reviews, experience links, or content
          reports, contact the Yelebe team.
        </p>

        <a className="button button-primary full" href={`mailto:${email}`}>
          <Mail size={16} />
          Email support
        </a>

        <Link href="/legal/terms" className="back-link">
          <ArrowLeft size={14} />
          Terms of Service
        </Link>

        <Link href="/legal/privacy" className="back-link">
          Privacy Notice
        </Link>
      </section>
    </main>
  );
}
