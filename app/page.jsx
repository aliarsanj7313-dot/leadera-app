"use client";
import React, { useState, useMemo, useEffect } from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis as RAngleAxis
} from "recharts";
import {
  ChevronRight, ChevronLeft, School, User, Phone, MapPin, Users,
  CheckCircle2, TrendingUp, TrendingDown, Sparkles, ShieldCheck,
  BookOpen, GraduationCap, Target, FileText, Printer, ArrowLeft,
  Award, AlertTriangle, Compass, ClipboardList
} from "lucide-react";

/* =========================================================
   LEADERA — AI Readiness Audit
   Single-file MVP (Persian / RTL / Navy-Gold luxury SaaS)
   ========================================================= */

const COLORS = {
  navy: "#0A1124",
  navyLight: "#141C36",
  navySoft: "#1C2748",
  gold: "#D4AF37",
  goldSoft: "#E8CE7B",
  white: "#FFFFFF",
  lightGray: "#F5F7FA",
  mist: "#8B93AE",
};

/* ---------------------------------------------------------
   DATA MODEL — lib/questions.ts equivalent
   --------------------------------------------------------- */

const DOMAINS = [
  {
    id: "student",
    title: "Student AI Capability",
    fa: "توانمندی هوش مصنوعی دانش‌آموزان",
    icon: GraduationCap,
  },
  {
    id: "teacher",
    title: "Teacher AI Capability",
    fa: "توانمندی هوش مصنوعی معلمان",
    icon: Users,
  },
  {
    id: "curriculum",
    title: "AI Curriculum",
    fa: "برنامه آموزشی هوش مصنوعی",
    icon: BookOpen,
  },
  {
    id: "governance",
    title: "Governance & Safety",
    fa: "حاکمیت و ایمنی",
    icon: ShieldCheck,
  },
  {
    id: "evidence",
    title: "Evidence & Output",
    fa: "شواهد و خروجی",
    icon: FileText,
  },
];

// Every scored question uses a 0–3 range (per spec: 4 questions x 3 pts = 12 per domain)
const SCALE_LABELS_GENERIC = [
  "در سطح بسیار پایین",
  "در سطح مقدماتی",
  "در سطح متوسط",
  "در سطح پیشرفته",
];

const QUESTIONS = [
  // DOMAIN 1 — Student
  {
    id: "q1", domain: "student",
    title: "دانش‌آموزان مدرسه در حال حاضر از ابزارهای AI استفاده می‌کنند؟",
    options: [
      { value: 0, label: "تقریباً خیر" },
      { value: 1, label: "استفاده پراکنده و بدون چارچوب" },
      { value: 2, label: "استفاده نسبتاً رایج" },
      { value: 3, label: "استفاده منظم و هدفمند در فعالیت‌های آموزشی" },
    ],
  },
  {
    id: "q2", domain: "student",
    title: "آیا دانش‌آموزان مدرسه می‌توانند خروجی AI را ارزیابی و اصلاح کنند؟",
    options: scaleOptions(),
  },
  {
    id: "q3", domain: "student",
    title: "آیا دانش‌آموزان مهارت Prompt Engineering دارند؟",
    options: scaleOptions(),
  },
  {
    id: "q4", domain: "student",
    title: "آیا دانش‌آموزان با AI پروژه واقعی ساخته‌اند؟",
    options: scaleOptions(),
  },

  // DOMAIN 2 — Teacher
  {
    id: "q5", domain: "teacher",
    title: "سطح آشنایی معلمان با کاربردهای آموزشی AI چقدر است؟",
    options: scaleOptions(),
  },
  {
    id: "q6", domain: "teacher",
    title: "چند درصد معلمان مدرسه حداقل یک بار از AI برای طراحی یا اجرای فعالیت آموزشی استفاده کرده‌اند؟",
    options: [
      { value: 0, label: "تقریباً هیچ‌کس" },
      { value: 1, label: "کمتر از ۲۰٪" },
      { value: 2, label: "بین ۲۰ تا ۵۰٪" },
      { value: 3, label: "بیشتر از ۵۰٪" },
    ],
  },
  {
    id: "q7", domain: "teacher",
    title: "آیا مدرسه برای معلمان چارچوب استفاده مسئولانه از AI دارد؟",
    options: scaleOptions(),
  },
  {
    id: "q8", domain: "teacher",
    title: "آیا معلمان می‌توانند AI را به شکل معنادار وارد فرآیند یادگیری کنند؟",
    options: scaleOptions(),
  },

  // DOMAIN 3 — Curriculum
  {
    id: "q9", domain: "curriculum",
    title: "آیا AI در برنامه آموزشی مدرسه جایگاه مشخص دارد؟",
    options: scaleOptions(),
  },
  {
    id: "q10", domain: "curriculum",
    title: "آیا آموزش AI از «ابزارشناسی» فراتر رفته و به حل مسئله، ساخت پروژه و Product Thinking رسیده است؟",
    options: scaleOptions(),
  },
  {
    id: "q11", domain: "curriculum",
    title: "آیا خروجی مشخصی برای پایان سال تحصیلی تعریف شده است؟",
    options: scaleOptions(),
  },
  {
    id: "q12", domain: "curriculum",
    title: "آیا برنامه AI متناسب با سن و مقطع دانش‌آموزان طراحی شده است؟",
    options: scaleOptions(),
  },

  // DOMAIN 4 — Governance
  {
    id: "q13", domain: "governance",
    title: "آیا مدرسه سیاست مشخصی برای استفاده دانش‌آموزان از AI دارد؟",
    options: scaleOptions(),
  },
  {
    id: "q14", domain: "governance",
    title: "آیا درباره تقلب، وابستگی به AI، محرمانگی داده و استفاده مسئولانه چارچوب مشخص وجود دارد؟",
    options: scaleOptions(),
  },
  {
    id: "q15", domain: "governance",
    title: "آیا مدیر مدرسه می‌تواند توضیح دهد AI دقیقاً چه نقشی در استراتژی آموزشی مدرسه دارد؟",
    options: scaleOptions(),
  },
  {
    id: "q16", domain: "governance",
    title: "آیا مدرسه فرآیندی برای آموزش سواد AI و استفاده مسئولانه دارد؟",
    options: scaleOptions(),
  },

  // DOMAIN 5 — Evidence
  {
    id: "q17", domain: "evidence",
    title: "آیا دانش‌آموزان تاکنون پروژه واقعی با AI ساخته‌اند؟",
    options: scaleOptions(),
  },
  {
    id: "q18", domain: "evidence",
    title: "آیا مدرسه می‌تواند این خروجی‌ها را به والدین نمایش دهد؟",
    options: scaleOptions(),
  },
  {
    id: "q19", domain: "evidence",
    title: "آیا برای سنجش پیشرفت دانش‌آموزان KPI مشخص وجود دارد؟",
    options: scaleOptions(),
  },
  {
    id: "q20", domain: "evidence",
    title: "آیا مدرسه می‌تواند نتیجه برنامه AI را به‌صورت مستند گزارش کند؟",
    options: scaleOptions(),
  },
];

function scaleOptions() {
  return SCALE_LABELS_GENERIC.map((label, value) => ({ value, label }));
}

const QUALITATIVE_QUESTIONS = [
  {
    id: "ql1",
    title: "بزرگ‌ترین نگرانی شما درباره ورود AI به مدرسه چیست؟",
  },
  {
    id: "ql2",
    title:
      "اگر ۹ ماه دیگر بخواهید به والدین نشان دهید مدرسه شما در AI از سایر مدارس جلوتر است، دوست دارید چه چیزی برای نشان دادن داشته باشید؟",
  },
  {
    id: "ql3",
    title:
      "اگر هیچ اقدامی نکنید، فکر می‌کنید بزرگ‌ترین فاصله‌ای که مدرسه شما طی دو سال آینده با مدارس پیشرو پیدا می‌کند چیست؟",
  },
];

/* ---------------------------------------------------------
   lib/scoring.ts + maturity.ts + recommendations.ts equivalent
   --------------------------------------------------------- */

function computeDomainScores(answers) {
  const scores = {};
  DOMAINS.forEach((d) => (scores[d.id] = 0));
  QUESTIONS.forEach((q) => {
    const val = answers[q.id];
    if (typeof val === "number") scores[q.domain] += val;
  });
  return scores;
}

function computeTotalScore(domainScores) {
  return Object.values(domainScores).reduce((a, b) => a + b, 0);
}

function getMaturityLevel(total) {
  if (total <= 20)
    return {
      key: "unprepared",
      label: "AI Unprepared",
      fa: "آماده‌نشده",
      text: "مدرسه هنوز در مرحله آماده‌سازی اولیه قرار دارد. ساختار، سیاست و فعالیت مشخصی برای ورود به AI شکل نگرفته و نقطه شروع باید طراحی یک چارچوب پایه باشد.",
      color: "#B0413E",
    };
  if (total <= 35)
    return {
      key: "curious",
      label: "AI Curious",
      fa: "کنجکاو",
      text: "علاقه و فعالیت‌های اولیه در مدرسه وجود دارد، اما این تلاش‌ها هنوز به یک سیستم منسجم و قابل اندازه‌گیری تبدیل نشده‌اند.",
      color: "#C97B2E",
    };
  if (total <= 48)
    return {
      key: "developing",
      label: "AI Developing",
      fa: "در حال توسعه",
      text: "زیرساخت اولیه ایجاد شده است، اما برای رسیدن به سطح اجرایی پایدار، مدرسه به ساختار، برنامه مشخص و خروجی قابل ارائه نیاز دارد.",
      color: COLORS.gold,
    };
  if (total <= 55)
    return {
      key: "ready",
      label: "AI Ready",
      fa: "آماده",
      text: "مدرسه ظرفیت اجرای یک برنامه ساختاریافته و پروژه‌محور AI را دارد و می‌تواند با یک نقشه راه دقیق به سطح پیشرو نزدیک شود.",
      color: "#3F8F5F",
    };
  return {
    key: "leading",
    label: "AI Leading",
    fa: "پیشرو",
    text: "مدرسه در حال نزدیک شدن به سطح پیشرو در آموزش AI است و می‌تواند به‌عنوان الگوی منطقه یا شهر خود شناخته شود.",
    color: "#2C6E8F",
  };
}

const GAP_TEXT = {
  student:
    "دانش‌آموزان ممکن است با ابزارهای AI آشنا باشند، اما این آشنایی هنوز به مهارت حل مسئله و ساخت پروژه واقعی تبدیل نشده است.",
  teacher:
    "معلمان هنوز از پشتیبانی، چارچوب و مهارت کافی برای وارد کردن هدفمند AI به فرآیند یادگیری برخوردار نیستند.",
  curriculum:
    "AI هنوز به‌عنوان یک برنامه آموزشی ساختاریافته در Curriculum مدرسه جای نگرفته و بیشتر در سطح فعالیت‌های پراکنده قرار دارد.",
  governance:
    "سیاست و چارچوب مشخصی برای استفاده مسئولانه، ایمن و قابل توضیح از AI در سطح مدرسه هنوز شکل نگرفته است.",
  evidence:
    "مدرسه فعالیت‌هایی در حوزه AI دارد، اما خروجی قابل اندازه‌گیری و قابل ارائه به والدین هنوز به یک سیستم منسجم تبدیل نشده است.",
};

const STRENGTH_TEXT = {
  student:
    "دانش‌آموزان مدرسه پایه مناسبی در استفاده از AI دارند که می‌تواند مبنای پروژه‌های پیشرفته‌تر قرار گیرد.",
  teacher:
    "معلمان مدرسه با رویکردی آماده و مسئولانه به AI نگاه می‌کنند و این ظرفیت انسانی یک مزیت رقابتی محسوب می‌شود.",
  curriculum:
    "برنامه آموزشی مدرسه توانسته جایگاه معناداری برای AI تعریف کند که فراتر از فعالیت‌های پراکنده است.",
  governance:
    "چارچوب حاکمیتی و ایمنی مدرسه در حوزه AI از سطح قابل‌قبولی برخوردار است و ریسک‌های اجرایی را کاهش می‌دهد.",
  evidence:
    "مدرسه توانسته بخشی از فعالیت‌های AI را به خروجی و مستندات قابل ارائه تبدیل کند.",
};

function getTopGaps(domainScores) {
  return Object.entries(domainScores)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .map(([id, score]) => ({ id, score, ...DOMAINS.find((d) => d.id === id), text: GAP_TEXT[id] }));
}

function getTopStrengths(domainScores) {
  return Object.entries(domainScores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, score]) => ({ id, score, ...DOMAINS.find((d) => d.id === id), text: STRENGTH_TEXT[id] }));
}

const ROADMAP = [
  {
    range: "ماه ۱ تا ۲",
    title: "Foundation — پی‌ریزی",
    objective: "ایجاد سیاست، چارچوب و زبان مشترک درباره AI در مدرسه.",
    activities: [
      "تدوین سیاست استفاده مسئولانه از AI برای دانش‌آموزان و معلمان",
      "برگزاری کارگاه آشنایی برای معلمان و مدیریت",
      "تعیین مالک اجرایی برنامه AI در مدرسه",
    ],
    output: "سند سیاست AI و نقشه ذی‌نفعان آماده اجراست.",
  },
  {
    range: "ماه ۳ تا ۴",
    title: "Application — کاربرد",
    objective: "ورود AI به فعالیت‌های آموزشی روزمره کلاس‌ها.",
    activities: [
      "اجرای حداقل یک فعالیت AI در هر پایه تحصیلی",
      "آموزش Prompt Engineering پایه به دانش‌آموزان",
      "جمع‌آوری بازخورد معلمان از تجربه اولیه",
    ],
    output: "حداقل ۳۰٪ کلاس‌ها تجربه عملی استفاده از AI دارند.",
  },
  {
    range: "ماه ۵ تا ۶",
    title: "Project Building — ساخت پروژه",
    objective: "تبدیل یادگیری اولیه به پروژه‌های واقعی و قابل ارائه.",
    activities: [
      "تعریف پروژه‌های گروهی AI برای دانش‌آموزان",
      "معرفی چارچوب ارزیابی خروجی AI",
      "شروع مستندسازی نمونه‌کارها",
    ],
    output: "اولین مجموعه پروژه‌های واقعی دانش‌آموزی آماده می‌شود.",
  },
  {
    range: "ماه ۷ تا ۸",
    title: "Productization — تبدیل به محصول",
    objective: "تبدیل پروژه‌ها به خروجی قابل ارائه به والدین و جامعه مدرسه.",
    activities: [
      "طراحی نمایشگاه یا رویداد ارائه پروژه‌ها",
      "تدوین KPIهای قابل اندازه‌گیری برای پیشرفت",
      "آماده‌سازی گزارش میان‌دوره‌ای برای مدیریت",
    ],
    output: "بسته‌ای مستند از خروجی‌های قابل ارائه به والدین.",
  },
  {
    range: "ماه ۹",
    title: "Showcase & Evaluation — نمایش و ارزیابی",
    objective: "نمایش دستاوردها و ارزیابی مسیر برای سال بعد.",
    activities: [
      "برگزاری رویداد نمایش دستاوردهای AI مدرسه",
      "ارزیابی مجدد سطح آمادگی مدرسه",
      "تدوین نقشه راه سال تحصیلی بعد",
    ],
    output: "گزارش نهایی سال و برنامه پیشنهادی سال آینده.",
  },
];

/* ---------------------------------------------------------
   Demo data
   --------------------------------------------------------- */

const DEMO_PROFILE = {
  schoolName: "مدرسه نمونه آینده",
  managerName: "خانم رستمی",
  phone: "021xxxxxxx",
  level: "هر دو",
  gender: "دخترانه",
  studentCount: "۴۵۰",
  city: "تهران",
  classCount: "۸",
};

const DEMO_ANSWERS = {
  q1: 2, q2: 2, q3: 1, q4: 1,
  q5: 2, q6: 2, q7: 2, q8: 3,
  q9: 1, q10: 1, q11: 2, q12: 1,
  q13: 3, q14: 3, q15: 2, q16: 3,
  q17: 1, q18: 1, q19: 1, q20: 1,
};

const DEMO_QUALITATIVE = {
  ql1: "نگرانی اصلی ما این است که دانش‌آموزان بدون درک عمیق، صرفاً از AI برای گرفتن پاسخ آماده استفاده کنند.",
  ql2: "دوست داریم نمایشگاهی از پروژه‌های واقعی دانش‌آموزان با استفاده از AI برگزار کنیم که والدین بتوانند از نزدیک ببینند.",
  ql3: "اگر اقدامی نکنیم، فکر می‌کنیم مدارس پیشرو تا دو سال دیگر یک نسل از دانش‌آموزان با مهارت پروژه‌محور AI تربیت کرده باشند که مدرسه ما فاقد آن است.",
};

/* ---------------------------------------------------------
   Shared UI atoms
   --------------------------------------------------------- */

function GoldDivider({ className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${COLORS.gold}55)` }} />
      <div className="w-1.5 h-1.5 rotate-45" style={{ background: COLORS.gold }} />
      <div className="h-px flex-1" style={{ background: `linear-gradient(270deg, transparent, ${COLORS.gold}55)` }} />
    </div>
  );
}

function Logo({ dark = false }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <div
        className="w-8 h-8 flex items-center justify-center text-xs font-bold"
        style={{
          border: `1px solid ${COLORS.gold}`,
          color: COLORS.gold,
          letterSpacing: "0.5px",
        }}
      >
        L
      </div>
      <div className="flex flex-col leading-none">
        <span
          className="text-[13px] font-bold tracking-[0.25em]"
          style={{ color: dark ? COLORS.navy : COLORS.white }}
        >
          LEADERA
        </span>
        <span
          className="text-[9px] tracking-[0.2em]"
          style={{ color: COLORS.gold }}
        >
          AI READINESS AUDIT
        </span>
      </div>
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled, icon: Icon, className = "", type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`group inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold tracking-wide transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      style={{
        background: disabled ? "#3A4262" : COLORS.gold,
        color: disabled ? "#8B93AE" : COLORS.navy,
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.background = COLORS.goldSoft; }}
      onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.background = COLORS.gold; }}
    >
      {children}
      {Icon && <Icon size={16} className="transition-transform group-hover:-translate-x-0.5" />}
    </button>
  );
}

function SecondaryButton({ children, onClick, className = "", icon: Icon }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold tracking-wide transition-colors duration-300 border ${className}`}
      style={{ borderColor: "#2A3358", color: COLORS.white }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = COLORS.gold)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2A3358")}
    >
      {children}
      {Icon && <Icon size={16} />}
    </button>
  );
}

/* ---------------------------------------------------------
   PAGE: HOME
   --------------------------------------------------------- */

function HomePage({ onStart, onDemo }) {
  return (
    <div dir="rtl" style={{ background: COLORS.navy, minHeight: "100vh" }} className="text-white">
      <header className="max-w-6xl mx-auto px-6 py-7 flex items-center justify-between">
        <Logo />
        <button
          onClick={onDemo}
          className="text-xs tracking-wide flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity"
          style={{ color: COLORS.mist }}
        >
          مشاهده نمونه گزارش
          <Sparkles size={13} style={{ color: COLORS.gold }} />
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-6 pt-16 pb-24 text-center">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 text-[11px] tracking-[0.15em] font-semibold"
          style={{ border: `1px solid ${COLORS.gold}55`, color: COLORS.gold }}
        >
          ابزار اختصاصی ارزیابی مدارس
        </div>

        <h1 className="text-[2.6rem] md:text-6xl font-black leading-[1.15] mb-5">
          AI Readiness Audit
        </h1>
        <h2 className="text-xl md:text-2xl font-bold mb-8" style={{ color: COLORS.goldSoft }}>
          مدرسه شما چقدر برای عصر AI آماده است؟
        </h2>

        <p className="max-w-xl mx-auto text-base leading-8 mb-12" style={{ color: COLORS.mist }}>
          در کمتر از ۱۵ دقیقه وضعیت فعلی مدرسه خود را در پنج حوزه کلیدی AI ارزیابی کنید
          و یک نقشه راه پیشنهادی ۹ماهه دریافت کنید.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-24">
          <PrimaryButton onClick={onStart} icon={ChevronLeft}>
            شروع ارزیابی
          </PrimaryButton>
          <a
            href="#how"
            className="text-sm font-semibold underline-offset-4 hover:underline"
            style={{ color: COLORS.white }}
          >
            این ارزیابی چگونه کار می‌کند؟
          </a>
        </div>

        <GoldDivider className="mb-16" />

        <div id="how" className="grid md:grid-cols-3 gap-8 text-right">
          {[
            { n: "۰۱", t: "سنجش آمادگی", d: "بررسی دقیق پنج حوزه کلیدی از دانش‌آموزان تا حاکمیت داده در قالب یک ارزیابی حرفه‌ای." },
            { n: "۰۲", t: "شناسایی شکاف‌ها", d: "تحلیل خودکار نقاط قوت و شکاف‌های اصلی مدرسه با اولویت‌بندی روشن." },
            { n: "۰۳", t: "نقشه راه اجرایی", d: "دریافت نقشه راه ۹ماهه و گزارش مدیریتی آماده ارائه به هیئت‌امنا و والدین." },
          ].map((item) => (
            <div key={item.n} className="p-6" style={{ background: COLORS.navySoft, borderTop: `2px solid ${COLORS.gold}` }}>
              <div className="text-2xl font-black mb-3" style={{ color: COLORS.gold }}>{item.n}</div>
              <div className="text-base font-bold mb-2">{item.t}</div>
              <div className="text-sm leading-7" style={{ color: COLORS.mist }}>{item.d}</div>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t py-8" style={{ borderColor: "#1C2748" }}>
        <p className="text-center text-xs tracking-wide" style={{ color: COLORS.mist }}>
          طراحی‌شده برای مدیران و مؤسسان مدارس · LEADERA
        </p>
      </footer>
    </div>
  );
}

/* ---------------------------------------------------------
   PAGE: SCHOOL PROFILE + ASSESSMENT WIZARD
   --------------------------------------------------------- */

const LEVEL_OPTIONS = ["متوسطه اول", "متوسطه دوم", "هر دو"];
const GENDER_OPTIONS = ["دخترانه", "پسرانه", "مختلط"];

function ProfileStep({ profile, setProfile, errors }) {
  const field = (key, label, icon, placeholder, type = "text") => {
    const Icon = icon;
    return (
      <div>
        <label className="flex items-center gap-2 text-sm font-semibold mb-2" style={{ color: COLORS.navy }}>
          <Icon size={15} style={{ color: COLORS.gold }} />
          {label}
        </label>
        <input
          type={type}
          value={profile[key] || ""}
          onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
          placeholder={placeholder}
          className="w-full px-4 py-3 text-sm outline-none transition-colors"
          style={{
            background: COLORS.lightGray,
            border: `1px solid ${errors[key] ? "#B0413E" : "#E1E5EC"}`,
          }}
        />
        {errors[key] && <p className="text-xs mt-1" style={{ color: "#B0413E" }}>{errors[key]}</p>}
      </div>
    );
  };

  const choiceField = (key, label, icon, options) => {
    const Icon = icon;
    return (
      <div>
        <label className="flex items-center gap-2 text-sm font-semibold mb-2" style={{ color: COLORS.navy }}>
          <Icon size={15} style={{ color: COLORS.gold }} />
          {label}
        </label>
        <div className="flex flex-wrap gap-2">
          {options.map((opt) => {
            const active = profile[key] === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setProfile({ ...profile, [key]: opt })}
                className="px-4 py-2 text-xs font-semibold transition-colors"
                style={{
                  background: active ? COLORS.navy : COLORS.lightGray,
                  color: active ? COLORS.gold : COLORS.navy,
                  border: `1px solid ${active ? COLORS.navy : "#E1E5EC"}`,
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {errors[key] && <p className="text-xs mt-1" style={{ color: "#B0413E" }}>{errors[key]}</p>}
      </div>
    );
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {field("schoolName", "نام مدرسه", School, "مثلاً دبیرستان دخترانه ...")}
      {field("managerName", "نام مدیر", User, "نام و نام خانوادگی")}
      {field("phone", "شماره تماس", Phone, "۰۹xxxxxxxxx")}
      {field("city", "منطقه / شهر", MapPin, "مثلاً تهران، منطقه ۵")}
      {choiceField("level", "مقطع تحصیلی", GraduationCap, LEVEL_OPTIONS)}
      {choiceField("gender", "جنسیت مدرسه", Users, GENDER_OPTIONS)}
      {field("studentCount", "تعداد تقریبی دانش‌آموزان", Users, "مثلاً ۳۵۰", "number")}
      {field("classCount", "تعداد کلاس‌های قابل اجرای برنامه", ClipboardList, "مثلاً ۶", "number")}
    </div>
  );
}

function QuestionCard({ question, value, onAnswer }) {
  return (
    <div>
      <h3 className="text-lg md:text-xl font-bold leading-9 mb-7" style={{ color: COLORS.navy }}>
        {question.title}
      </h3>
      <div className="grid sm:grid-cols-2 gap-3">
        {question.options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onAnswer(opt.value)}
              className="text-right px-5 py-4 text-sm font-medium transition-all duration-200 flex items-center justify-between gap-3"
              style={{
                background: active ? COLORS.navy : COLORS.white,
                color: active ? COLORS.white : COLORS.navy,
                border: `1px solid ${active ? COLORS.navy : "#E1E5EC"}`,
              }}
              onMouseEnter={(e) => { if (!active) e.currentTarget.style.borderColor = COLORS.gold; }}
              onMouseLeave={(e) => { if (!active) e.currentTarget.style.borderColor = "#E1E5EC"; }}
            >
              <span>{opt.label}</span>
              {active ? (
                <CheckCircle2 size={18} style={{ color: COLORS.gold }} />
              ) : (
                <span
                  className="w-4 h-4 rounded-full border shrink-0"
                  style={{ borderColor: "#C9CFDC" }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function QualitativeCard({ question, value, onChange }) {
  return (
    <div>
      <h3 className="text-lg md:text-xl font-bold leading-9 mb-5" style={{ color: COLORS.navy }}>
        {question.title}
      </h3>
      <textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        placeholder="پاسخ خود را بنویسید..."
        className="w-full px-4 py-3.5 text-sm outline-none resize-none leading-7"
        style={{ background: COLORS.lightGray, border: "1px solid #E1E5EC" }}
      />
    </div>
  );
}

const TOTAL_STEPS = 1 + DOMAINS.length + 1; // profile + 5 domains + qualitative

function AssessmentPage({ onComplete, onBack }) {
  const [step, setStep] = useState(0); // 0 = profile, 1..5 = domains, 6 = qualitative
  const [profile, setProfile] = useState({});
  const [profileErrors, setProfileErrors] = useState({});
  const [answers, setAnswers] = useState({});
  const [qualitative, setQualitative] = useState({});
  const [qIndexInDomain, setQIndexInDomain] = useState(0);

  const currentDomain = step >= 1 && step <= DOMAINS.length ? DOMAINS[step - 1] : null;
  const domainQuestions = currentDomain ? QUESTIONS.filter((q) => q.domain === currentDomain.id) : [];
  const currentQuestion = currentDomain ? domainQuestions[qIndexInDomain] : null;

  const progressPct = useMemo(() => {
    // fine-grained progress across all questions + profile + qualitative
    const totalUnits = 1 + QUESTIONS.length + QUALITATIVE_QUESTIONS.length;
    let doneUnits = 0;
    if (step > 0) doneUnits += 1; // profile done
    if (step >= 1 && step <= DOMAINS.length) {
      const domainsBeforeCount = QUESTIONS.filter((q) => DOMAINS.findIndex(d=>d.id===q.domain) < step - 1).length;
      doneUnits += domainsBeforeCount + qIndexInDomain;
    } else if (step > DOMAINS.length) {
      doneUnits += QUESTIONS.length;
    }
    if (step === TOTAL_STEPS - 1) {
      doneUnits += Object.keys(qualitative).length;
    }
    return Math.min(100, Math.round((doneUnits / totalUnits) * 100));
  }, [step, qIndexInDomain, qualitative]);

  const estMinutesLeft = Math.max(1, Math.round(((100 - progressPct) / 100) * 15));

  function validateProfile() {
    const required = ["schoolName", "managerName", "phone", "city", "level", "gender", "studentCount", "classCount"];
    const errs = {};
    required.forEach((k) => {
      if (!profile[k] || String(profile[k]).trim() === "") errs[k] = "این فیلد الزامی است";
    });
    setProfileErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function goNext() {
    if (step === 0) {
      if (!validateProfile()) return;
      setStep(1);
      setQIndexInDomain(0);
      return;
    }
    if (currentDomain) {
      if (typeof answers[currentQuestion.id] !== "number") return; // block if unanswered
      if (qIndexInDomain < domainQuestions.length - 1) {
        setQIndexInDomain(qIndexInDomain + 1);
      } else {
        setStep(step + 1);
        setQIndexInDomain(0);
      }
      return;
    }
    if (step === TOTAL_STEPS - 1) {
      onComplete({ profile, answers, qualitative });
    }
  }

  function goPrev() {
    if (step === 0) {
      onBack();
      return;
    }
    if (currentDomain) {
      if (qIndexInDomain > 0) {
        setQIndexInDomain(qIndexInDomain - 1);
      } else {
        setStep(step - 1);
        if (step - 1 >= 1) {
          const prevDomain = DOMAINS[step - 2];
          const prevQs = QUESTIONS.filter((q) => q.domain === prevDomain.id);
          setQIndexInDomain(prevQs.length - 1);
        }
      }
      return;
    }
    if (step === TOTAL_STEPS - 1) {
      setStep(DOMAINS.length);
      const lastDomain = DOMAINS[DOMAINS.length - 1];
      const lastQs = QUESTIONS.filter((q) => q.domain === lastDomain.id);
      setQIndexInDomain(lastQs.length - 1);
    }
  }

  const canProceed =
    step === 0
      ? true
      : currentDomain
      ? typeof answers[currentQuestion?.id] === "number"
      : true;

  const stepLabel =
    step === 0
      ? "پروفایل مدرسه"
      : currentDomain
      ? currentDomain.fa
      : "سؤالات تکمیلی";

  return (
    <div dir="rtl" style={{ background: COLORS.lightGray, minHeight: "100vh" }}>
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <Logo dark />
          <span className="text-xs font-semibold" style={{ color: COLORS.mist }}>
            {estMinutesLeft} دقیقه تا پایان
          </span>
        </div>

        <div className="mb-2 flex items-center justify-between text-xs font-semibold" style={{ color: COLORS.navy }}>
          <span>{stepLabel}</span>
          <span>{progressPct}٪</span>
        </div>
        <div className="h-1.5 w-full mb-1" style={{ background: "#E1E5EC" }}>
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${progressPct}%`, background: COLORS.gold }}
          />
        </div>
        <div className="text-[11px] mb-10" style={{ color: COLORS.mist }}>
          مرحله {step + 1} از {TOTAL_STEPS}
        </div>

        <div className="bg-white p-7 md:p-10 shadow-sm" style={{ border: "1px solid #E1E5EC" }}>
          {step === 0 && (
            <>
              <h2 className="text-xl font-bold mb-1" style={{ color: COLORS.navy }}>پروفایل مدرسه</h2>
              <p className="text-sm mb-8" style={{ color: COLORS.mist }}>
                این اطلاعات در گزارش نهایی شما استفاده می‌شود.
              </p>
              <ProfileStep profile={profile} setProfile={setProfile} errors={profileErrors} />
            </>
          )}

          {currentDomain && currentQuestion && (
            <>
              <div
                className="inline-flex items-center gap-2 px-3 py-1 mb-6 text-[11px] font-bold tracking-wide"
                style={{ background: COLORS.lightGray, color: COLORS.navy }}
              >
                <currentDomain.icon size={13} style={{ color: COLORS.gold }} />
                {currentDomain.fa} · سؤال {qIndexInDomain + 1} از {domainQuestions.length}
              </div>
              <QuestionCard
                question={currentQuestion}
                value={answers[currentQuestion.id]}
                onAnswer={(val) => setAnswers({ ...answers, [currentQuestion.id]: val })}
              />
            </>
          )}

          {step === TOTAL_STEPS - 1 && (
            <>
              <h2 className="text-xl font-bold mb-1" style={{ color: COLORS.navy }}>چند سؤال تکمیلی</h2>
              <p className="text-sm mb-8" style={{ color: COLORS.mist }}>
                این پاسخ‌ها به‌صورت متنی در گزارش نهایی نمایش داده می‌شوند.
              </p>
              <div className="space-y-9">
                {QUALITATIVE_QUESTIONS.map((q) => (
                  <QualitativeCard
                    key={q.id}
                    question={q}
                    value={qualitative[q.id]}
                    onChange={(v) => setQualitative({ ...qualitative, [q.id]: v })}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-between mt-6">
          <SecondaryButton onClick={goPrev}>
            <ChevronRight size={16} />
            مرحله قبل
          </SecondaryButton>
          <PrimaryButton onClick={goNext} disabled={!canProceed}>
            {step === TOTAL_STEPS - 1 ? "مشاهده نتیجه" : "مرحله بعد"}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   PAGE: TRANSITION (analyzing)
   --------------------------------------------------------- */

function AnalyzingScreen() {
  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col items-center justify-center text-white"
      style={{ background: COLORS.navy }}
    >
      <div className="w-14 h-14 border-2 border-t-transparent rounded-full animate-spin mb-6" style={{ borderColor: `${COLORS.gold}` , borderTopColor: "transparent"}} />
      <p className="text-base font-semibold tracking-wide">در حال تحلیل وضعیت مدرسه شما...</p>
    </div>
  );
}

/* ---------------------------------------------------------
   PAGE: RESULTS
   --------------------------------------------------------- */

function ScoreGauge({ total, max = 60, color }) {
  const data = [{ name: "score", value: total, fill: color }];
  return (
    <div className="relative w-56 h-56 mx-auto">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius="75%"
          outerRadius="100%"
          data={data}
          startAngle={90}
          endAngle={-270}
          barSize={14}
        >
          <PolarAngleAxis type="number" domain={[0, max]} angleAxisId={0} tick={false} />
          <RadialBar background={{ fill: "#EDEFF4" }} clockWise dataKey="value" cornerRadius={8} angleAxisId={0} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-black" style={{ color: COLORS.navy }}>{total}</span>
        <span className="text-xs font-semibold" style={{ color: COLORS.mist }}>از {max}</span>
      </div>
    </div>
  );
}

function DomainRadar({ domainScores }) {
  const data = DOMAINS.map((d) => ({ domain: d.fa, score: domainScores[d.id], fullMark: 12 }));
  return (
    <ResponsiveContainer width="100%" height={320}>
      <RadarChart data={data} outerRadius="75%">
        <PolarGrid stroke="#E1E5EC" />
        <PolarAngleAxis dataKey="domain" tick={{ fill: COLORS.navy, fontSize: 12, fontWeight: 600 }} />
        <PolarRadiusAxis angle={90} domain={[0, 12]} tick={{ fill: COLORS.mist, fontSize: 10 }} />
        <Radar dataKey="score" stroke={COLORS.gold} fill={COLORS.gold} fillOpacity={0.35} strokeWidth={2} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

function DomainBars({ domainScores }) {
  return (
    <div className="space-y-4">
      {DOMAINS.map((d) => {
        const score = domainScores[d.id];
        const pct = (score / 12) * 100;
        return (
          <div key={d.id}>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="font-semibold flex items-center gap-2" style={{ color: COLORS.navy }}>
                <d.icon size={14} style={{ color: COLORS.gold }} />
                {d.fa}
              </span>
              <span className="font-bold" style={{ color: COLORS.navy }}>{score} / 12</span>
            </div>
            <div className="h-2 w-full" style={{ background: "#EDEFF4" }}>
              <div className="h-full" style={{ width: `${pct}%`, background: COLORS.gold }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ResultsPage({ result, onViewReport, onRestart }) {
  const { domainScores, totalScore, maturity, gaps, strengths } = result;

  return (
    <div dir="rtl" style={{ background: COLORS.lightGray, minHeight: "100vh" }}>
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-10">
          <Logo dark />
          <button onClick={onRestart} className="text-xs font-semibold flex items-center gap-1" style={{ color: COLORS.mist }}>
            <ArrowLeft size={13} />
            شروع مجدد
          </button>
        </div>

        <div className="text-center mb-12">
          <p className="text-xs font-bold tracking-[0.2em] mb-3" style={{ color: COLORS.gold }}>
            نتیجه ارزیابی مدرسه {result.profile.schoolName}
          </p>
          <h1 className="text-2xl md:text-3xl font-black mb-2" style={{ color: COLORS.navy }}>
            AI Readiness Score
          </h1>
        </div>

        <div className="bg-white p-8 mb-10 grid md:grid-cols-2 gap-10 items-center" style={{ border: "1px solid #E1E5EC" }}>
          <ScoreGauge total={totalScore} color={maturity.color} />
          <div className="text-center md:text-right">
            <span
              className="inline-block px-4 py-1.5 text-xs font-bold tracking-wide mb-4"
              style={{ background: `${maturity.color}18`, color: maturity.color }}
            >
              {maturity.label} · {maturity.fa}
            </span>
            <p className="text-sm leading-8" style={{ color: COLORS.navy }}>{maturity.text}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white p-7" style={{ border: "1px solid #E1E5EC" }}>
            <h3 className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: COLORS.navy }}>
              <Compass size={15} style={{ color: COLORS.gold }} />
              نقشه امتیاز حوزه‌ها
            </h3>
            <DomainRadar domainScores={domainScores} />
          </div>
          <div className="bg-white p-7" style={{ border: "1px solid #E1E5EC" }}>
            <h3 className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: COLORS.navy }}>
              <Target size={15} style={{ color: COLORS.gold }} />
              امتیاز هر حوزه
            </h3>
            <DomainBars domainScores={domainScores} />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white p-7" style={{ border: "1px solid #E1E5EC" }}>
            <h3 className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: "#B0413E" }}>
              <TrendingDown size={15} />
              سه شکاف اصلی
            </h3>
            <div className="space-y-4">
              {gaps.map((g, i) => (
                <div key={g.id} className="flex gap-3">
                  <span className="text-xs font-black shrink-0 mt-0.5" style={{ color: COLORS.gold }}>0{i + 1}</span>
                  <div>
                    <p className="text-sm font-bold mb-1" style={{ color: COLORS.navy }}>{g.fa}</p>
                    <p className="text-xs leading-6" style={{ color: COLORS.mist }}>{g.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white p-7" style={{ border: "1px solid #E1E5EC" }}>
            <h3 className="text-sm font-bold mb-5 flex items-center gap-2" style={{ color: "#3F8F5F" }}>
              <TrendingUp size={15} />
              سه نقطه قوت اصلی
            </h3>
            <div className="space-y-4">
              {strengths.map((s, i) => (
                <div key={s.id} className="flex gap-3">
                  <span className="text-xs font-black shrink-0 mt-0.5" style={{ color: COLORS.gold }}>0{i + 1}</span>
                  <div>
                    <p className="text-sm font-bold mb-1" style={{ color: COLORS.navy }}>{s.fa}</p>
                    <p className="text-xs leading-6" style={{ color: COLORS.mist }}>{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center">
          <PrimaryButton onClick={onViewReport} icon={FileText}>
            مشاهده گزارش کامل مدیریتی
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   PAGE: REPORT (printable)
   --------------------------------------------------------- */

function ReportPage({ result, onBack }) {
  const { profile, domainScores, totalScore, maturity, gaps, strengths, qualitative } = result;
  const today = new Date().toLocaleDateString("fa-IR");
  const [modalOpen, setModalOpen] = useState(false);

  // AI analysis of the qualitative (open-ended) answers, via DeepSeek
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiStatus, setAiStatus] = useState("loading"); // loading | done | error

  useEffect(() => {
    let cancelled = false;
    async function runAnalysis() {
      setAiStatus("loading");
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile,
            domainScores,
            totalScore,
            maturityLabel: maturity.label,
            qualitative,
          }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && data.analysis) {
          setAiAnalysis(data.analysis);
          setAiStatus("done");
        } else {
          setAiStatus("error");
        }
      } catch {
        if (!cancelled) setAiStatus("error");
      }
    }
    runAnalysis();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div dir="rtl" style={{ background: COLORS.lightGray, minHeight: "100vh" }}>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .print-page { box-shadow: none !important; margin: 0 !important; border: none !important; }
          .print-section { break-inside: avoid; page-break-inside: avoid; }
          .print-avoid-break { break-after: avoid; }
        }
      `}</style>

      <div className="no-print sticky top-0 z-10 bg-white border-b" style={{ borderColor: "#E1E5EC" }}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <button onClick={onBack} className="text-xs font-semibold flex items-center gap-1" style={{ color: COLORS.mist }}>
            <ArrowLeft size={13} />
            بازگشت به نتایج
          </button>
          <PrimaryButton onClick={() => window.print()} icon={Printer}>
            دریافت گزارش
          </PrimaryButton>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="print-page bg-white p-10 md:p-14" style={{ border: "1px solid #E1E5EC" }}>
          {/* Header */}
          <div className="print-section flex items-start justify-between pb-6 mb-8" style={{ borderBottom: `2px solid ${COLORS.navy}` }}>
            <div>
              <div className="text-lg font-black tracking-[0.2em]" style={{ color: COLORS.navy }}>LEADERA</div>
              <div className="text-[10px] tracking-[0.25em] font-bold" style={{ color: COLORS.gold }}>AI READINESS AUDIT</div>
            </div>
            <div className="text-left text-xs leading-6" style={{ color: COLORS.mist }}>
              <div className="font-bold" style={{ color: COLORS.navy }}>{profile.schoolName}</div>
              <div>تاریخ گزارش: {today}</div>
            </div>
          </div>

          {/* 1. Score */}
          <section className="print-section mb-10">
            <SectionTitle n="۱" title="امتیاز کلی آمادگی" />
            <div className="flex items-center gap-8 mt-4">
              <div className="text-5xl font-black" style={{ color: COLORS.navy }}>
                {totalScore}<span className="text-lg font-bold" style={{ color: COLORS.mist }}> / 60</span>
              </div>
              <span className="px-4 py-1.5 text-xs font-bold" style={{ background: `${maturity.color}18`, color: maturity.color }}>
                {maturity.label} · {maturity.fa}
              </span>
            </div>
          </section>

          {/* 2. Maturity */}
          <section className="print-section mb-10">
            <SectionTitle n="۲" title="سطح بلوغ مدرسه" />
            <p className="text-sm leading-8 mt-3" style={{ color: COLORS.navy }}>{maturity.text}</p>
          </section>

          {/* 3. Domain scores */}
          <section className="print-section mb-10">
            <SectionTitle n="۳" title="امتیاز حوزه‌ها" />
            <div className="mt-4"><DomainBars domainScores={domainScores} /></div>
          </section>

          {/* 4. Strengths */}
          <section className="print-section mb-10">
            <SectionTitle n="۴" title="نقاط قوت" />
            <div className="mt-4 space-y-3">
              {strengths.map((s, i) => (
                <div key={s.id} className="text-sm leading-7">
                  <span className="font-bold" style={{ color: COLORS.navy }}>{s.fa}: </span>
                  <span style={{ color: COLORS.mist }}>{s.text}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Gaps */}
          <section className="print-section mb-10">
            <SectionTitle n="۵" title="شکاف‌های اصلی" />
            <div className="mt-4 space-y-3">
              {gaps.map((g) => (
                <div key={g.id} className="text-sm leading-7">
                  <span className="font-bold" style={{ color: COLORS.navy }}>{g.fa}: </span>
                  <span style={{ color: COLORS.mist }}>{g.text}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Qualitative */}
          <section className="print-section mb-10">
            <SectionTitle n="۶" title="یافته‌های کیفی" />
            <div className="mt-4 space-y-5">
              {QUALITATIVE_QUESTIONS.map((q) => (
                <div key={q.id}>
                  <p className="text-xs font-bold mb-1" style={{ color: COLORS.navy }}>{q.title}</p>
                  <p className="text-sm leading-7" style={{ color: COLORS.mist }}>
                    {qualitative[q.id] || "پاسخی ثبت نشده است."}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 6b. AI Analysis of qualitative answers (DeepSeek) */}
          <section className="print-section mb-10">
            <SectionTitle n="۶.۱" title="تحلیل هوشمند پاسخ‌های تشریحی" />
            <div className="mt-4 p-6" style={{ background: COLORS.lightGray, border: `1px solid ${COLORS.gold}55` }}>
              {aiStatus === "loading" && (
                <p className="text-sm flex items-center gap-2" style={{ color: COLORS.mist }}>
                  <span className="w-3.5 h-3.5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: COLORS.gold, borderTopColor: "transparent" }} />
                  در حال تحلیل پاسخ‌های تشریحی توسط هوش مصنوعی...
                </p>
              )}
              {aiStatus === "error" && (
                <p className="text-sm" style={{ color: "#B0413E" }}>
                  تحلیل هوشمند در حال حاضر در دسترس نیست. گزارش بدون این بخش هم کامل است.
                </p>
              )}
              {aiStatus === "done" && (
                <p className="text-sm leading-8 whitespace-pre-line" style={{ color: COLORS.navy }}>
                  {aiAnalysis}
                </p>
              )}
            </div>
          </section>

          {/* 7. Roadmap */}
          <section className="print-section mb-10">
            <SectionTitle n="۷" title="نقشه راه پیشنهادی ۹ماهه" />
            <div className="mt-4 space-y-5">
              {ROADMAP.map((r) => (
                <div key={r.title} className="print-section pb-4" style={{ borderBottom: "1px solid #EDEFF4" }}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[11px] font-bold px-2 py-0.5" style={{ background: COLORS.navy, color: COLORS.gold }}>{r.range}</span>
                    <span className="text-sm font-bold" style={{ color: COLORS.navy }}>{r.title}</span>
                  </div>
                  <p className="text-xs mb-2" style={{ color: COLORS.mist }}><b>هدف:</b> {r.objective}</p>
                  <ul className="text-xs leading-6 list-disc pr-5 mb-2" style={{ color: COLORS.mist }}>
                    {r.activities.map((a) => <li key={a}>{a}</li>)}
                  </ul>
                  <p className="text-xs" style={{ color: COLORS.navy }}><b>خروجی مورد انتظار:</b> {r.output}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 8. Executive recommendation */}
          <section className="print-section mb-10">
            <SectionTitle n="۸" title="جمع‌بندی مدیریتی" />
            <div className="mt-4 p-6" style={{ background: COLORS.navy, color: COLORS.white }}>
              <h4 className="text-sm font-bold mb-4" style={{ color: COLORS.gold }}>Executive Summary</h4>
              <ul className="text-sm leading-8 space-y-1.5">
                <li>• وضعیت فعلی: مدرسه با {totalScore} از ۶۰ امتیاز در سطح «{maturity.label}» قرار دارد.</li>
                <li>• سه شکاف اصلی: {gaps.map((g) => g.fa).join("، ")}.</li>
                <li>• سه نقطه قوت اصلی: {strengths.map((s) => s.fa).join("، ")}.</li>
                <li>• مهم‌ترین فرصت: تبدیل نقاط قوت فعلی به خروجی‌های قابل ارائه در حوزه {gaps[0]?.fa} طی نقشه راه ۹ماهه.</li>
                <li>• پیشنهاد اجرایی: آغاز فاز Foundation طی ۶۰ روز آینده با تمرکز بر رفع شکاف‌های اولویت‌دار.</li>
              </ul>
            </div>
          </section>

          {/* Opportunity score */}
          <section className="print-section mb-10">
            <SectionTitle n="۹" title="AI Opportunity Score" />
            <div className="mt-4 p-5 text-sm" style={{ background: COLORS.lightGray, color: COLORS.mist }}>
              این امتیاز نیازمند بررسی تکمیلی ظرفیت مدرسه است و در جلسه مشاوره اختصاصی محاسبه و ارائه می‌شود.
              <span className="block mt-1 font-bold" style={{ color: COLORS.navy }}>Coming Soon — قابل تکمیل در جلسه مشاوره</span>
            </div>
          </section>

          {/* CTA */}
          <section className="print-section text-center pt-8" style={{ borderTop: `2px solid ${COLORS.navy}` }}>
            <h4 className="text-lg font-black mb-2" style={{ color: COLORS.navy }}>قدم بعدی</h4>
            <p className="text-sm mb-6 max-w-md mx-auto leading-7" style={{ color: COLORS.mist }}>
              برای بررسی نتایج و طراحی نقشه راه اختصاصی مدرسه، یک جلسه Executive Consultation برگزار کنید.
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="no-print inline-block px-8 py-3.5 text-sm font-bold"
              style={{ background: COLORS.gold, color: COLORS.navy }}
            >
              درخواست جلسه مشاوره
            </button>
          </section>
        </div>
      </div>

      <ConsultationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        schoolName={profile.schoolName}
        score={totalScore}
      />
    </div>
  );
}

/* ---------------------------------------------------------
   LEAD CAPTURE MODAL — fires on "درخواست جلسه مشاوره"
   Sends to Formspree (free tier, no backend needed).
   Replace FORMSPREE_ENDPOINT below with your own form ID.
   --------------------------------------------------------- */

const FORMSPREE_ENDPOINT = "https://formspree.io/f/mkjwvdpz"; // TODO: replace with your real endpoint

function ConsultationModal({ open, onClose, schoolName, score }) {
  const [form, setForm] = useState({ name: "", phone: "", school: schoolName || "", note: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.phone) return;
    setStatus("sending");
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          school: form.school,
          note: form.note,
          aiReadinessScore: score,
          source: "LEADERA Report CTA",
        }),
      });
      if (res.ok) setStatus("sent");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center p-5"
      style={{ background: "rgba(10,17,36,0.75)" }}
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md p-8"
        onClick={(e) => e.stopPropagation()}
        style={{ border: `1px solid ${COLORS.gold}` }}
      >
        {status !== "sent" ? (
          <>
            <h4 className="text-lg font-black mb-1" style={{ color: COLORS.navy }}>درخواست جلسه مشاوره</h4>
            <p className="text-xs mb-6" style={{ color: COLORS.mist }}>
              اطلاعات خود را وارد کنید، ظرف ۲۴ ساعت با شما تماس می‌گیریم.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                required
                placeholder="نام و نام خانوادگی"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 text-sm outline-none"
                style={{ background: COLORS.lightGray, border: "1px solid #E1E5EC" }}
              />
              <input
                required
                placeholder="شماره تماس"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-3 text-sm outline-none"
                style={{ background: COLORS.lightGray, border: "1px solid #E1E5EC" }}
              />
              <input
                placeholder="نام مدرسه"
                value={form.school}
                onChange={(e) => setForm({ ...form, school: e.target.value })}
                className="w-full px-4 py-3 text-sm outline-none"
                style={{ background: COLORS.lightGray, border: "1px solid #E1E5EC" }}
              />
              <textarea
                placeholder="توضیح تکمیلی (اختیاری)"
                rows={3}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className="w-full px-4 py-3 text-sm outline-none resize-none"
                style={{ background: COLORS.lightGray, border: "1px solid #E1E5EC" }}
              />
              {status === "error" && (
                <p className="text-xs" style={{ color: "#B0413E" }}>
                  ارسال با خطا مواجه شد. لطفاً دوباره تلاش کنید یا مستقیم تماس بگیرید.
                </p>
              )}
              <div className="flex items-center gap-3 pt-1">
                <PrimaryButton type="submit" disabled={status === "sending"} className="w-full justify-center">
                  {status === "sending" ? "در حال ارسال..." : "ارسال درخواست"}
                </PrimaryButton>
              </div>
            </form>
          </>
        ) : (
          <div className="text-center py-4">
            <CheckCircle2 size={40} style={{ color: "#3F8F5F" }} className="mx-auto mb-3" />
            <h4 className="text-base font-bold mb-1" style={{ color: COLORS.navy }}>درخواست شما ثبت شد</h4>
            <p className="text-xs mb-6" style={{ color: COLORS.mist }}>تیم لیدرا به‌زودی با شما تماس می‌گیرد.</p>
            <SecondaryButton onClick={onClose}>بستن</SecondaryButton>
          </div>
        )}
      </div>
    </div>
  );
}

function SectionTitle({ n, title }) {
  return (
    <div className="flex items-center gap-3 print-avoid-break">
      <span className="text-xs font-black w-6 h-6 flex items-center justify-center" style={{ background: COLORS.navy, color: COLORS.gold }}>{n}</span>
      <h3 className="text-base font-bold" style={{ color: COLORS.navy }}>{title}</h3>
    </div>
  );
}

/* ---------------------------------------------------------
   ROOT APP
   --------------------------------------------------------- */

function buildResult({ profile, answers, qualitative }) {
  const domainScores = computeDomainScores(answers);
  const totalScore = computeTotalScore(domainScores);
  const maturity = getMaturityLevel(totalScore);
  const gaps = getTopGaps(domainScores);
  const strengths = getTopStrengths(domainScores);
  return { profile, answers, qualitative, domainScores, totalScore, maturity, gaps, strengths };
}

export default function App() {
  const [page, setPage] = useState("home"); // home | assessment | analyzing | results | report
  const [result, setResult] = useState(null);

  function handleComplete(data) {
    setPage("analyzing");
    const built = buildResult(data);
    setTimeout(() => {
      setResult(built);
      setPage("results");
    }, 1400);
  }

  function handleDemo() {
    const built = buildResult({
      profile: DEMO_PROFILE,
      answers: DEMO_ANSWERS,
      qualitative: DEMO_QUALITATIVE,
    });
    setResult(built);
    setPage("results");
  }

  return (
    <div style={{ fontFamily: "'Vazirmatn', 'Tahoma', sans-serif" }}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800;900&display=swap"
        rel="stylesheet"
      />
      {page === "home" && (
        <HomePage onStart={() => setPage("assessment")} onDemo={handleDemo} />
      )}
      {page === "assessment" && (
        <AssessmentPage onComplete={handleComplete} onBack={() => setPage("home")} />
      )}
      {page === "analyzing" && <AnalyzingScreen />}
      {page === "results" && result && (
        <ResultsPage
          result={result}
          onViewReport={() => setPage("report")}
          onRestart={() => setPage("home")}
        />
      )}
      {page === "report" && result && (
        <ReportPage result={result} onBack={() => setPage("results")} />
      )}
    </div>
  );
}
