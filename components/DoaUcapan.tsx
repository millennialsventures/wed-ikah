"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { supabase, type WishRow } from "@/lib/supabase";
import { CFG } from "@/lib/weddingConfig";

/* ---------- Doa + gift (mirrors wed-nisah's Doa section) ---------- */

type GiftTab = "qr" | "bank";

export function Doa() {
  const g = CFG.gift;
  const tabs: { id: GiftTab; label: string }[] = [
    ...(g.qrSrc ? [{ id: "qr" as const, label: "Imbas QR" }] : []),
    ...(g.accountNo ? [{ id: "bank" as const, label: "Pindahan Bank" }] : []),
  ];
  const [tab, setTab] = useState<GiftTab>(tabs[0]?.id ?? "qr");
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(g.accountNo.replace(/\s/g, ""));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (non-secure context) — the number stays selectable.
    }
  };

  return (
    <div className="doa">
      <p className="quote rv">
        &ldquo;Semoga Allah memberkati perkahwinan ini dengan kasih sayang,
        mengurniakan zuriat yang soleh, dan mengikat kedua-duanya dalam
        ketenangan hati.&rdquo;
      </p>
      <p className="restu rv">
        — Doa restu anda adalah hadiah yang paling bermakna —
      </p>

      {/* Hidden until real account details are set in CFG.gift. */}
      {tabs.length > 0 && (
        <div className="giftcard rv">
          <p className="lead">Hadiah bolehlah dihulurkan menerusi:</p>
          {tabs.length > 1 && (
            <div role="tablist" aria-label="Kaedah hadiah" className="gifttabs">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`gift-tab-${t.id}`}
                  aria-selected={tab === t.id}
                  aria-controls="gift-panel"
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
          <div
            id="gift-panel"
            role="tabpanel"
            aria-labelledby={`gift-tab-${tab}`}
          >
            {tab === "qr" ? (
              <div className="panel">
                <div className="qr">
                  <Image
                    src={g.qrSrc}
                    alt={`Kod DuitNow QR untuk ${g.accountName}`}
                    width={400}
                    height={400}
                    unoptimized
                  />
                </div>
                <span className="holder">{g.accountName}</span>
                <a
                  className="pill sm"
                  href={g.qrSrc}
                  download={`DuitNow-QR-${CFG.bride}.png`}
                >
                  Simpan Kod QR
                </a>
                <p className="hint">
                  Simpan, kemudian muat naik dalam aplikasi bank anda (DuitNow
                  QR). Atau tekan lama pada kod untuk simpan ke Galeri.
                </p>
              </div>
            ) : (
              <div className="panel">
                <span className="bank">{g.bank}</span>
                <span className="acct">{g.accountNo}</span>
                <span className="holder">{g.accountName}</span>
                <button type="button" className="pill sm" onClick={copy}>
                  <span aria-live="polite">
                    {copied ? "Disalin ✓" : "Salin No. Akaun"}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Ucapan: public wishes wall ---------- */

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ms-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/**
 * Reads ONLY the `rsvp_ikah_wishes` view (id/name/message/created_at), never
 * the base table — phone numbers and attendance stay private.
 * `refreshKey` changes after an RSVP is sent so a new wish shows up.
 */
export function Ucapan({
  refreshKey,
  onRsvp,
}: {
  refreshKey: unknown;
  onRsvp: () => void;
}) {
  const [wishes, setWishes] = useState<WishRow[] | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from("rsvp_ikah_wishes")
          .select("id,name,message,created_at")
          .order("created_at", { ascending: false })
          .limit(100);
        if (alive) setWishes(error ? [] : ((data as WishRow[]) ?? []));
      } catch {
        // Supabase key missing (e.g. local dev without .env.local).
        if (alive) setWishes([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, [refreshKey]);

  return (
    <div className="ucapan">
      <div className="t rv">Ucapan &amp; Doa</div>
      <p className="sub rv">daripada tetamu buat pengantin</p>
      <div className="wishbox rv">
        {wishes === null ? (
          <p className="empty">Memuatkan ucapan…</p>
        ) : wishes.length === 0 ? (
          <p className="empty">Belum ada ucapan. Jadilah yang pertama!</p>
        ) : (
          <ul>
            {wishes.map((w) => (
              <li key={w.id}>
                <p className="msg">&ldquo;{w.message}&rdquo;</p>
                <p className="by">
                  — {w.name} <span>· {fmtDate(w.created_at)}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
