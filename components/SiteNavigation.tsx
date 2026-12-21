"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import {
  Home,
  Plus,
  LayoutDashboard,
  Bell,
  LogIn,
  UserPlus,
  LogOut,
  Menu,
  X,
  Heart,
} from "lucide-react";

export default function SiteNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = supabaseBrowser();

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(data.user);
      setReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Public recipient mini-websites must remain immersive and unbranded.
  if (pathname.startsWith("/e/")) return null;

  async function logout() {
    if (signingOut) return;

    setSigningOut(true);

    try {
      await supabaseBrowser().auth.signOut();
      setUser(null);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const links = [
    { href: "/", label: "Home", icon: Home },
    { href: "/create", label: "Create", icon: Plus },
    ...(user
      ? [
          {
            href: "/dashboard",
            label: "Dashboard",
            icon: LayoutDashboard,
          },
          {
            href: "/dashboard#notifications",
            label: "Notifications",
            icon: Bell,
          },
        ]
      : []),
  ];

  return (
    <header className="ye-global-header">
      <div className="ye-global-nav">
        <Link href="/" className="ye-global-brand" aria-label="Yelebe home">
          yelebe<span>♥</span>
        </Link>

        <nav className={`ye-global-links ${mobileOpen ? "is-open" : ""}`}>
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className={`ye-global-link ${pathname === href ? "active" : ""}`}
            >
              <Icon size={16} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          ))}

          <div className="ye-global-mobile-account">
            {ready && user ? (
              <button type="button" onClick={logout} disabled={signingOut}>
                <LogOut size={16} />
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            ) : (
              <>
                <Link href="/login">
                  <LogIn size={16} />
                  Sign in
                </Link>
                <Link href="/login?mode=register">
                  <UserPlus size={16} />
                  Create account
                </Link>
              </>
            )}
          </div>
        </nav>

        <div className="ye-global-account">
          {ready &&
            (user ? (
              <>
                <span className="ye-global-user">{user.email}</span>
                <button
                  type="button"
                  className="ye-global-signout"
                  onClick={logout}
                  disabled={signingOut}
                >
                  <LogOut size={15} />
                  {signingOut ? "Signing out…" : "Sign out"}
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="ye-global-signin">
                  Sign in
                </Link>
                <Link
                  href="/login?mode=register"
                  className="ye-global-register"
                >
                  <Heart size={14} />
                  Join Yelebe
                </Link>
              </>
            ))}
        </div>

        <button
          type="button"
          className="ye-global-menu-button"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
