import type { Metadata } from "next";
import EngagementSummary from "./summary";

export const metadata: Metadata = { title: "Owner dashboard", robots: { index: false, follow: false } };

export default function EngagementPage() {
  return <section className="section-wrap page-section">
    <div className="eyebrow">Owner access</div>
    <h1 className="page-title">Owner <span className="text-accent">dashboard.</span></h1>
    <p className="page-intro">Review anonymous view counts, Medium opens and saved article reactions here. Visits to this page are not counted.</p>
    <EngagementSummary />
  </section>;
}
