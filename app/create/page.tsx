"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import Creator from "@/components/Creator";

export default function CreatePage() {
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = supabaseBrowser();
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace("/login");
      }
    });

    const checkSession = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (!active) return;

        if (error || !session) {
          router.replace("/login");
          return;
        }

        setReady(true);
      } catch {
        if (active) {
          router.replace("/login");
        }
      }
    };

    checkSession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  if (!ready) {
    return <div className="loading-screen">Preparing your creator…</div>;
  }

  return (
    <Suspense
      fallback={<div className="loading-screen">Opening your creator…</div>}
    >
      <Creator />
    </Suspense>
  );
}
