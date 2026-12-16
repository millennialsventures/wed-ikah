"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import type { RsvpInsert, WishRow } from "@/lib/supabase";
import { CFG } from "@/lib/weddingConfig";
import { Doa, Ucapan } from "@/components/DoaUcapan";
import {
  BOW,
  ICONS,
  PETAL_SVG,
  LEAF_PARTICLE_SVG,
  BLOOM_PARTICLE_SVG,
  HEART_MASK_URL,
  closedEnvelopeMarkup,
  crestMarkup,
  estateMarkup,
  openEnvelopeMarkup,
  scallop,
  vinylMarkup,
  wavyRect,
} from "@/lib/svg-art";
import "@/app/invitation.css";

type PageName = "invitation" | "main" | "aturcara" | "rsvp";
const PAGES: PageName[] = ["invitation", "main", "aturcara", "rsvp"];

const OVAL_SCALLOP_PATH = scallop(100, 116, 90, 104.4, 24, 0.035);
const ROUNDBTN_SCALLOP_PATH = scallop(100, 100, 90, 90, 24, 0.035);

const WA_ICON = (
  <svg viewBox="0 0 24 24">
    <path d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm5.5 14.1c-.2.6-1.2 1.2-1.7 1.2-.4 0-.9.2-3.1-.7-2.6-1.1-4.2-3.8-4.4-4-.1-.2-1-1.3-1-2.6 0-1.2.6-1.8.9-2.1.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2 0 .4 0 .5l-.4.5c-.1.2-.3.3-.1.6.1.3.6 1.1 1.4 1.8 1 .9 1.8 1.1 2 1.2.3.1.4.1.6-.1l.7-.9c.2-.2.4-.2.6-.1l1.9.9c.2.1.4.2.4.3.1.2.1.6-.1 1z" />
  </svg>
);

type PetalShape = "petal" | "leaf" | "bloom";
type Petal = {
  id: number;
  left: number;
  size: number;
  duration: number;
  shape: PetalShape;
};
const PETAL_SHAPES: PetalShape[] = ["petal", "leaf", "bloom"];
const PETAL_SHAPE_SVG: Record<PetalShape, string> = {
  petal: PETAL_SVG,
  leaf: LEAF_PARTICLE_SVG,
  bloom: BLOOM_PARTICLE_SVG,
};

export default function Invitation({ wishes }: { wishes: WishRow[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<PageName>("invitation");
  const [vinylSpin, setVinylSpin] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(1);
  const [waShareHref, setWaShareHref] = useState<string | null>(null);
  const [petals, setPetals] = useState<Petal[]>([]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const petalInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const petalId = useRef(0);
  const revealed = useRef<Set<Element>>(new Set());

  const toast = useCallback((t: string) => {
    setToastMsg(t);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const go = useCallback((name: string, push: boolean) => {
    const next = (PAGES as string[]).includes(name)
      ? (name as PageName)
      : "invitation";
    setPage(next);
    window.scrollTo(0, 0);
    if (push && location.hash !== "#" + next) location.hash = next;
  }, []);

  // initial page from hash + hash-change listener
  useEffect(() => {
    go((location.hash || "#invitation").slice(1), false);
    const onHash = () => go(location.hash.slice(1), false);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [go]);

  // stage rescale + wavy-border painting — depends on live layout, so it
  // has to run after mount/resize/page-change, same as the source's
  // fitStages()/paintShapes().
  const paintShapes = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;

    root.querySelectorAll<HTMLElement>(".stage").forEach((st) => {
      const layer = st.querySelector<HTMLElement>(".layer");
      if (!layer) return;
      const w = Number(st.dataset.w);
      const h = Number(st.dataset.h);
      layer.style.width = w + "px";
      layer.style.height = h + "px";
      const s = (st.clientWidth || w) / w;
      layer.style.transform = "scale(" + s + ")";
      st.style.height = h * s + "px";
    });

    root.querySelectorAll<SVGSVGElement>("svg[data-wavy]").forEach((s) => {
      const r = s.getBoundingClientRect();
      if (!r.width) return;
      const layer = s.closest(".layer");
      const stage = layer?.parentElement as HTMLElement | null;
      const k = stage ? Number(stage.dataset.w) / stage.clientWidth : 1;
      const w = Math.round(r.width * k);
      const h = Math.round(r.height * k);
      s.setAttribute("viewBox", "0 0 " + w + " " + h);
      const p = s.querySelector("path");
      if (!p) return;
      p.setAttribute(
        "d",
        wavyRect(5, 5, w - 10, h - 10, 2.6, Math.max(4, Math.round(w / 26))),
      );
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", s.dataset.stroke || "#16203a");
      p.setAttribute("stroke-width", "1.2");
    });
  }, []);

  const revealAll = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const activePage = root.querySelector(".page.on");
    if (!activePage) return;
    activePage.querySelectorAll<HTMLElement>(".rv").forEach((el, i) => {
      if (revealed.current.has(el)) return;
      el.style.transitionDelay = Math.min(i, 8) * 0.08 + "s";
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.05) {
        el.classList.add("in");
        revealed.current.add(el);
      }
    });
  }, []);

  // IntersectionObserver for elements not already in view on reveal pass
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealed.current.add(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    const activePage = root.querySelector(".page.on");
    activePage?.querySelectorAll(".rv").forEach((el) => {
      if (!revealed.current.has(el)) io.observe(el);
    });
    return () => io.disconnect();
  }, [page]);

  useEffect(() => {
    requestAnimationFrame(() => {
      paintShapes();
      revealAll();
    });
  }, [page, paintShapes, revealAll]);

  useEffect(() => {
    window.addEventListener("resize", paintShapes);
    const t = setTimeout(paintShapes, 150);
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(paintShapes).catch(() => {});
    }
    return () => {
      window.removeEventListener("resize", paintShapes);
      clearTimeout(t);
    };
  }, [paintShapes]);

  // countdown
  const [cd, setCd] = useState({ d: "00", h: "00", m: "00", s: "00" });
  useEffect(() => {
    const pad = (n: number) => String(n).padStart(2, "0");
    const tick = () => {
      let d = CFG.date.getTime() - Date.now();
      if (d < 0) d = 0;
      setCd({
        d: pad(Math.floor(d / 864e5)),
        h: pad(Math.floor((d % 864e5) / 36e5)),
        m: pad(Math.floor((d % 36e5) / 6e4)),
        s: pad(Math.floor((d % 6e4) / 1e3)),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Ambient falling petals/leaves/blooms, running continuously site-wide
  // (not tied to which page is active). Skipped entirely for users who
  // prefer reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const spawn = () => {
      const id = petalId.current++;
      const left = Math.random() * 100;
      const size = 8 + Math.random() * 10;
      const duration = 7 + Math.random() * 6;
      const shape = PETAL_SHAPES[Math.floor(Math.random() * PETAL_SHAPES.length)];
      setPetals((p) => [...p, { id, left, size, duration, shape }]);
      setTimeout(() => setPetals((p) => p.filter((x) => x.id !== id)), 14000);
    };
    const kicks = [0, 1, 2].map((i) => setTimeout(spawn, i * 600));
    petalInterval.current = setInterval(spawn, 2000);
    return () => {
      kicks.forEach(clearTimeout);
      if (petalInterval.current) clearInterval(petalInterval.current);
    };
  }, []);

  // --heart custom property used by the aturcara timeline's dot mask
  useEffect(() => {
    document.documentElement.style.setProperty("--heart", HEART_MASK_URL);
  }, []);

  const playMusic = useCallback(() => {
    if (!CFG.audioSrc) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(CFG.audioSrc);
      audioRef.current.loop = true;
    }
    audioRef.current
      .play()
      .then(() => setVinylSpin(true))
      .catch(() => {});
  }, []);

  const toggleVinyl = useCallback(() => {
    if (!CFG.audioSrc) {
      toast("Letak path fail muzik di CFG.audioSrc");
      return;
    }
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setVinylSpin(false);
    } else {
      playMusic();
    }
  }, [playMusic, toast]);

  const openInvitation = () => {
    go("main", true);
    playMusic();
  };

  const submitRsvp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRsvpError(null);
    setRsvpSubmitting(true);

    const form = new FormData(e.currentTarget);
    const nama = String(form.get("nama") ?? "").trim();
    const tel = String(form.get("tel") ?? "").trim();
    const hadir = String(form.get("hadir") ?? "");
    const msg = String(form.get("msg") ?? "").trim();

    const isHadir = hadir.startsWith("Ya");
    const payload: RsvpInsert = {
      name: nama,
      attendance: isHadir ? "hadir" : "tidak",
      // DB requires 1–20; admin totals only count "hadir" rows.
      guest_count: isHadir ? guestCount : 1,
      phone: tel || null,
      message: msg || null,
    };
    const { error } = await supabase.from("rsvp_ikah").insert(payload);

    setRsvpSubmitting(false);
    if (error) {
      setRsvpError(error.message);
      return;
    }

    setRsvpDone(true);
    if (CFG.whatsappRSVP) {
      const t = encodeURIComponent(
        "RSVP " +
          CFG.eventTitle +
          "\nNama: " +
          nama +
          "\nTelefon: " +
          tel +
          "\nKehadiran: " +
          hadir +
          (isHadir ? "\nBilangan tetamu: " + guestCount : "") +
          "\nUcapan: " +
          msg,
      );
      setWaShareHref("https://wa.me/" + CFG.whatsappRSVP + "?text=" + t);
    }
  };

  const monogramSeals = useMemo(
    () => ({
      cover: closedEnvelopeMarkup("cover", ""),
      rsvp: closedEnvelopeMarkup("rsvp", "Rsvp"),
      open: openEnvelopeMarkup(),
      vinyl: vinylMarkup(),
      estate: estateMarkup(),
      crest: crestMarkup(),
    }),
    [],
  );

  return (
    <div className="invite-root" ref={rootRef}>
      <div className="phone">
        <div className="petal-field">
          {petals.map((p) => (
            <div
              className="petal"
              key={p.id}
              style={{
                left: p.left + "%",
                top: -20,
                width: p.size,
                height: p.size,
                animationDuration: p.duration + "s",
              }}
              dangerouslySetInnerHTML={{ __html: PETAL_SHAPE_SVG[p.shape] }}
            />
          ))}
        </div>
        <nav id="topnav">
          {PAGES.map((name) => (
            <a
              key={name}
              href={"#" + name}
              className={page === name ? "on" : ""}
              onClick={(e) => {
                e.preventDefault();
                go(name, true);
              }}
            >
              {name === "invitation"
                ? "Invitation"
                : name === "main"
                  ? "Main page"
                  : name === "aturcara"
                    ? "Aturcara Majlis"
                    : "Rsvp"}
            </a>
          ))}
        </nav>

        {/* ==================== 1. INVITATION ==================== */}
        <section
          className={"page" + (page === "invitation" ? " on" : "")}
          id="p-invitation"
        >
          <div className="mailfrom">
            <span className="typing">YOU&apos;VE GOT MAIL FROM</span>
          </div>
          <div className="cover-names sc rv" id="coverNames">
            {CFG.bride} &amp; {CFG.groom}
          </div>
          <div className="env-wrap rv">
            <svg
              viewBox="0 0 380 260"
              dangerouslySetInnerHTML={{ __html: monogramSeals.cover }}
            />
          </div>
          <button className="clickopen rv" onClick={openInvitation}>
            CLICK TO OPEN INVITATION
          </button>
        </section>

        {/* ==================== 2. MAIN PAGE ==================== */}
        <section
          className={"page" + (page === "main" ? " on" : "")}
          id="p-main"
        >
          <div className="stage" data-w="390" data-h="906">
            <div className="layer">
              <div
                className="rv"
                style={{ left: 12, top: 0, width: 224, zIndex: 2 }}
              >
                <svg
                  viewBox="0 0 380 290"
                  dangerouslySetInnerHTML={{ __html: monogramSeals.open }}
                />
              </div>

              {/* `spin` lives on an inner element: if React re-rendered the
                  .rv wrapper's className it would wipe the imperatively-added
                  `in` class and the vinyl would vanish once music starts. */}
              <div
                className="rv"
                style={{ left: 228, top: 40, width: 84, zIndex: 3 }}
              >
                <div
                  className={"vinyl" + (vinylSpin ? " spin" : "")}
                  onClick={toggleVinyl}
                >
                  <svg
                    viewBox="0 0 120 120"
                    dangerouslySetInnerHTML={{ __html: monogramSeals.vinyl }}
                  />
                </div>
              </div>

              <div
                className="rv card-wavy wedcard"
                style={{ left: 174, top: 138, width: 200, zIndex: 5 }}
              >
                <svg preserveAspectRatio="none" data-wavy="1">
                  <path />
                </svg>
                <div className="top">
                  THE
                  <br />
                  WEDDING OF
                </div>
                <div className="nm" id="wedNames">
                  {CFG.bride}
                  <span className="amp">&amp;</span>
                  {CFG.groom}
                </div>
              </div>

              <div
                className="rv cdwrap"
                style={{ left: 4, top: 262, width: 164, zIndex: 6 }}
              >
                <div className="lbl">Counting Days</div>
                <div className="cdnum">
                  <span>{cd.d}</span>:<span>{cd.h}</span>:<span>{cd.m}</span>:
                  <span>{cd.s}</span>
                </div>
                <div className="cdlbls">
                  <span>DAYS</span>
                  <span>HOURS</span>
                  <span>MINUTES</span>
                  <span>SECONDS</span>
                </div>
              </div>

              <div
                className="rv oval"
                style={{
                  left: 0,
                  top: 334,
                  width: 212,
                  height: 244,
                  zIndex: 4,
                }}
              >
                <svg
                  className="shape"
                  viewBox="0 0 200 232"
                  preserveAspectRatio="none"
                >
                  <path
                    d={OVAL_SCALLOP_PATH}
                    fill="#33446a"
                    stroke="rgba(223,226,232,.7)"
                    strokeWidth={1}
                  />
                </svg>
                <svg className="curve" viewBox="0 0 200 232">
                  <defs>
                    <path
                      id="arcSTD"
                      d="M30 160 A 74 92 0 0 1 48 44"
                      fill="none"
                    />
                  </defs>
                  <text>
                    <textPath href="#arcSTD" startOffset="2%">
                      SAVE THE DATE
                    </textPath>
                  </text>
                </svg>
                <div className="inner">
                  <div className="d">{CFG.dateD}</div>
                  <div className="m">{CFG.dateM}</div>
                  <div className="y">{CFG.dateY}</div>
                </div>
              </div>

              <div
                className="rv"
                style={{ left: 248, top: 366, width: 132, zIndex: 4 }}
              >
                <div className="pol">
                  <div className="ph">
                    <Image
                      src="/photos/photo-1.jpg"
                      alt="Syafikah"
                      fill
                      sizes="132px"
                    />
                  </div>
                </div>
              </div>
              <div
                className="rv"
                style={{ left: 248, top: 530, width: 132, zIndex: 4 }}
              >
                <div className="pol">
                  <div className="ph">
                    <Image
                      src="/photos/photo-2.jpg"
                      alt="Syafikah"
                      fill
                      sizes="132px"
                    />
                  </div>
                </div>
              </div>
              <div
                className="rv"
                style={{ left: 248, top: 694, width: 132, zIndex: 4 }}
              >
                <div className="pol">
                  <div className="ph">
                    <Image
                      src="/photos/photo-3.jpg"
                      alt="Syafikah & Izzat"
                      fill
                      sizes="132px"
                    />
                  </div>
                </div>
              </div>

              <button
                className="rv roundbtn"
                style={{ left: 14, top: 612, width: 218, zIndex: 5 }}
                onClick={(e) => {
                  e.preventDefault();
                  go("aturcara", true);
                }}
              >
                <svg className="shape" viewBox="0 0 200 200">
                  <path
                    className="fill"
                    d={ROUNDBTN_SCALLOP_PATH}
                    fill="#d6d9df"
                    stroke="rgba(22,32,58,.5)"
                    strokeWidth={1}
                  />
                </svg>
                <svg
                  viewBox="0 0 240 64"
                  style={{
                    position: "absolute",
                    left: "25%",
                    top: "-8%",
                    width: "50%",
                  }}
                  dangerouslySetInnerHTML={{
                    __html: BOW.replace(
                      /<path /g,
                      '<path stroke="#16203a" fill="none" stroke-width="1.6" ',
                    ),
                  }}
                />
                <span className="t">
                  Aturcara
                  <br />
                  Majlis
                </span>
              </button>
            </div>
          </div>

          <div className="invcard rv">
            <svg
              className="brd"
              preserveAspectRatio="none"
              data-wavy="1"
              data-stroke="rgba(241,241,238,.75)"
            >
              <path />
            </svg>
            <div>
              <div className="bism">بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ</div>
              <div className="sal">Jemputan ikhlas daripada:</div>
              {/* CFG.parentsBride actually holds the groom's parents despite the field name */}
              <div className="nm">{CFG.parentsBride[0]}</div>
              <div className="amp">&amp;</div>
              <div className="nm">{CFG.parentsBride[1]}</div>
              <div className="serta">
                Dengan penuh kesyukuran, kami mempersilakan
              </div>
              <div className="gelaran">
                Tan Sri | Puan Sri | Dato&rsquo; Seri | Datin Seri | Dato&rsquo; |
                Datin | Tuan | Puan | Encik | Cik
              </div>
              <div className="serta">
                seisi keluarga hadir ke majlis perkahwinan anakanda kami
                bersama pasangannya:
              </div>
              <div className="couple">{CFG.brideFull}</div>
              <div className="amp">&amp;</div>
              <div className="couple">{CFG.groomFull}</div>
            </div>
          </div>

          <div className="lokasi">
            <h2 className="rv">
              LOKASI
              <br />
              MAJLIS
            </h2>
            <svg
              className="estate rv"
              viewBox="0 0 420 230"
              dangerouslySetInnerHTML={{ __html: monogramSeals.estate }}
            />
            <div className="venue rv">
              {CFG.venueLines.map((line, i) => (
                <span key={i}>
                  {line}
                  {i < CFG.venueLines.length - 1 && <br />}
                </span>
              ))}
            </div>
            <div className="vnotes rv">
              {CFG.venueNotes.map((note, i) => (
                <div key={i}>
                  <i>&#10022;</i>
                  <span>{note}</span>
                </div>
              ))}
            </div>
            <div className="row rv">
              <a
                className="pill"
                href={CFG.mapsUrl}
                target="_blank"
                rel="noopener"
              >
                Google Maps
              </a>
              <a
                className="pill"
                href={CFG.wazeUrl}
                target="_blank"
                rel="noopener"
              >
                Waze
              </a>
            </div>
          </div>

          <div className="rsvpblock">
            <div className="gardenbg" />
            <div
              className="inner"
              onClick={(e) => {
                e.preventDefault();
                go("rsvp", true);
              }}
            >
              <svg
                viewBox="0 0 380 260"
                dangerouslySetInnerHTML={{ __html: monogramSeals.rsvp }}
              />
              <span className="klik">KLIK UNTUK RSVP</span>
            </div>
          </div>

          <div className="ucapanblock">
            <h2 className="rv">
              UCAPAN
              <br />
              &amp; DOA
            </h2>
            {wishes.length === 0 ? (
              <p className="empty rv">
                Belum ada ucapan lagi. Jadilah yang pertama menitipkan doa
                melalui RSVP.
              </p>
            ) : (
              <ul className="ucapanlist rv">
                {wishes.map((w) => (
                  <li key={w.id}>
                    <blockquote>&ldquo;{w.message}&rdquo;</blockquote>
                    <cite>— {w.name}</cite>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Doa />

          <div className="salam">
            <div className="t rv">Salam Kasih,</div>
            <svg
              className="crest rv"
              viewBox="0 0 300 330"
              dangerouslySetInnerHTML={{ __html: monogramSeals.crest }}
            />
          </div>
          <div className="contact">
            <p className="q rv">
              Jika ada sebarang pertanyaan, boleh hubungi nombor di bawah
              melalui Whatsapp:
            </p>
            <div className="cols rv">
              {CFG.contacts.map((c) => {
                const hasPhone = Boolean(c.phone);
                const tel = hasPhone ? "tel:+" + c.phone : "#";
                const wa = hasPhone ? "https://wa.me/" + c.phone : "#";
                const onMissing = (e: React.MouseEvent) => {
                  if (hasPhone) return;
                  e.preventDefault();
                  toast("Isi nombor telefon dalam CFG.contacts");
                };
                return (
                  <div className="col" key={c.name}>
                    <div className="nm">{c.name}</div>
                    <a className="pill" href={tel} onClick={onMissing}>
                      PHONE
                    </a>
                    <a
                      className="wa"
                      href={wa}
                      target="_blank"
                      rel="noopener"
                      onClick={onMissing}
                    >
                      {WA_ICON}WhatsApp
                    </a>
                  </div>
                );
              })}
            </div>
            <button
              className="ret rv"
              onClick={(e) => {
                e.preventDefault();
                go("invitation", true);
              }}
            >
              RETURN TO THE INVITATION
            </button>
          </div>
          <div className="madeby">
            Created by,
            {CFG.createdByUrl ? (
              <b>
                <a href={CFG.createdByUrl} target="_blank" rel="noopener">
                  {CFG.createdBy}
                </a>
              </b>
            ) : (
              <b>{CFG.createdBy}</b>
            )}
          </div>
        </section>

        {/* ==================== 3. ATURCARA ==================== */}
        <section
          className={"page" + (page === "aturcara" ? " on" : "")}
          id="p-aturcara"
        >
          <div className="arch rv">
            <svg
              className="bow"
              viewBox="0 0 240 64"
              dangerouslySetInnerHTML={{ __html: BOW }}
            />
            <div className="ttl">
              <span className="a">ATURCARA</span>
              <span className="m">Majlis</span>
            </div>
            <div className="tl">
              <div className="dots">
                {CFG.aturcara.map((_, i) => (
                  <i key={i} />
                ))}
              </div>
              {CFG.aturcara.map((item, i) => (
                <div className="it" key={i}>
                  <div className="ic">
                    <svg
                      viewBox="0 0 44 52"
                      dangerouslySetInnerHTML={{ __html: ICONS[item[2]] }}
                    />
                  </div>
                  <div className="tx">
                    <div className="tm">{item[0]}</div>
                    <div className="ds">{item[1]}</div>
                  </div>
                </div>
              ))}
            </div>
            <svg
              className="bow"
              viewBox="0 0 240 64"
              style={{ marginTop: 34 }}
              dangerouslySetInnerHTML={{ __html: BOW }}
            />
          </div>
          <button
            className="pill backbtn"
            onClick={(e) => {
              e.preventDefault();
              go("main", true);
            }}
          >
            BACK TO MAIN PAGE
          </button>
        </section>

        {/* ==================== 4. RSVP ==================== */}
        <section
          className={"page" + (page === "rsvp" ? " on" : "")}
          id="p-rsvp"
        >
          <div className="gardenbg" />
          <div className="formcard rv">
            <h2>Sila sahkan kehadiran anda</h2>
            {!rsvpDone && (
              <form onSubmit={submitRsvp}>
                <label className="f" htmlFor="rNama">
                  Nama
                </label>
                <input type="text" id="rNama" name="nama" required />
                <label className="f" htmlFor="rTel">
                  No Telefon
                </label>
                <input type="tel" id="rTel" name="tel" />
                <label className="f">
                  Adakah anda akan hadir ke majlis kami?
                </label>
                <label className="opt">
                  <input
                    type="radio"
                    name="hadir"
                    value="Ya, saya akan hadir"
                    defaultChecked
                    onChange={() => setAttending(true)}
                  />
                  <span>Ya, saya akan hadir</span>
                </label>
                <label className="opt">
                  <input
                    type="radio"
                    name="hadir"
                    value="Maaf, saya tidak dapat hadir"
                    onChange={() => setAttending(false)}
                  />
                  <span>Maaf, saya tidak dapat hadir</span>
                </label>
                {attending && (
                  <>
                    <label className="f" id="rPaxLbl">
                      Bilangan tetamu
                    </label>
                    <div
                      className="stepper"
                      role="group"
                      aria-labelledby="rPaxLbl"
                    >
                      <button
                        type="button"
                        aria-label="Kurangkan bilangan tetamu"
                        onClick={() => setGuestCount((n) => Math.max(1, n - 1))}
                        disabled={guestCount <= 1}
                      >
                        −
                      </button>
                      <output aria-live="polite">{guestCount}</output>
                      <button
                        type="button"
                        aria-label="Tambah bilangan tetamu"
                        onClick={() =>
                          setGuestCount((n) => Math.min(20, n + 1))
                        }
                        disabled={guestCount >= 20}
                      >
                        +
                      </button>
                    </div>
                  </>
                )}
                <label className="f" htmlFor="rMsg">
                  Ucapan kepada pengantin
                </label>
                <textarea
                  id="rMsg"
                  name="msg"
                  rows={3}
                  placeholder="Semoga bahagia hingga ke syurga…"
                />
                <p className="note">
                  Ucapan anda akan dipaparkan bersama nama anda di laman ini.
                </p>
                {rsvpError && (
                  <p style={{ color: "#f3b3b3", marginTop: 8 }}>{rsvpError}</p>
                )}
                <button
                  className="sendbtn"
                  type="submit"
                  disabled={rsvpSubmitting}
                >
                  {rsvpSubmitting ? "Menghantar…" : "Hantar"}
                </button>
              </form>
            )}
            <div className={"done" + (rsvpDone ? " show" : "")}>
              <div className="t">Terima Kasih</div>
              <p>Kehadiran anda telah direkodkan.</p>
              {waShareHref && (
                <a
                  className="pill sm"
                  style={{ marginTop: 16 }}
                  target="_blank"
                  rel="noopener"
                  href={waShareHref}
                >
                  Hantar melalui WhatsApp
                </a>
              )}
            </div>
          </div>
          <button
            className="pill backbtn"
            style={{ position: "relative", zIndex: 2 }}
            onClick={(e) => {
              e.preventDefault();
              go("main", true);
            }}
          >
            BACK TO MAIN PAGE
          </button>
        </section>
      </div>
      <div className={"toast" + (toastMsg ? " on" : "")}>{toastMsg}</div>
    </div>
  );
}
