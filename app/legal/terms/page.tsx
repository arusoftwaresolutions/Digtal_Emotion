import Link from "next/link";
export default function Terms() {
  return (
    <main className="legal-page">
      <Link href="/">← Yelebe</Link>
      <h1>Terms of Service</h1>
      <p>
        Yelebe lets users create and share personal interactive experiences. You
        are responsible for the content you upload and share.
      </p>
      <h2>Acceptable use</h2>
      <p>
        Do not upload content that violates another person's rights, contains
        abuse, harassment, threats, unlawful material, malware, or
        non-consensual intimate imagery. You must have permission to use
        uploaded photos, music, and other media.
      </p>
      <h2>Published experiences</h2>
      <p>
        Free experiences expire no later than 7 days after publishing; Premium
        experiences expire no later than 30 days after publishing. Expired
        experiences are no longer available to recipients. You are responsible
        for sharing links with intended recipients.
      </p>
      <h2>Premium and manual payment review</h2>
      <p>
        Premium access is activated only after a payment request is reviewed and
        approved. Submitting a payment reference is not proof of payment or a
        guarantee of activation. Pricing and availability may change.
      </p>
      <h2>Account and content</h2>
      <p>
        You may request account deletion from account settings. We may restrict
        content or accounts that breach these terms or create risk for users or
        the platform.
      </p>
      <h2>Availability</h2>
      <p>
        We work to keep Yelebe available, but do not promise uninterrupted
        service. Keep your own copies of important content.
      </p>
      <p>Contact: support contact to be configured by the platform operator.</p>
    </main>
  );
}
