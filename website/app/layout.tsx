import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import Link from "next/link";
import "./globals.css";

const siteUrl = "https://bhaiyasingh.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Bhaiya Singh | AI Engineer",
    template: "%s | Bhaiya Singh",
  },
  description:
    "Bhaiya Singh — AI Engineer exploring Generative AI, Agentic AI, machine learning, and practical software experiments.",
  openGraph: {
    title: "Bhaiya Singh | AI Engineer",
    description:
      "Projects, writing, and experiments in AI engineering, Generative AI, and Agentic AI.",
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
  { href: "/writing", label: "Writing" },
  { href: "/lab", label: "AI Lab" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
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
              YouTube <span aria-hidden="true">↗</span>
            </a>
          </header>
          <main>{children}</main>
          <footer className="site-footer">
            <div>
              <span className="footer-name">Bhaiya Singh</span>
              <span className="footer-note">Building, learning, and sharing in public.</span>
            </div>
            <div className="footer-links">
              <a href="https://github.com/bhaiyasingh45" target="_blank" rel="noreferrer">GitHub</a>
              <a href="https://www.linkedin.com/in/bhaiyasingh45/" target="_blank" rel="noreferrer">LinkedIn</a>
              <a href="https://www.youtube.com/channel/UCqNDrttqajD59JbHwVVmaUw" target="_blank" rel="noreferrer">YouTube</a>
              <a href="https://medium.com/@bhaiyasingh45" target="_blank" rel="noreferrer">Medium</a>
            </div>
            <span className="copyright">© {new Date().getFullYear()} Bhaiya Singh</span>
          </footer>
          <Analytics />
        </div>
      </body>
    </html>
  );
}
