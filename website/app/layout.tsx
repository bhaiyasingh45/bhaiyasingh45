import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { DM_Sans, JetBrains_Mono, Manrope, Space_Grotesk } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import CommandPalette from "./components/CommandPalette";
import { Spotlight } from "./components/Effects";
import { GitHubIcon, HuggingFaceIcon, LinkedInIcon, MediumIcon, YouTubeIcon } from "./components/Icons";
import PageReactions from "./components/PageReactions";
import Reveal from "./components/Reveal";
import SiteHeader, { SearchHint } from "./components/SiteHeader";
import { SiteStats } from "./components/ViewCount";
import ViewTracker from "./components/ViewTracker";
import { navigation, profile, siteUrl, socials } from "./lib/site";
import { themeScript } from "./lib/theme-script";
import { trackedPages } from "./lib/views";
import "./globals.css";

// Self-hosted at build time (ADR 0023): no request to Google from the visitor's browser.
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });
// Only the native articles use Manrope headings, so it is not preloaded on every page.
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: { url: "/bhaiya.png", type: "image/png" },
    apple: { url: "/bhaiya.png", type: "image/png" },
  },
  title: {
    default: "Bhaiya Singh | Lead AI Engineer @ Nagarro, Dubai",
    template: "%s | Bhaiya Singh",
  },
  description:
    "Bhaiya Singh is a Lead AI Engineer at Nagarro in Dubai, exploring Generative AI, Agentic AI, machine learning, and practical AI engineering.",
  openGraph: {
    title: "Bhaiya Singh | Lead AI Engineer @ Nagarro, Dubai",
    description:
      "Explore Bhaiya Singh's AI projects, technical writing, experiments, and professional certifications.",
    url: siteUrl,
    siteName: "Bhaiya Singh",
    type: "website",
  },
  alternates: { canonical: siteUrl },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

const socialIcons = {
  linkedin: LinkedInIcon,
  github: GitHubIcon,
  youtube: YouTubeIcon,
  huggingface: HuggingFaceIcon,
  medium: MediumIcon,
} as const;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  worksFor: { "@type": "Organization", name: profile.company },
  address: { "@type": "PostalAddress", addressLocality: profile.location, addressCountry: "AE" },
  url: siteUrl,
  image: `${siteUrl}/bhaiya.png`,
  sameAs: socials.map((social) => social.href),
};

const explore = navigation.slice(0, 5);
const content = navigation.slice(5);

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const fonts = `${display.variable} ${sans.variable} ${mono.variable} ${manrope.variable}`;
  return (
    // The inline script may switch data-theme before hydration, hence suppressHydrationWarning.
    <html lang="en" data-theme="light" className={fonts} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#content">Skip to content</a>
        <div className="bg-layer" aria-hidden="true">
          <span className="bg-grid" />
          <span className="bg-glow bg-glow-1" />
          <span className="bg-glow bg-glow-2" />
        </div>
        <div className="site-shell" id="top">
          <SiteHeader />
          <main id="content">{children}</main>
          <PageReactions paths={[...trackedPages.keys()]} />
          <footer className="site-footer">
            <div className="footer-inner">
              <div className="footer-grid">
                <div className="footer-brand">
                  <Link className="wordmark" href="/" aria-label="Bhaiya Singh home">
                    <span className="wordmark-photo-wrap"><Image className="wordmark-photo" src="/bhaiya.png" alt="" width={40} height={40} /></span>
                    <span className="wordmark-text">
                      <span>Bhaiya Singh<span className="wordmark-dot">.</span></span>
                      <small>AI ENGINEER · DUBAI</small>
                    </span>
                  </Link>
                  <p>
                    {profile.role} at {profile.company} in {profile.location}. Building agentic systems, RAG pipelines and
                    voice AI, and sharing what actually works.
                  </p>
                  <SiteStats />
                </div>
                <nav className="footer-col" aria-label="Explore">
                  <h2>Explore</h2>
                  <ul>
                    {explore.map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}
                  </ul>
                </nav>
                <nav className="footer-col" aria-label="Content">
                  <h2>Content</h2>
                  <ul>
                    {content.map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}
                  </ul>
                </nav>
                <nav className="footer-col" aria-label="Elsewhere">
                  <h2>Elsewhere</h2>
                  <ul>
                    {socials.map((social) => {
                      const Icon = socialIcons[social.key];
                      return (
                        <li key={social.key}>
                          <a href={social.href} target="_blank" rel="noreferrer"><Icon size={15} /> {social.label}</a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
              <div className="footer-bottom">
                <span>© {new Date().getFullYear()} Bhaiya Singh</span>
                <span>View counts are anonymous: no cookies, no stored IP addresses.</span>
                <SearchHint />
              </div>
            </div>
          </footer>
        </div>
        <CommandPalette />
        <ViewTracker />
        <Spotlight />
        <Reveal />
        <Analytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
