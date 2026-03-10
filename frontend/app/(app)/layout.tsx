"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { usePathname, useRouter } from "next/navigation";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/login");
      } else {
        setReady(true);
      }
    })();
  }, [router]);

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const navItems = [
    { href: "/log", label: "Log" },
    { href: "/stock", label: "Stock" },
    { href: "/audit", label: "Audit" },
  ];

  if (!ready) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <aside className="w-72 border-r border-slate-200 bg-white">
          <div className="p-6">
            <h1 className="text-2xl font-bold tracking-tight">
              Warehouse Integrity
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Traceable inventory records
            </p>
          </div>

          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 mt-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Integrity Status
              </p>
              <p className="mt-2 text-lg font-semibold text-emerald-600">
                System Connected
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Frontend, backend, and database are active.
              </p>
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <header className="border-b border-slate-200 bg-white">
            <div className="flex items-center justify-between px-8 py-5">
              <div>
                <p className="text-sm text-slate-500">Warehouse Dashboard</p>
                <h2 className="text-xl font-semibold tracking-tight">
                  Operational Overview
                </h2>
              </div>

              <button
                onClick={signOut}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                Sign out
              </button>
            </div>
          </header>

          <div className="p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}