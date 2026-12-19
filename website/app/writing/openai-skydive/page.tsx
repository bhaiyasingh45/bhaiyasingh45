import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { exposures } from "./exposure";
import WorkflowShowcase from "./WorkflowShowcase";
import ViewCount from "../../components/ViewCount";
import styles from "./article.module.css";

const title = "OpenAI Skydive: from AI assistants to AI operators";
const description = "A quick visual guide to Skydive: what it does, how it changes software interaction, startup exposure, opportunities and the limits behind the launch claims.";
const url = "https://www.bhaiyasingh.com/writing/openai-skydive";
const launch = "https://openai.com/index/meet-skydive/";
const help = "https://help.openai.com/en/articles/20001745-using-skydive-on-your-mac";
const safety = "https://deploymentsafety.openai.com/gpt-6-1-terra/skydive";
const image = "/articles/skydive/official-launch.png";

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "article", publishedTime: "2026-12-15T12:00:00+04:00", modifiedTime: "2026-12-16T00:00:00+04:00", authors: ["Bhaiya Singh"], images: [{ url: image, width: 1600, height: 900, alt: "OpenAI’s official Skydive launch artwork" }] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

const features = [
  ["screen", "See the screen", "Understand the visible app and its controls."],
  ["voice", "Speak or type", "Give instructions and change direction as it works."],
  ["cursor", "Take action", "Click, type and navigate across desktop apps."],
  ["edit", "Edit and create", "Help with slides, documents and creative work."],
  ["guide", "Show you how", "Point to controls with on-screen annotations."],
  ["control", "Stay in control", "Review the work and stop the current task."],
];
const opportunities = [
  ["Agent security", "Detect malicious instructions and unauthorized actions."],
  ["Identity and permissions", "Limit which systems and actions an agent can access."],
  ["Governance and observability", "Make execution traceable and reviewable."],
  ["Vertical intelligence", "Bring specialist data and rules to industry workflows."],
  ["Orchestration and APIs", "Coordinate systems and expose reliable business actions."],
  ["Testing and evaluation", "Measure failures, recovery and accepted outcomes."],
];

function FeatureIcon({ kind }: { kind: string }) {
  const paths: Record<string, React.ReactNode> = {
    screen: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4M7 9h4M7 12h8" /></>,
    voice: <><rect x="9" y="2" width="6" height="13" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" /></>,
    cursor: <><path d="m5 3 14 9-7 1-3 7-4-17ZM14 16l5 5" /></>,
    edit: <><path d="M13 4H5v16h14v-8M12 12l1-4 6-6 3 3-6 6-4 1Z" /></>,
    guide: <><path d="M4 4h16v13H9l-5 4V4ZM8 8h8M8 12h5" /></>,
    control: <><path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z" /><path d="m8 12 3 3 5-6" /></>,
  };
  return <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}

export default function SkydiveArticle() {
  return <article className={styles.article}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: title, description, datePublished: "2026-12-15T12:00:00+04:00", dateModified: "2026-12-16T00:00:00+04:00", author: { "@type": "Person", name: "Bhaiya Singh", url: "https://www.bhaiyasingh.com/about" }, mainEntityOfPage: url, image: `https://www.bhaiyasingh.com${image}` }) }} />
    <Link className={styles.back} href="/writing">← All articles</Link>
    <div className={styles.opening}>
      <header className={styles.header}>
        <h1>OpenAI Skydive: from AI assistants to AI operators</h1>
        <p className={styles.lead}>Describe the work. Watch it happen. Guide the result.</p>
        <p>A visual look at what changes when AI becomes an interaction layer across the software you already use.</p>
        <div className={styles.byline}><span>Bhaiya Singh</span><time dateTime="2026-12-15">15 December 2026</time><ViewCount path="/writing/openai-skydive" /></div>
      </header>
      <figure className={styles.hero}>
        <Image src={image} alt="OpenAI’s official Skydive launch artwork showing its blue application icon" width={1600} height={900} priority />
        <figcaption>Official launch artwork: <a href={launch}>OpenAI</a>.</figcaption>
      </figure>
    </div>
    <aside className={styles.overview} aria-label="Product at a glance">
      <p><strong>What it is</strong>A real-time computer-control interface in ChatGPT, introduced on <a href={launch}>14 December 2026</a>.</p>
      <p><strong>How you use it</strong>Voice or text, with screen context and visible actions.</p>
      <p><strong>Who gets it</strong>Eligible Pro and Business Premium users on Mac. <a href="#access">Check access</a>.</p>
    </aside>
    <nav className={styles.contents} aria-label="Article contents">
      <a href="#comparison">What changes</a><a href="#workflows">Watch the workflows</a><a href="#features">Capabilities</a><a href="#performance">Speed</a><a href="#startups">Startup exposure</a><a href="#opportunities">Opportunities</a><a href="#limitations">Limits and access</a>
    </nav>
    <section className={styles.section} id="comparison">
      <div className={styles.sectionHeading}><h2>The shift: from advice to action</h2><p>One illustrative request: “Turn this slide’s chart into a bar chart.”</p></div>
      <div className={styles.comparison}>
        <div className={styles.track}>
          <h3>With a chat-only assistant</h3>
          <ol><li><span>You ask</span></li><li><span>AI explains</span></li><li><span>You edit the slide</span></li></ol>
          <p>The assistant provides instructions; you operate the application.</p>
        </div>
        <div className={`${styles.track} ${styles.operatorTrack}`}>
          <h3>With Skydive</h3>
          <ol><li><span>You ask</span></li><li><span>AI edits in the app</span></li><li><span>You review and guide</span></li></ol>
          <p>The assistant acts through the interface while you supervise.</p>
        </div>
      </div>
      <p className={styles.note}>Conceptual comparison, not a product benchmark. ChatGPT can also use other agent tools; Skydive’s distinction is its real-time desktop interaction. <a href={launch}>How it works</a>.</p>
    </section>
    <section className={styles.section} id="workflows">
      <div className={styles.sectionHeading}><h2>See what working with an operator could look like</h2><p>A cursor selects, edits and reaches a review point. Watch the examples, pause them or move one step at a time.</p></div>
      <WorkflowShowcase />
    </section>
    <section className={styles.section} id="features">
      <div className={styles.sectionHeading}><h2>What can it do?</h2><p>From screen context to action, with a shorter feedback loop.</p></div>
      <div className={styles.features}>{features.map(([kind, name, detail]) => <div key={kind}><FeatureIcon kind={kind} /><h3>{name}</h3><p>{detail}</p></div>)}</div>
      <p className={styles.note}>Capabilities described in <a href={launch}>OpenAI’s launch</a> and <a href={help}>usage guide</a>. Examples are illustrative; success depends on the task and application.</p>
    </section>
    <section className={styles.section} id="performance">
      <div className={styles.sectionHeading}><h2>Faster actions. What about whole tasks?</h2><p>OpenAI’s reported OSWorld 2.1 task times, using GPT-6.1 Terra.</p></div>
      <figure className={styles.benchmark}>
        <div className={styles.barRow}><div><span>Previous ChatGPT computer use</span><strong>~11 min</strong></div><div className={styles.barTrack}><span className={styles.previousBar} /></div></div>
        <div className={styles.barRow}><div><span>Skydive</span><strong>~2 min</strong></div><div className={styles.barTrack}><span className={styles.skydiveBar} /></div></div>
        <figcaption>About 5× faster task completion, with similar accuracy in OpenAI’s evaluation. Bars show the reported 11:2 timing ratio. <a href={launch}>Source and methodology</a>.</figcaption>
      </figure>
      <details className={styles.speedDetail}><summary>Where do the 17× and 26× numbers fit?</summary><p>They measure action response—seeing new information and clicking—not complete task duration. OpenAI reports 17× at Default and 26× at Fastest against existing computer use with the same model on its Fast tier. These are vendor claims, not independent measurements.</p></details>
      <p className={styles.takeaway}><strong>Read it this way:</strong> faster interaction can help, but approvals, corrections and slow apps still affect the time to a usable result.</p>
    </section>
    <section className={styles.section} id="startups">
      <div className={styles.sectionHeading}><h2>Which companies and products overlap?</h2><p>Computer-use agents click, type and navigate software for you. Some operate only in a browser. Here are real examples across the market.</p></div>
      <p className={styles.assessment}>Illustrative examples, including established companies. Exposure labels are the author’s category-level opinion—not ratings of individual companies or predictions of failure. Product links are official sources.</p>
      <div className={styles.marketTable}>
        <table role="table">
          <caption>Where Skydive’s capabilities overlap—and where these products differ</caption>
          <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Category / exposure</th><th scope="col" role="columnheader">Companies and products</th><th scope="col" role="columnheader">Potential impact and differences</th></tr></thead>
          <tbody role="rowgroup">{exposures.map((item) => <tr key={item.id} role="row">
            <th scope="row" role="rowheader"><span>{item.name}</span><span className={item.pressure === "Higher overlap" ? styles.higher : item.pressure === "More defensible" ? styles.defensible : styles.mixed}>{item.pressure}</span></th>
            <td role="cell" data-label="Companies and products"><ul>{item.examples.map((example) => <li key={example.url}><a href={example.url}>{example.name}</a></li>)}</ul></td>
            <td role="cell" data-label="Potential impact and differences">{item.impact}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className={styles.takeaway}><strong>The test for a founder:</strong> if a general assistant can operate your interface, what unique result does your business still deliver?</p>
    </section>
    <section className={styles.section} id="opportunities">
      <div className={styles.sectionHeading}><h2>Where new businesses can emerge</h2><p>My view: more agent activity creates demand for trust, domain intelligence and dependable execution.</p></div>
      <div className={styles.opportunities}>{opportunities.map(([name, detail]) => <div key={name}><h3>{name}</h3><p>{detail}</p></div>)}</div>
      <p className={styles.note}>Potential opportunities, not demand forecasts. Platform vendors may bundle some of these capabilities.</p>
    </section>
    <section className={styles.section} id="industry">
      <div className={styles.sectionHeading}><h2>How the industry should respond</h2></div>
      <div className={styles.responses}>
        <p><strong>Founders</strong>Build around a distinctive customer outcome, data or domain advantage.</p>
        <p><strong>Software vendors</strong>Expose permissioned capabilities that agents can use reliably.</p>
        <p><strong>Enterprise teams</strong>Pilot one reversible workflow. Measure correction time, quality and total cost.</p>
      </div>
      <aside className={styles.future}><h3>The bigger question</h3><p>If users ask an operator instead of navigating an app, value may shift toward capabilities and outcomes. Interface ownership, SaaS pricing and software distribution could change. The pace depends on reliability, access and economics.</p></aside>
    </section>
    <section className={styles.section} id="limitations">
      <div className={styles.sectionHeading}><h2>What the launch does not settle</h2><p>A compelling interface still needs a dependable operating model.</p></div>
      <ul className={styles.limits}>
        <li><strong>App latency</strong>Pages, previews and rate limits can still slow the workflow. <a href={launch}>Limitations</a>.</li>
        <li><strong>Reliability</strong>Review final results; the safety evaluations have stated boundaries. <a href={safety}>System card</a>.</li>
        <li><strong>Cost and allowance</strong>Usage is shared with ChatGPT Work and Codex; background listening counts. <a href={help}>Usage guide</a>.</li>
        <li><strong>Control</strong>Use Stop to end the task. Moving your mouse may only pause some activity. <a href={help}>Takeover guidance</a>.</li>
        <li><strong>Privacy</strong>OpenAI says audio/video is not retained, but safety-flagged text and action records may be. <a href={launch}>Data handling</a>.</li>
        <li><strong>Enterprise readiness</strong>My recommendation: validate permissions, recovery and approval rules before expanding scope.</li>
      </ul>
    </section>
    <section className={`${styles.section} ${styles.access}`} id="access">
      <div><h2>Can you try it?</h2><p>macOS 26 or later. Eligible Pro plans outside the EEA, UK and Switzerland; Business Premium where ChatGPT is available. Plus and Business Standard are excluded. Windows is planned. <a href={help}>Check current eligibility</a>.</p></div>
      <figure><Image src="/articles/skydive/official-dock-icon.webp" alt="OpenAI screenshot of the Skydive icon in the macOS Dock" width={1080} height={608} /><figcaption>Official Dock screenshot: <a href={launch}>OpenAI</a>.</figcaption></figure>
    </section>
    <footer className={styles.sources} id="sources">
      <h2>Sources and editorial notes</h2>
      <div><a href={launch}>OpenAI announcement</a><a href={help}>Setup and usage guide</a><a href={safety}>Safety system card</a><a href="https://www.youtube.com/watch?v=PTuBIC_1tmc">Official product video</a></div>
      <p>Launch documentation checked 15 December; company product pages checked 16 December 2026. Launch analysis, not a hands-on review. Business exposure and future scenarios are the author’s opinions. Official images © OpenAI, used for attributed editorial illustration. Independent commentary; no endorsement.</p>
    </footer>
  </article>;
}
