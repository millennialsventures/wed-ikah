export type AturcaraIcon =
  "invite" | "arch" | "rings" | "camera" | "music" | "cake" | "dine" | "car";

export type AturcaraItem = [time: string, desc: string, icon: AturcaraIcon];

export type Contact = { name: string; phone: string };

export type WeddingConfig = {
  bride: string;
  groom: string;
  brideFull: string;
  groomFull: string;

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
  brideFull: "Nurul Syafikah Binti Kamaruzaini",
  groomFull: "Mohammad Izzat Bin Mohammad Zahir",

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

  venueLines: ["TIFFANY SUITE · MAGICA SUBANG HALL", "STAR AVENUE LIFESTYLE MALL"],
  venueNotes: [
    "No. 3, Jalan Zuhal U5/179, 40150 Shah Alam, Selangor",
    "Ambil lift ke tingkat 3",
    "Parking dicaj melalui TnG",
    "Surau di level 4",
  ],
  mapsUrl:
    "https://maps.google.com/?q=Star+Avenue+Lifestyle+Mall,+No.+3+Jalan+Zuhal+U5/179,+40150+Shah+Alam,+Selangor",
  wazeUrl:
    "https://waze.com/ul?q=Star%20Avenue%20Lifestyle%20Mall%2C%20Jalan%20Zuhal%20U5%2F179%2C%20Shah%20Alam",

  createdBy: "MILLENNIALS VENTURES",
  createdByUrl: "https://millennialsventures.com/",

  // Keabadian Cinta – Anuar Zain (saxophone cover by Wan Zariff)
  audioSrc: "/music/keabadian-cinta.mp3",
  // TODO: letak nombor WhatsApp RSVP apabila ada
  whatsappRSVP: "",

  // Tab "Pindahan Bank" muncul apabila bank & accountNo diisi.
  gift: {
    bank: "",
    accountNo: "",
    accountName: "Nurul Syafikah Binti Kamaruzaini",
    qrSrc: "/gift/duitnow-qr.png",
  },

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
