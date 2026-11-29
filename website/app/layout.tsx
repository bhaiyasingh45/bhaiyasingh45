import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import Link from "next/link";
import Reveal from "./components/Reveal";
import "./globals.css";

const siteUrl = "https://www.bhaiyasingh.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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

const navigation = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/certifications", label: "Certifications" },
  { href: "/youtube", label: "YouTube" },
  { href: "/writing", label: "Blog" },
  { href: "/lab", label: "AI Lab" },
  { href: "/contact", label: "Contact" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="bg-anim" aria-hidden="true"><span className="orb orb-1" /><span className="orb orb-2" /><span className="orb orb-3" /><span className="bg-grid" /></div>
        <div className="site-shell">
          <header className="site-header">
            <Link className="wordmark" href="/" aria-label="Bhaiya Singh home">
              <span className="wordmark-mark">BS</span>
              <span>Bhaiya Singh<span className="wordmark-dot">.</span></span>
            </Link>
            <nav className="main-nav" aria-label="Main navigation">
              {navigation.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <a
              className="header-link"
              href="https://www.youtube.com/channel/UCqNDrttqajD59JbHwVVmaUw"
              target="_blank"
              rel="noreferrer"
            >
              Tech with Bhaiya <span aria-hidden="true">↗</span>
            </a>
          </header>
          <main>{children}</main>
          <footer className="site-footer">
            <div className="footer-brand">
              <span className="footer-name">Bhaiya Singh</span>
              <span className="footer-note">AI engineering · Projects · Writing · Experiments</span>
            </div>
            <div className="footer-links">
              <a href="https://github.com/bhaiyasingh45" target="_blank" rel="noreferrer">GitHub</a>
              <a href="https://www.linkedin.com/in/bhaiyasingh45/" target="_blank" rel="noreferrer">LinkedIn</a>
              <a href="https://huggingface.co/bhaiyasingh45" target="_blank" rel="noreferrer">Hugging Face</a>
              <a href="https://www.youtube.com/channel/UCqNDrttqajD59JbHwVVmaUw" target="_blank" rel="noreferrer">YouTube</a>
              <Link href="/contact">Contact</Link>
            </div>
            <span className="copyright">© {new Date().getFullYear()} Bhaiya Singh</span>
          </footer>
          <Analytics />
          <Reveal />
        </div>
      </body>
    </html>
  );
}
