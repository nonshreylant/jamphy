import "./globals.css";
import { Inter } from "next/font/google";
import { Providers } from "../components/Providers";
import { TransitionProvider } from "../components/TransitionProvider";
import AdminShortcut from "../components/AdminShortcut";
import MobileBar from "../components/MobileBar";
import { getSiteUrl } from "../lib/seo";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const siteUrl = getSiteUrl();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "Jamphy — IIT JAM Physics PYQs (2015–2026), CBT Mock Tests, Formula Sheet & TIFR/JEST",
    template: "%s | Jamphy — IIT JAM Physics",
  },
  description:
    "Practice 720+ solved IIT JAM Physics previous year questions (2015–2026) and 146 curated TIFR GS & JEST Physics questions with step-by-step LaTeX solutions, official 3-hour CBT mock tests, virtual scientific calculator, analytics, and complete formula sheets.",
  keywords: [
    "IIT JAM Physics",
    "IIT JAM Physics PYQ",
    "IIT JAM Physics previous year questions with solutions",
    "IIT JAM Physics 2026 solved paper",
    "IIT JAM Physics 2025 solved paper",
    "IIT JAM Physics mock test",
    "IIT JAM Physics test series",
    "IIT JAM Physics formula sheet",
    "IIT JAM Physics topic wise questions",
    "IIT JAM Physics chapter wise PYQ",
    "IIT JAM Physics syllabus weightage analytics",
    "JEST Physics previous year questions",
    "JEST 2024 Physics solutions",
    "TIFR GS Physics previous year questions",
    "TIFR 2027 Physics I-PhD solved paper",
    "TIFR 2026 Physics solved paper",
    "TIFR 2025 Physics solved paper",
    "IIT JAM Physics scientific calculator",
    "IIT JAM Physics preparation platform",
    "MSc Physics entrance exam practice",
    "Jamphy",
  ],
  authors: [{ name: "Jamphy" }],
  creator: "Jamphy",
  publisher: "Jamphy",
  applicationName: "Jamphy",
  category: "Education",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Jamphy",
    title:
      "Jamphy — IIT JAM Physics PYQs (2015–2026), Mock Tests, Formula Sheet & TIFR/JEST",
    description:
      "Master IIT JAM Physics, TIFR GS & JEST with 826+ solved PYQs, topic-wise & sub-subtopic filters, 3-hour CBT mocks, scientific calculator, and complete formula sheets.",
    images: [
      {
        url: "/jamphybetter.png",
        width: 1200,
        height: 630,
        alt: "Jamphy — IIT JAM, TIFR & JEST Physics Preparation Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jamphy — IIT JAM Physics PYQs (2015–2026) & TIFR/JEST Practice",
    description:
      "720 IIT JAM Physics PYQs (2015–2026), 146 TIFR & JEST questions, 3-hour CBT mocks, formula sheets, and exam analytics.",
    images: ["/jamphybetter.png"],
  },
  icons: {
    icon: "/faviconnew.png",
    apple: "/faviconnew.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#09090b",
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Jamphy",
      alternateName: ["JAMPHY", "Jamphy IIT JAM Physics"],
      description:
        "Dedicated preparation platform for IIT JAM Physics, TIFR GS Physics, and JEST Physics with solved PYQs (2015–2026), 3-hour CBT mock tests, formula sheets, and analytics.",
      inLanguage: "en-IN",
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${siteUrl}/#organization`,
      name: "Jamphy",
      url: siteUrl,
      logo: `${siteUrl}/jamphy2sized.png`,
      email: "jamphy.admin@gmail.com",
      description:
        "Interactive physics practice hub for IIT JAM, TIFR GS, and JEST aspirants across India.",
    },
    {
      "@type": "Course",
      "@id": `${siteUrl}/#course`,
      name: "IIT JAM Physics PYQ Practice, CBT Mock Tests & Advanced TIFR/JEST Bank",
      description:
        "Complete subject-wise and year-wise practice across all 7 IIT JAM Physics subjects: Mathematical Methods, Mechanics, Oscillations Waves & Optics, Electricity & Magnetism, Thermodynamics & Statistical Mechanics, Modern Physics, and Solid State & Electronics.",
      provider: {
        "@id": `${siteUrl}/#organization`,
      },
      educationalLevel: "Undergraduate / B.Sc. Physics",
      about: [
        "IIT JAM Physics",
        "TIFR GS Physics",
        "JEST Physics",
        "Quantum Mechanics",
        "Classical Mechanics",
        "Electricity and Magnetism",
        "Thermodynamics and Statistical Mechanics",
        "Solid State Physics and Electronics",
        "Mathematical Methods in Physics",
        "Oscillations Waves and Optics",
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${siteUrl}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "Where can I practice IIT JAM Physics previous year questions (2015–2026) with solutions?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Jamphy provides all 720 official IIT JAM Physics previous year questions from 2015 to 2026 organized by subject, subtopic, sub-subtopic, difficulty, and question type (MCQ, MSQ, NAT), complete with step-by-step LaTeX solutions and diagrams.",
          },
        },
        {
          "@type": "Question",
          name: "Does Jamphy include TIFR GS and JEST Physics previous year questions?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Jamphy includes a dedicated Advanced Questions section with 146 curated, IIT JAM-syllabus-aligned questions from TIFR GS 2027 I-PhD, TIFR GS 2026 I-PhD, TIFR GS 2025, and JEST 2024 with official keys and detailed derivations.",
          },
        },
        {
          "@type": "Question",
          name: "Can I attempt full 3-hour IIT JAM Physics CBT mock tests with an on-screen calculator?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Jamphy includes full 3-hour CBT mock tests following the official IIT JAM Section-A/B/C marking scheme, a built-in scientific virtual calculator, a virtual NAT numeric keypad, estimated AIR guidance, and saved test history under My Tests.",
          },
        },
        {
          "@type": "Question",
          name: "Does Jamphy offer an IIT JAM Physics formula sheet and constants reference?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Jamphy offers a free, searchable Formula Sheet covering all 7 IIT JAM Physics subjects with validity conditions, reference figures, and official physical constants both at /formulas and inside the practice drawer.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${inter.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2942995488059202"
          crossOrigin="anonymous"
        ></script>
      </head>
      <body className="min-h-full flex flex-col font-sans bg-zinc-950 text-white/90">
        <Providers>
          <TransitionProvider>
            {children}
            <MobileBar />
            <AdminShortcut />
          </TransitionProvider>
        </Providers>
      </body>
    </html>
  );
}
