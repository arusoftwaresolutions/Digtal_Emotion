import Link from "next/link";
import { Mail, ArrowLeft } from "lucide-react";
export default function Support() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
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
        {email ? (
          <a className="button button-primary full" href={`mailto:${email}`}>
            <Mail size={16} /> Email support
          </a>
        ) : (
          <p className="notice-text">
            Support email will be published here when configured by the Yelebe
            team.
          </p>
        )}
        <Link href="/legal/terms" className="back-link">
          <ArrowLeft size={14} /> Terms of Service
        </Link>
        <Link href="/legal/privacy" className="back-link">
          Privacy Notice
        </Link>
      </section>
    </main>
  );
}
