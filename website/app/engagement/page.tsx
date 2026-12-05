import type { Metadata } from "next";
import EngagementSummary from "./summary";

export const metadata: Metadata = { title: "Reader feedback", robots: { index: false, follow: false } };

export default function EngagementPage() {
  return <section className="section-wrap page-section">
    <h1 className="page-title">Reader feedback.</h1>
    <p className="page-intro">Owner access. Review saved article reactions here.</p>
    <EngagementSummary />
  </section>;
}
