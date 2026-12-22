"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authFetch, supabaseBrowser } from "@/lib/supabase/client";
import {
  Plus,
  ArrowUpRight,
  Clock,
  ExternalLink,
  LogOut,
  Trash2,
  Home,
} from "lucide-react";

type Item = {
  id: string;
  title: string;
  occasion: string;
  status: string;
  slug?: string;
  expires_at?: string;
  created_at?: string;
};

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    supabaseBrowser()
      .auth.getUser()
      .then(({ data }) => {
        if (!data.user) router.replace("/login");
        else setUser(data.user);
      });

    const {
      data: { subscription },
    } = supabaseBrowser().auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login");
      else setUser(session.user);
    });

    return () => subscription.unsubscribe();
  }, [router]);

  async function load() {
    try {
      const r = await authFetch("/api/experiences");
      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || "Could not load experiences.");
      }

      setItems(d.experiences || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load experiences.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      void load();
    }
  }, [user]);

  async function logout() {
    await supabaseBrowser().auth.signOut();
    router.push("/");
  }

  async function remove(id: string) {
    if (!confirm("Delete this experience?")) return;

    const r = await authFetch(`/api/experiences/${id}`, {
      method: "DELETE",
    });

    if (r.ok) {
      await load();
    } else {
      setError("Could not delete experience.");
    }
  }

  return (
    <main className="dashboard-page">
      <header className="dash-nav">
        <Link href="/" className="brand">
          yelebe<span>♥</span>
        </Link>

        <div className="dash-nav-actions">
          <span className="user-email">{user?.email || ""}</span>

          <Link href="/" className="quiet-button">
            <Home size={15} />
            Home
          </Link>

          <button className="quiet-button" onClick={logout}>
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      </header>

      <section className="dash-content">
        <div className="dash-heading">
          <div>
            <div className="eyebrow">YOUR CREATIVE SPACE</div>

            <h1>
              Your little <em>worlds.</em>
            </h1>

            <p>Every feeling you've turned into something beautiful.</p>
          </div>

          <Link className="button button-primary" href="/create">
            <Plus size={17} />
            Create a moment
          </Link>
        </div>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <div className="loading-screen">Loading your worlds…</div>
        ) : !items.length ? (
          <div className="empty-state">
            <div>✿</div>

            <h2>Your first moment starts here.</h2>

            <p>Create something thoughtful for someone who matters.</p>

            <Link className="button button-primary" href="/create">
              Create your first moment
              <ArrowUpRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="experience-list">
            {items.map((item) => (
              <article className="experience-row" key={item.id}>
                <div className={`occasion-icon ${item.occasion}`}>✧</div>

                <div className="experience-meta">
                  <h3>{item.title}</h3>

                  <p>
                    {item.occasion} · Created{" "}
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString()
                      : ""}
                  </p>
                </div>

                <span className={`status status-${item.status}`}>
                  {item.status}
                </span>

                {item.status === "published" && item.slug ? (
                  <Link
                    className="icon-link"
                    href={`/e/${item.slug}`}
                    target="_blank"
                  >
                    <ExternalLink size={17} />
                  </Link>
                ) : (
                  <Link className="icon-link" href={`/create?id=${item.id}`}>
                    <ArrowUpRight size={18} />
                  </Link>
                )}

                {item.expires_at && (
                  <span className="expires">
                    <Clock size={13} />
                    {new Date(item.expires_at).toLocaleDateString()}
                  </span>
                )}

                <button
                  className="icon-link"
                  aria-label="Delete experience"
                  onClick={() => remove(item.id)}
                >
                  <Trash2 size={16} />
                </button>
              </article>
            ))}
          </div>
        )}

        <div className="dash-bottom">
          <Link href="/pricing">Explore Premium</Link>
          <Link href="/account">Account settings</Link>
          <Link href="/support">Help & support</Link>
        </div>
      </section>
    </main>
  );
}
