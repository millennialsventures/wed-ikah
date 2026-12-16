/**
 * Hand-drawn SVG generators ported 1:1 from the source invitation template.
 * Pure string builders — no DOM access — so they're safe to call during
 * render or inside a client-only `useEffect`.
 */

export function wavySide(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  amp: number,
  waves: number
): string {
  const dx = x2 - x1,
    dy = y2 - y1,
    len = Math.hypot(dx, dy) || 1,
    nx = -dy / len,
    ny = dx / len;
  const steps = Math.max(8, waves * 10);
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      o = amp * Math.sin(t * Math.PI * 2 * waves);
    d +=
      (x1 + dx * t + nx * o).toFixed(1) +
      " " +
      (y1 + dy * t + ny * o).toFixed(1) +
      (i < steps ? " L" : "");
  }
  return d;
}

export function wavyRect(
  x: number,
  y: number,
  w: number,
  h: number,
  amp: number,
  waves: number
): string {
  const wv = Math.max(2, Math.round((waves * h) / w));
  return (
    "M" +
    wavySide(x, y, x + w, y, amp, waves) +
    " L" +
    wavySide(x + w, y, x + w, y + h, amp, wv) +
    " L" +
    wavySide(x + w, y + h, x, y + h, amp, waves) +
    " L" +
    wavySide(x, y + h, x, y, amp, wv) +
    " Z"
  );
}

export function scallop(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n: number,
  amp: number
): string {
  let d = "";
  const steps = n * 14;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2,
      r = 1 + amp * Math.sin(t * n);
    d +=
      (i ? " L" : "M") +
      (cx + rx * r * Math.cos(t)).toFixed(1) +
      " " +
      (cy + ry * r * Math.sin(t)).toFixed(1);
  }
  return d + " Z";
}

export function ROSE(x: number | string, y: number | string, s: number | string, r: number | string): string {
  let sp = "M0 0";
  for (let i = 1; i <= 46; i++) {
    const a = (i / 46) * Math.PI * 4.6,
      rr = (i / 46) * 8.5;
    sp += " L" + (rr * Math.cos(a)).toFixed(1) + " " + (rr * Math.sin(a)).toFixed(1);
  }
  let pet = "";
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    pet +=
      " M" +
      (8.5 * Math.cos(a)).toFixed(1) +
      " " +
      (8.5 * Math.sin(a)).toFixed(1) +
      " Q" +
      (14.5 * Math.cos(a + 0.52)).toFixed(1) +
      " " +
      (14.5 * Math.sin(a + 0.52)).toFixed(1) +
      " " +
      (8.5 * Math.cos(a + 1.05)).toFixed(1) +
      " " +
      (8.5 * Math.sin(a + 1.05)).toFixed(1);
  }
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") rotate(" +
    r +
    ") scale(" +
    s +
    ')"><path d="' +
    sp +
    '"/><path d="' +
    pet +
    '"/></g>'
  );
}

export function LEAF(x: number | string, y: number | string, s: number | string, r: number | string): string {
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") rotate(" +
    r +
    ") scale(" +
    s +
    ')">' +
    '<path d="M0 0 C7 -9 20 -9 27 0 C20 9 7 9 0 0 Z"/><path d="M1 0 H26"/>' +
    '<path d="M7 -4 l3 4 M14 -5 l3 5 M21 -4 l3 4 M7 4 l3-4 M14 5 l3-5 M21 4 l3-4"/></g>'
  );
}

export function BLOOM(x: number | string, y: number | string, s: number | string, r: number | string): string {
  let p = "";
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - 1.57;
    p +=
      " M0 0 C" +
      (9 * Math.cos(a - 0.38)).toFixed(1) +
      " " +
      (9 * Math.sin(a - 0.38)).toFixed(1) +
      " " +
      (9 * Math.cos(a + 0.38)).toFixed(1) +
      " " +
      (9 * Math.sin(a + 0.38)).toFixed(1) +
      " 0 0";
  }
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") rotate(" +
    r +
    ") scale(" +
    s +
    ')"><path d="' +
    p +
    '"/><circle cx="0" cy="0" r="2.2"/></g>'
  );
}

export function floralField(w: number, h: number, seed: number, cell = 36): string {
  let g = "",
    rnd = seed;
  const rand = () => {
    rnd = (rnd * 9301 + 49297) % 233280;
    return rnd / 233280;
  };
  for (let gy = -1; gy * cell < h + cell; gy++) {
    for (let gx = -1; gx * cell < w + cell; gx++) {
      const x = (gx * cell + cell * (0.2 + rand() * 0.6)).toFixed(1),
        y = (gy * cell + cell * (0.2 + rand() * 0.6)).toFixed(1);
      const r = (rand() * 360).toFixed(0),
        k = rand();
      if (k > 0.58) g += ROSE(x, y, (1.05 + rand() * 0.5).toFixed(2), r);
      else if (k > 0.26) g += LEAF(x, y, (0.85 + rand() * 0.45).toFixed(2), r);
      else g += BLOOM(x, y, (1 + rand() * 0.5).toFixed(2), r);
    }
  }
  return g;
}

export function embossed(inner: string): string {
  return (
    '<g stroke="rgba(255,255,255,.5)" fill="none" stroke-width="1.6" stroke-linecap="round" transform="translate(-.9,-1.2)">' +
    inner +
    "</g>" +
    '<g stroke="rgba(14,20,36,.46)" fill="none" stroke-width="1.6" stroke-linecap="round" transform="translate(.9,1.2)">' +
    inner +
    "</g>"
  );
}

// Aspect ratio (width/height) of the si-logo-*.png monogram assets in public/monogram.
const SI_LOGO_AR = 486 / 702;

export function sealSVG(cx: number, cy: number, r: number): string {
  const h = r * 1.3;
  const w = h * SI_LOGO_AR;
  return (
    '<g><circle cx="' +
    cx +
    '" cy="' +
    cy +
    '" r="' +
    r +
    '" fill="#f4f3ef" stroke="#c9ccd3" stroke-width="1"/>' +
    '<circle cx="' +
    cx +
    '" cy="' +
    cy +
    '" r="' +
    (r - 3.2) +
    '" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".8"/>' +
    '<image href="/monogram/si-logo-navy.png" x="' +
    (cx - w / 2) +
    '" y="' +
    (cy - h / 2) +
    '" width="' +
    w +
    '" height="' +
    h +
    '"/></g>'
  );
}

export function closedEnvelopeMarkup(label: string, word: string): string {
  const x = 16,
    y = 20,
    ew = 348,
    eh = 220;
  return (
    '<defs><clipPath id="cl' +
    label +
    '"><rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    ew +
    '" height="' +
    eh +
    '" rx="4"/></clipPath>' +
    '<linearGradient id="g' +
    label +
    '" x1="0" y1="0" x2=".3" y2="1">' +
    '<stop offset="0" stop-color="#3a4b72"/><stop offset=".45" stop-color="#2c3a5a"/><stop offset="1" stop-color="#1c2741"/>' +
    "</linearGradient></defs>" +
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    ew +
    '" height="' +
    eh +
    '" rx="4" fill="url(#g' +
    label +
    ')"/>' +
    '<g clip-path="url(#cl' +
    label +
    ')">' +
    embossed(floralField(ew + 60, eh + 60, label.length * 13 + 5)) +
    "</g>" +
    '<path d="M' +
    x +
    " " +
    y +
    " L190 " +
    (y + 120) +
    " L" +
    (x + ew) +
    " " +
    y +
    " L" +
    (x + ew) +
    " " +
    (y + 5) +
    " L190 " +
    (y + 127) +
    " L" +
    x +
    " " +
    (y + 5) +
    ' Z" fill="#0e1424" opacity=".85"/>' +
    (word
      ? '<text x="190" y="118" text-anchor="middle" font-family="var(--font-playfair), serif" font-style="italic" font-size="58" fill="#fff">' +
        word +
        "</text>"
      : "") +
    sealSVG(190, 152, 22)
  );
}

export function openEnvelopeMarkup(): string {
  let blooms = "",
    greens = "",
    rnd = 17;
  const rand = () => {
    rnd = (rnd * 9301 + 49297) % 233280;
    return rnd / 233280;
  };
  for (let i = 0; i < 16; i++) {
    const x = (58 + rand() * 252).toFixed(0),
      y = (70 + rand() * 66).toFixed(0);
    greens +=
      '<g stroke="#8e97aa" fill="none" stroke-width="1.2">' +
      LEAF(x, y, (0.8 + rand() * 0.5).toFixed(2), (rand() * 360).toFixed(0)) +
      "</g>";
  }
  for (let i = 0; i < 60; i++) {
    const x = (62 + rand() * 234).toFixed(0),
      y = (74 + rand() * 72).toFixed(0),
      r = (5 + rand() * 10).toFixed(1);
    const c = ["#f4f4f2", "#e3e6ec", "#eceef2", "#d3d8e1"][Math.floor(rand() * 4)];
    blooms += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" stroke="#aab1bf" stroke-width=".6"/>';
  }
  return (
    '<defs><linearGradient id="go" x1="0" y1="0" x2=".3" y2="1">' +
    '<stop offset="0" stop-color="#3a4b72"/><stop offset="1" stop-color="#1c2741"/></linearGradient>' +
    '<clipPath id="clo"><rect x="36" y="104" width="308" height="158" rx="3"/></clipPath>' +
    '<clipPath id="clflap"><path d="M36 104 L190 14 L344 104 L344 122 L190 32 L36 122 Z"/></clipPath></defs>' +
    '<path d="M36 104 L190 14 L344 104 L344 122 L190 32 L36 122 Z" fill="#3a4a6e"/>' +
    '<g clip-path="url(#clflap)">' +
    embossed(floralField(360, 130, 91, 34)) +
    "</g>" +
    '<rect x="52" y="54" width="276" height="120" rx="3" fill="#e9ebf0"/>' +
    greens +
    blooms +
    '<rect x="36" y="104" width="308" height="158" rx="3" fill="url(#go)"/>' +
    '<g clip-path="url(#clo)">' +
    embossed(floralField(330, 180, 29)) +
    "</g>" +
    sealSVG(190, 176, 21)
  );
}

export function vinylMarkup(): string {
  return (
    '<g class="disc"><circle cx="60" cy="60" r="58" fill="#0e1424"/>' +
    [52, 46, 40, 34, 28]
      .map((r) => '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="rgba(255,255,255,.1)" stroke-width=".8"/>')
      .join("") +
    '<circle cx="60" cy="60" r="20" fill="#f4f3ef"/><circle class="spindle" cx="60" cy="60" r="3" fill="#0e1424"/>' +
    '<defs><path id="vArc" d="M60 60 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" fill="none"/></defs>' +
    '<text font-family="var(--font-baskerville), serif" font-size="11" letter-spacing="2.6" fill="#eef0f4">' +
    '<textPath href="#vArc" startOffset="27%">TAP TO PLAY</textPath></text></g>' +
    // Both icons are drawn; CSS shows play or pause from the .vinyl.spin state.
    '<path class="ico-play" d="M56 54 L70 60 L56 66 Z" fill="#1e2a44"/>' +
    '<g class="ico-pause" fill="#1e2a44"><rect x="54" y="53.5" width="4" height="13" rx="1"/><rect x="62" y="53.5" width="4" height="13" rx="1"/></g>'
  );
}

export const BOW =
  '<path d="M120 30 C104 10 76 8 68 22 c-6 11 10 20 30 16 M120 30 C136 10 164 8 172 22 c6 11-10 20-30 16"/>' +
  '<path d="M120 30 c-6-5-6-11 0-15 6 4 6 10 0 15z"/>' +
  '<path d="M118 34 C104 44 86 50 62 54 M122 34 C136 44 154 50 178 54"/>' +
  '<path d="M30 56 C60 44 90 40 118 36 M210 56 C180 44 150 40 122 36"/>';

export function estateMarkup(): string {
  return (
    '<path d="M118 196 h184"/><rect x="140" y="104" width="140" height="92"/>' +
    '<path d="M140 104 l70-26 70 26"/><path d="M186 92 h68 l-10-14 h-48z"/>' +
    '<path d="M196 104 v-8 M224 104 v-8 M252 104 v-8"/>' +
    [0, 1, 2, 3].map((i) => '<rect x="' + (152 + i * 32) + '" y="118" width="18" height="22"/>').join("") +
    [0, 1, 2, 3]
      .map((i) => '<path d="M' + (152 + i * 32) + ' 174 v-18 a9 9 0 0 1 18 0 v18 z"/>')
      .join("") +
    '<rect x="196" y="156" width="28" height="40"/><path d="M196 156 a14 14 0 0 1 28 0"/>' +
    '<path d="M118 196 h-18 v-14 h18 M302 196 h18 v-14 h-18"/>' +
    '<ellipse cx="210" cy="214" rx="78" ry="13"/>' +
    '<path d="M203 214 v-12 h14 v12 M198 202 h24 M210 202 v-10 M203 192 h14"/>' +
    '<path d="M92 196 c-10-30-6-78 8-96 14 18 18 66 8 96z M100 196 v-84"/>' +
    '<path d="M328 196 c-10-30-6-78 8-96 14 18 18 66 8 96z M336 196 v-84"/>' +
    '<path d="M44 196 c2-16 12-24 22-22 4-10 18-10 22 0 10-4 18 6 18 22z"/>' +
    '<path d="M376 196 c-2-16-12-24-22-22-4-10-18-10-22 0-10-4-18 6-18 22z"/>' +
    '<path d="M30 196 h360"/>'
  );
}

export function crestMarkup(): string {
  const w = 82 * 0.9;
  const h = w / SI_LOGO_AR;
  return (
    '<ellipse cx="150" cy="192" rx="82" ry="104"/><ellipse cx="150" cy="192" rx="90" ry="112"/>' +
    '<g transform="translate(30,14)">' +
    BOW +
    "</g>" +
    '<path d="M64 120 C30 134 22 170 44 188 c18 14 36-2 28-18"/>' +
    '<path d="M236 120 C270 134 278 170 256 188 c-18 14-36-2-28-18"/>' +
    '<path d="M52 198 C36 216 38 248 56 260 c14 9 26-4 20-16"/>' +
    '<path d="M248 198 C264 216 262 248 244 260 c-14 9-26-4-20-16"/>' +
    '<image href="/monogram/si-logo-white.png" x="' +
    (150 - w / 2) +
    '" y="' +
    (196 - h / 2) +
    '" width="' +
    w +
    '" height="' +
    h +
    '"/>'
  );
}

export type IconKey = "invite" | "arch" | "rings" | "camera" | "music" | "cake" | "dine" | "car";

export const ICONS: Record<IconKey, string> = {
  invite:
    '<path d="M10 30 h24 v16 h-24z"/><path d="M10 30 l12 9 12-9"/><path d="M15 26 h14 v4 h-14z"/><path d="M32 48 c6 2 10 0 12-4"/>',
  arch:
    '<path d="M10 46 v-20 a12 12 0 0 1 24 0 v20"/><path d="M10 26 c4-8 20-8 24 0"/><path d="M7 46 h7 M30 46 h7"/><circle cx="14" cy="20" r="3"/><circle cx="30" cy="20" r="3"/>',
  rings: '<ellipse cx="17" cy="34" rx="10" ry="8"/><ellipse cx="28" cy="31" rx="10" ry="8"/><path d="M24 19 l3 4 h-6z"/>',
  camera: '<rect x="7" y="24" width="30" height="20" rx="3"/><circle cx="22" cy="34" r="7"/><path d="M16 24 l3-5h6l3 5"/>',
  music: '<path d="M18 40 V20 l14-3v20"/><ellipse cx="14" cy="41" rx="4.5" ry="3.5"/><ellipse cx="28" cy="38" rx="4.5" ry="3.5"/>',
  cake:
    '<path d="M9 44 h26 v-12 h-26z"/><path d="M11 32 c4-6 8-6 12 0 4-6 8-6 12 0"/><path d="M15 20 v-6 M22 20 v-8 M29 20 v-6"/><path d="M9 32 v-6 h26 v6"/>',
  dine:
    '<circle cx="22" cy="34" r="11"/><circle cx="22" cy="34" r="6"/><path d="M8 20 v10 M11 20 v10 M14 20 v10 M11 30 v16"/><path d="M34 20 c3 3 3 8 0 11 v15"/>',
  car: '<path d="M8 38 h28 v-6 l-5-8h-16l-5 8z"/><circle cx="15" cy="40" r="3.5"/><circle cx="29" cy="40" r="3.5"/><path d="M14 24 l3-6 M26 18 l4 6"/><path d="M20 16 h4"/>',
};

export const PETAL_SVG =
  '<svg viewBox="0 0 20 20"><path d="M10 1c6 4 9 9 7 13s-9 5-13 1-3-10 6-14z" fill="#eef0f4" opacity=".9"/></svg>';

// Falling-particle variants alongside PETAL_SVG — same single-fill simplicity,
// just different silhouettes, for visual variety in the site-wide petal field.
export const LEAF_PARTICLE_SVG =
  '<svg viewBox="0 0 20 20"><path d="M10 1 C17 5 18 13 10 19 C2 13 3 5 10 1 Z" fill="#eef0f4" opacity=".9"/></svg>';

export const BLOOM_PARTICLE_SVG =
  '<svg viewBox="0 0 20 20"><g fill="#eef0f4" opacity=".9">' +
  '<circle cx="10" cy="5" r="3.2"/><circle cx="14.5" cy="8" r="3.2"/>' +
  '<circle cx="13" cy="13.5" r="3.2"/><circle cx="7" cy="13.5" r="3.2"/>' +
  '<circle cx="5.5" cy="8" r="3.2"/><circle cx="10" cy="9" r="2.6"/>' +
  "</g></svg>";

export const HEART_MASK_URL =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21s-9-6-9-12a5 5 0 019-3 5 5 0 019 3c0 6-9 12-9 12z'/%3E%3C/svg%3E\")";
