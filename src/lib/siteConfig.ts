import {
  AlertTriangle,
  BarChart3,
  CalendarCheck,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  Globe,
  Headset,
  Landmark,
  Layers,
  MonitorSmartphone,
  PenLine,
  Receipt,
  Timer,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

/**
 * Single source of truth for the brand, all marketing copy, contact details
 * and the pilot modal fields. Rename the product or edit copy here and the whole site follows.
 */
export const site = {
  name: "EduCore",
  tagline: "The Operating System for Modern Schools",
  description:
    "EduCore is a school SaaS platform and a custom school software studio in one: attendance, parent alerts, fee billing, report cards and principal analytics, plus bespoke school websites, admissions portals and dedicated IT support.",
  contact: {
    email: "hello@educore.example.com",
    /** Placeholder — replace with the real WhatsApp number (digits only, including the country code). */
    whatsappNumber: "00000000000",
    whatsappMessage: "Hello EduCore, I would like to book a pilot for my school.",
  },
  cta: {
    nav: "Book a Pilot",
    hero: "Book a 1-Semester Pilot",
    closing: "Book a Pilot",
  },
};

export const navLinks = [
  { label: "Platform", href: "#platform" },
  { label: "Custom Work", href: "#custom-work" },
  { label: "Pricing", href: "#pricing" },
] as const;

/** Builds a WhatsApp deep link; safe to call from Server or Client Components. */
export function whatsappUrl(
  number: string = site.contact.whatsappNumber,
  text: string = site.contact.whatsappMessage,
): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/* -------------------------------------------------------------------------- */
/*  Scroll story beats                                                        */
/* -------------------------------------------------------------------------- */

export type StoryBeatItem = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export type StoryBeat = {
  id: string;
  /** Scroll-progress window (0–1) across the 650vh journey in which this beat is on screen. */
  start: number;
  end: number;
  align: "left" | "right" | "center" | "split";
  /** plain = bare text (glass on compact viewports), glass = frosted card, overlay = dark wash behind centered text. */
  tone: "plain" | "glass" | "overlay";
  /** Renders the headline at display size. */
  display?: boolean;
  /** When set, an invisible anchor with this id is placed at the beat's scroll position for the navbar. */
  anchorId?: string;
  eyebrow: string;
  title: string;
  body: string;
  items?: StoryBeatItem[];
  cta?: string;
};

export const storyBeats: StoryBeat[] = [
  {
    id: "hero",
    start: 0,
    end: 0.18,
    align: "left",
    tone: "plain",
    display: true,
    eyebrow: "School SaaS + Custom School Software",
    title: "The Operating System for Modern Schools",
    body: "One platform for attendance, fees, report cards and parent communication — plus an in-house team that builds the custom tools your school actually needs.",
    cta: site.cta.hero,
  },
  {
    id: "problem",
    start: 0.2,
    end: 0.38,
    align: "right",
    tone: "glass",
    eyebrow: "The problem",
    title: "Schools still run on glue and goodwill",
    body: "Paper registers and scattered spreadsheets quietly cost you attendance accuracy, fee revenue and weeks of admin time every single term.",
    items: [
      { icon: ClipboardList, title: "Paper attendance", description: "Registers that get lost, back-filled or re-keyed into another system." },
      { icon: FileSpreadsheet, title: "Messy spreadsheets", description: "Fees, grades and staff data scattered across files nobody trusts." },
      { icon: AlertTriangle, title: "Fee leakage", description: "Defaults slip through because nobody reconciles in time." },
      { icon: Timer, title: "Late report cards", description: "Results compiled by hand and delivered weeks after term ends." },
    ],
  },
  {
    id: "platform",
    start: 0.4,
    end: 0.58,
    align: "split",
    tone: "glass",
    anchorId: "platform",
    eyebrow: "Core SaaS",
    title: "Everything a school office runs on",
    body: "Four modules that replace the daily paperwork — live for teachers, bursars and principals from day one.",
    items: [
      { icon: CalendarCheck, title: "Attendance + Parent Alerts", description: "The daily register takes seconds and parents are alerted automatically." },
      { icon: Receipt, title: "Automated Fee Billing & Receipts", description: "Schedules, reminders and receipts without a single spreadsheet." },
      { icon: FileText, title: "Instant Custom Report Cards", description: "Your template, your grading scale, generated in one click." },
      { icon: BarChart3, title: "Principal Analytics", description: "Enrolment, attendance and fee collection on one live dashboard." },
    ],
  },
  {
    id: "custom-work",
    start: 0.6,
    end: 0.78,
    align: "left",
    tone: "plain",
    anchorId: "custom-work",
    eyebrow: "Custom Software Layer",
    title: "Built around your school, not a template",
    body: "Every school works differently. Our team designs and ships the software that fits how yours actually operates — then keeps it running.",
    items: [
      { icon: Globe, title: "Bespoke school websites", description: "Designed around your crest, colours and admissions flow." },
      { icon: UserPlus, title: "Online admissions portals", description: "Parents apply, upload and pay online — you just approve." },
      { icon: PenLine, title: "Custom grading templates", description: "Exact score keys, remark banks and board formats." },
      { icon: Headset, title: "Dedicated IT support", description: "A named engineer who knows your school by heart." },
    ],
  },
  {
    id: "closing",
    start: 0.8,
    end: 1,
    align: "center",
    tone: "overlay",
    display: true,
    eyebrow: "Ready when you are",
    title: "Launch Your School Pilot in 14 Days",
    body: "We set up your data, train your staff and go live in two weeks — one flat pilot fee, no long-term contract.",
    cta: site.cta.closing,
  },
];

/* -------------------------------------------------------------------------- */
/*  Pricing / engagement cards                                                */
/* -------------------------------------------------------------------------- */

export type EngagementPlan = {
  icon: LucideIcon;
  label: string;
  title: string;
  description: string;
  features: string[];
  highlight: boolean;
  cta: string;
};

export const engagementCopy = {
  eyebrow: "Engagements",
  title: "Three ways to work with us",
  description:
    "Start with a website, run your school on the platform, or hand the whole stack to our team. Every engagement begins with a pilot.",
};

export const engagementPlans: EngagementPlan[] = [
  {
    icon: MonitorSmartphone,
    label: "Website",
    title: "School Website & Setup",
    description: "A fast, modern school website with online admissions enquiries — live in days, not months.",
    features: [
      "Bespoke design in your school colours and crest",
      "Admissions enquiry forms and WhatsApp click-to-chat",
      "Staff, news and events pages you update yourself",
      "Hosting, domain and SSL fully handled for you",
    ],
    highlight: false,
    cta: "Start with a Website",
  },
  {
    icon: Landmark,
    label: "Most popular",
    title: "Core School SaaS",
    description: "The complete operations platform for attendance, fees, report cards and parent communication.",
    features: [
      "Attendance with automatic parent alerts",
      "Automated fee billing, reminders and receipts",
      "Instant custom report cards",
      "Principal analytics dashboard",
      "Unlimited student, teacher and parent accounts",
    ],
    highlight: true,
    cta: "Book a Pilot",
  },
  {
    icon: Layers,
    label: "Full partnership",
    title: "All-in-One Custom Retainer",
    description: "Core SaaS plus a dedicated product team that builds and maintains whatever your school needs.",
    features: [
      "Everything in Core School SaaS",
      "Bespoke portals, grading templates and integrations",
      "A priority roadmap shaped by your school",
      "Dedicated IT support and staff training",
    ],
    highlight: false,
    cta: "Design a Retainer",
  },
];

/* -------------------------------------------------------------------------- */
/*  Pilot modal                                                               */
/* -------------------------------------------------------------------------- */

export const pilotCopy = {
  eyebrow: "Book a pilot",
  title: "Start your 14-day school pilot",
  description: "Tell us about your school and we will call you back within one business day.",
  submitLabel: "Book a Pilot",
  footnote: "No commitment. We only use your details to schedule the pilot.",
  closeLabel: "Close dialog",
};

export const pilotFields = {
  school: {
    label: "School Name",
    placeholder: "e.g. Hillcrest Secondary School",
    autoComplete: "organization",
  },
  admin: {
    label: "Principal / Admin Name",
    placeholder: "Full name",
    autoComplete: "name",
  },
  phone: {
    label: "Phone / WhatsApp",
    placeholder: "+1 555 000 0000",
    autoComplete: "tel",
  },
  students: {
    label: "Student Count",
    placeholder: "Select a range",
    options: ["Under 100", "100 – 300", "300 – 600", "600 – 1,000", "Over 1,000"],
  },
} as const;

export const pilotSuccess = {
  title: "Pilot request received",
  doneLabel: "Done",
  message: (admin: string, school: string) =>
    `${admin ? `Thanks, ${admin}. ` : "Thanks. "}We will contact ${
      school || "your school"
    } within one business day to schedule your 14-day pilot.`,
};
