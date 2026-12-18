import Link from "next/link";
export default function Privacy() {
  return (
    <main className="legal-page">
      <Link href="/">← Yelebe</Link>
      <h1>Privacy Notice</h1>
      <p>
        Yelebe stores account details, experience content, uploaded media, and
        payment-review references so the service can operate.
      </p>
      <h2>What we collect</h2>
      <p>
        Account email and display name; content you create; uploaded photos;
        experience publication and expiry metadata; and payment references you
        submit for manual review.
      </p>
      <h2>How we use it</h2>
      <p>
        To authenticate users, save drafts, publish recipient pages, provide
        customer support, prevent abuse, review Premium requests, and operate
        the platform.
      </p>
      <h2>Sharing</h2>
      <p>
        Recipient links are unlisted but public to anyone who has the link. Do
        not include sensitive personal information. Public experiences display
        the content and photos you chose to publish. We use Supabase for
        authentication, database, and private media storage.
      </p>
      <h2>Retention and deletion</h2>
      <p>
        Free published experiences expire within 7 days; Premium experiences
        expire within 30 days. Account deletion removes the account's experience
        records and associated media. Security logs and payment review records
        may be retained as required for operations or law.
      </p>
      <h2>Your choices</h2>
      <p>
        You can edit drafts, choose what to publish, and delete your account.
        Contact the platform operator for privacy requests.
      </p>
    </main>
  );
}
