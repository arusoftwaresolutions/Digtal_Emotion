"use client";
import { Suspense, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Creator from "@/components/Creator";
export default function CreatePage() {
  const [ready, setReady] = useState(false);
  const router = useRouter();
  useEffect(() => {
    supabaseBrowser()
      .auth.getSession()
      .then(({ data }) => {
        if (!data.session) router.replace("/login");
        else setReady(true);
      });
    const {
      data: { subscription },
    } = supabaseBrowser().auth.onAuthStateChange((_e, s) => {
      if (!s) router.replace("/login");
    });
    return () => subscription.unsubscribe();
  }, [router]);
  if (!ready)
    return <div className="loading-screen">Preparing your creator…</div>;
  return (
    <Suspense
      fallback={<div className="loading-screen">Opening your creator…</div>}
    >
      <Creator />
    </Suspense>
  );
}
