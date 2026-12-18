"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
type R = {
  id: string;
  slug: string;
  reason: string;
  details: string;
  status: string;
};
export default function AdminReports() {
  const [items, setItems] = useState<R[]>([]);
  const [error, setError] = useState("");
  const router = useRouter();
  async function load() {
    try {
      const r = await authFetch("/api/admin/reports");
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setItems(d.reports || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
    }
  }
  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      const { data, error } = await supabaseBrowser().auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        router.replace("/login");
        return;
      }

      await load();
    };

    void checkAuth();

    return () => {
      active = false;
    };
  }, [router]);
  async function act(id: string, status: string) {
    try {
      const r = await authFetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    }
  }
  return (
    <main className="dashboard-page">
      <header className="dash-nav">
        <Link href="/admin" className="brand">
          yelebe<span>♥</span>
        </Link>
        <Link href="/admin">Admin home</Link>
      </header>
      <section className="dash-content">
        <h1>
          Content <em>reports.</em>
        </h1>
        {error && <p className="error-text">{error}</p>}
        {items.map((x) => (
          <article className="experience-row" key={x.id}>
            <div className="experience-meta">
              <h3>{x.reason}</h3>
              <p>
                {x.slug} · {x.details}
              </p>
            </div>
            <span className="status">{x.status}</span>
            {x.status === "open" && (
              <>
                <Link href={`/e/${x.slug}`} target="_blank">
                  Review
                </Link>
                <button
                  className="quiet-button"
                  onClick={() => act(x.id, "reviewed")}
                >
                  Mark reviewed
                </button>
                <button
                  className="quiet-button"
                  onClick={() => act(x.id, "dismissed")}
                >
                  Dismiss
                </button>
              </>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
