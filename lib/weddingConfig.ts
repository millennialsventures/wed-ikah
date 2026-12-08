export type AturcaraIcon =
  "invite" | "arch" | "rings" | "camera" | "music" | "cake" | "dine" | "car";

export type AturcaraItem = [time: string, desc: string, icon: AturcaraIcon];

export type Contact = { name: string; phone: string };

export type WeddingConfig = {
  bride: string;
  groom: string;
  brideFull: string;
  groomFull: string;
  monogram: string;

  parentsBride: [string, string];
  parentsGroom: [string, string];

  date: Date;
  dateD: string;
  dateM: string;
  dateY: string;
  eventTitle: string;

  venueLines: string[];
  venueNotes: string[];
  mapsUrl: string;
  wazeUrl: string;

  createdBy: string;
  createdByUrl: string;

  audioSrc: string;
  whatsappRSVP: string;

  /** Gift box in the Doa section. Each tab only shows when its field is set. */
  gift: { bank: string; accountNo: string; accountName: string; qrSrc: string };

  contacts: Contact[];

  aturcara: AturcaraItem[];
};

export const CFG: WeddingConfig = {
  bride: "Syafikah",
  groom: "Izzat",
  brideFull: "NURUL SYAFIKAH BINTI KAMARUZAINI",
  groomFull: "MOHAMMAD IZZAT BIN MOHAMMAD ZAHIR",
  monogram: "SI",

  // TODO: nama ibu pengantin lelaki belum diisi
  parentsBride: [
    "KAMARUZAINI BIN ABD RAHMAN",
    "TUAN NOOR AKMAL BINTI TUAN MANSOR",
  ],
  parentsGroom: ["MOHAMMAD ZAHIR BIN ISMAIL", "MAIZAN BINTI YUSOFF"],

  date: new Date("2027-01-23T11:00:00+08:00"),
  dateD: "23",
  dateM: "Jan",
  dateY: "2027",
  eventTitle: "Walimatulurus Syafikah & Izzat",

  venueLines: ["MAGICA · TIFFANY HALL", "STAR AVENUE"],
  venueNotes: [
    "Ambil lift ke tingkat 3",
    "Parking dicaj melalui TnG",
    "Surau di level 4",
  ],
  mapsUrl: "https://maps.google.com/?q=Star+Avenue+Tiffany+Hall",
  wazeUrl: "https://waze.com/ul?q=Star%20Avenue",

  createdBy: "MILLENNIALS VENTURES",
  createdByUrl: "https://millennialsventures.com/",

  // Keabadian Cinta – Anuar Zain (saxophone cover by Wan Zariff)
  audioSrc: "/music/keabadian-cinta.mp3",
  // TODO: letak nombor WhatsApp RSVP apabila ada
  whatsappRSVP: "",

  // TODO: isi butiran hadiah. Kotak hadiah kekal tersembunyi selagi kosong.
  // qrSrc: letak imej DuitNow QR di public/gift/ (cth "/gift/duitnow-qr.png").
  gift: { bank: "", accountNo: "", accountName: "", qrSrc: "" },

  // TODO: nombor telefon ALONG & ANGAH belum diisi
  contacts: [
    { name: "ALONG", phone: "60193739557" },
    { name: "ANGAH", phone: "60196501508" },
    { name: "MAK", phone: "60126964492" },
    { name: "AYAH", phone: "60163609126" },
  ],

  aturcara: [
    ["11:00 AM - 12:00 PM", "Ketibaan tetamu", "invite"],
    ["12:45 PM", "Ketibaan pengantin", "arch"],
    ["01:00 PM - 02:00 PM", "Sesi makan beradab", "dine"],
    ["02:00 PM - 02:30 PM", "Sesi potong kek", "cake"],
    ["02:30 PM - 04:00 PM", "Sesi bergambar", "camera"],
  ],
};
