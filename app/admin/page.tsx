"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import type { RsvpRow } from "@/lib/supabase";
import { fadeUp, staggerContainer } from "@/lib/motion";

type Summary = {
  total: number;
  hadir: number;
  tidak: number;
  guests: number;
};

type State =
  | { status: "locked" }
  | { status: "wrong" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      rows: RsvpRow[];
      summary: Summary;
    };

const inputCls =
  "w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-300 transition";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [state, setState] = useState<State>({ status: "locked" });

  const lock = () => setState({ status: "locked" });

  const fetchRsvps = useCallback(
    async (token: string) => {
      setState({ status: "loading" });
      const res = await fetch("/api/admin/rsvps", {
        headers: { authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setState({ status: "wrong" });
        return;
      }
      const body = await res.json();
      if (!res.ok) {
        setState({
          status: "error",
          message: body?.error ?? "Tidak dapat memuatkan senarai",
        });
        return;
      }
      setState({ status: "ready", rows: body.rows, summary: body.summary });
    },
    []
  );

  useEffect(() => {
    const saved = window.localStorage.getItem("rsvp_admin") ?? "";
    if (saved) void fetchRsvps(saved);
  }, [fetchRsvps]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    window.localStorage.setItem("rsvp_admin", password);
    void fetchRsvps(password);
  };

  const logout = () => {
    window.localStorage.removeItem("rsvp_admin");
    setPassword("");
    lock();
  };

  return (
    <main className="min-h-screen bg-neutral-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-neutral-900">
              Senarai RSVP
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Halaman khas untuk keluarga sahaja.
            </p>
          </div>
          {state.status === "ready" && (
            <button
              onClick={logout}
              className="rounded-full border border-neutral-300 px-4 py-2 text-sm text-neutral-700 transition hover:bg-neutral-900 hover:text-white"
            >
              Log keluar
            </button>
          )}
        </header>

        {(state.status === "locked" || state.status === "wrong") && (
          <form
            onSubmit={submit}
            className="mx-auto mt-12 max-w-sm rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm"
          >
            <h2 className="text-xl font-semibold text-neutral-900">
              Kata laluan
            </h2>
            {state.status === "wrong" && (
              <p className="mt-2 text-sm text-red-600">
                Kata laluan salah. Sila cuba lagi.
              </p>
            )}
            <input
              type="password"
              className={`${inputCls} mt-4`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata laluan"
            />
            <button
              type="submit"
              className="mt-4 w-full rounded-full bg-neutral-900 py-3 text-base text-white transition hover:bg-neutral-700"
            >
              Seterusnya
            </button>
          </form>
        )}

        {state.status === "loading" && (
          <p className="mt-16 text-center text-neutral-500">
            Memuatkan senarai…
          </p>
        )}

        {state.status === "error" && (
          <div className="mt-12 rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
            {state.message}
          </div>
        )}

        {state.status === "ready" && (
          <>
            <motion.div
              className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
              variants={staggerContainer(0.08)}
              initial="hidden"
              animate="show"
            >
              {[
                ["Jumlah", state.summary.total],
                ["Hadir", state.summary.hadir],
                ["Tidak", state.summary.tidak],
                ["Tetamu", state.summary.guests],
              ].map(([label, value]) => (
                <motion.div
                  key={label}
                  variants={fadeUp}
                  className="rounded-xl border border-neutral-200 bg-white p-4 text-center shadow-sm"
                >
                  <p className="text-3xl font-semibold text-neutral-900">
                    {value}
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">{label}</p>
                </motion.div>
              ))}
            </motion.div>

            <div className="mt-8 space-y-3">
              {state.rows.length === 0 && (
                <p className="rounded-xl border border-neutral-200 bg-white p-6 text-center text-neutral-500">
                  Belum ada sebarang RSVP.
                </p>
              )}
              {state.rows.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.6), duration: 0.4 }}
                  className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-base font-semibold text-neutral-900">
                      {r.name}
                    </p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs tracking-wide ${
                        r.attendance === "hadir"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {r.attendance === "hadir"
                        ? `Hadir (${r.guest_count} org)`
                        : "Tidak hadir"}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-500">
                    <span>
                      {new Date(r.created_at).toLocaleString("ms-MY", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                    {r.phone && (
                      <a
                        href={`tel:${r.phone.replace(/[- ]/g, "")}`}
                        className="text-neutral-700 underline-offset-4 hover:underline"
                      >
                        {r.phone}
                      </a>
                    )}
                  </div>
                  {r.message && (
                    <p className="mt-2 rounded-lg bg-neutral-50 px-3 py-2 text-sm italic text-neutral-600">
                      &ldquo;{r.message}&rdquo;
                    </p>
                  )}
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
