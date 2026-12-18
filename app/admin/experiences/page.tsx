"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
type E = {
  id: string;
  title: string;
  occasion: string;
  status: string;
  ownerId: string;
  slug?: string;
};
export default function AdminExperiences() {
  const [items, setItems] = useState<E[]>([]);
  const [error, setError] = useState("");
  const router = useRouter();
  async function load() {
    try {
      const r = await authFetch("/api/admin/experiences");
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setItems(d.experiences || []);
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
  async function act(id: string, action: string) {
    try {
      const r = await authFetch("/api/admin/experiences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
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
          Published <em>experiences.</em>
        </h1>
        {error && <p className="error-text">{error}</p>}
        {items.map((x) => (
          <article className="experience-row" key={x.id}>
            <div className="experience-meta">
              <h3>{x.title}</h3>
              <p>
                {x.occasion} · {x.ownerId}
              </p>
            </div>
            <span className={`status status-${x.status}`}>{x.status}</span>
            {x.slug && (
              <Link href={`/e/${x.slug}`} target="_blank">
                Open
              </Link>
            )}
            {x.status === "published" ? (
              <button
                className="quiet-button danger-text"
                onClick={() => act(x.id, "hide")}
              >
                Hide
              </button>
            ) : x.status === "moderated" ? (
              <button
                className="quiet-button"
                onClick={() => act(x.id, "restore")}
              >
                Restore
              </button>
            ) : null}
          </article>
        ))}
      </section>
    </main>
  );
}
