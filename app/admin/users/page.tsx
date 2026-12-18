"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser, authFetch } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
type U = {
  uid: string;
  email: string;
  disabled: boolean;
  plan: string;
  createdAt: string;
};
export default function AdminUsers() {
  const [items, setItems] = useState<U[]>([]);
  const [error, setError] = useState("");
  const router = useRouter();
  async function load() {
    try {
      const r = await authFetch("/api/admin/users");
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setItems(d.users || []);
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
  async function toggle(x: U) {
    try {
      const r = await authFetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: x.uid, disabled: !x.disabled }),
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
          Platform <em>users.</em>
        </h1>
        {error && <p className="error-text">{error}</p>}
        {items.map((x) => (
          <article className="experience-row" key={x.uid}>
            <div className="experience-meta">
              <h3>{x.email}</h3>
              <p>
                {x.plan} · {x.createdAt}
              </p>
            </div>
            <span
              className={`status ${x.disabled ? "status-expired" : "status-published"}`}
            >
              {x.disabled ? "disabled" : "active"}
            </span>
            <button className="quiet-button" onClick={() => toggle(x)}>
              {x.disabled ? "Enable" : "Disable"}
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}
