import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ExposureExplorer from "./ExposureExplorer";
import { exposures } from "./exposure";
import styles from "./article.module.css";

const title = "OpenAI Skydive: what changes when AI can operate your computer?";
const description = "Skydive’s features, access and limitations, plus an interactive look at startup exposure and how the industry should respond to real-time computer use.";
const url = "https://www.bhaiyasingh.com/writing/openai-skydive";
const launch = "https://openai.com/index/meet-skydive/";
const help = "https://help.openai.com/en/articles/20001745-using-skydive-on-your-mac";
const safety = "https://deploymentsafety.openai.com/gpt-6-1-terra/skydive";
const video = "https://www.youtube.com/watch?v=PTuBIC_1tmc";
const image = "/articles/skydive/official-launch.png";

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "article", publishedTime: "2026-12-15T12:00:00+04:00", authors: ["Bhaiya Singh"], images: [{ url: image, width: 1600, height: 900, alt: "OpenAI’s official Skydive launch artwork" }] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function SkydiveArticle() {
  return <article className={styles.article}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: title, description, datePublished: "2026-12-15T12:00:00+04:00", dateModified: "2026-12-15T12:00:00+04:00", author: { "@type": "Person", name: "Bhaiya Singh", url: "https://www.bhaiyasingh.com/about" }, mainEntityOfPage: url, image: `https://www.bhaiyasingh.com${image}` }) }} />
    <Link className={styles.back} href="/writing">← All articles</Link>
    <header className={styles.header}>
      <h1>OpenAI Skydive: what changes when AI can operate your computer?</h1>
      <p className={styles.lead}>The new interface brings AI closer to the work itself. For founders and enterprise teams, the question is where lasting value moves next.</p>
      <div className={styles.byline}><span>By Bhaiya Singh</span><time dateTime="2026-12-15">15 December 2026</time><span>Launch analysis</span></div>
    </header>
    <figure className={styles.hero}>
      <Image src={image} alt="OpenAI’s official artwork introducing Skydive in ChatGPT" width={1600} height={900} priority />
      <figcaption>Official Skydive launch artwork. Image: OpenAI. <a href={launch}>View the original announcement</a>. This article is independent commentary.</figcaption>
    </figure>
    <div className={styles.prose}>
      <p>Many AI products begin with a familiar bargain: describe a task, receive an answer, then do the actual work yourself. Computer-operating assistants change that relationship. The answer can become an edit, a navigation step or a finished action inside software you already use.</p>
      <p>OpenAI <a href={launch}>introduced Skydive on 14 December 2026</a> as a computer-use interface in ChatGPT for macOS. Its launch is worth examining because it brings the assistant closer to the interface where work happens.</p>
      <aside className={styles.callout}><p><strong>My view:</strong> the biggest pressure falls on products whose entire value is executing a thin layer of familiar interface steps. Stronger opportunities remain in domain expertise, reliable outcomes and the controls that make automation usable inside a business.</p></aside>
      <p className={styles.note}>Based on public launch documentation checked on 15 December 2026. This is not a hands-on review. Product facts are linked to sources; business exposure and future scenarios are my analysis.</p>
    </div>
    <nav className={styles.contents} aria-label="Article contents">
      <a href="#features">Features</a><a href="#access">Access and limits</a><a href="#performance">Performance claims</a><a href="#limitations">Limitations</a><a href="#startups">Startup exposure</a><a href="#industry">Industry response</a><a href="#future">Future impact</a><a href="#sources">Sources</a>
    </nav>
    <section className={styles.section} id="features">
      <h2>What Skydive actually does</h2>
      <p>OpenAI’s <a href={video}>official introduction</a> describes an assistant that accepts speech or text and operates your computer while you watch. Its core capabilities are:</p>
      <ul>
        <li><strong>Screen-aware action:</strong> observe the desktop, click, type and move through applications.</li>
        <li><strong>Continuous collaboration:</strong> begin work during a spoken request, accept corrections and switch between voice and typing.</li>
        <li><strong>Visual guidance:</strong> use drawings, annotations and text overlays to explain what is happening.</li>
        <li><strong>User supervision:</strong> let you watch, redirect and stop its work.</li>
      </ul>
      <p>Consider a hypothetical slide-editing task: you ask for a different chart, inspect the result, then change your mind about the legend. The useful shift is a shorter loop between intention, execution and correction. The quality of that loop matters more than whether the first instruction sounds impressive.</p>
      <figure className={styles.iconFigure}>
        <Image src="/articles/skydive/official-dock-icon.webp" alt="OpenAI’s screenshot showing the Skydive application icon in the macOS Dock" width={1080} height={608} />
        <figcaption>The Skydive icon as shown in OpenAI’s official Dock screenshot. Source: <a href={launch}>OpenAI</a>; reproduced for product identification.</figcaption>
      </figure>
      <p>For builders, the architecture matters too. The <a href={safety}>system-card appendix</a> identifies GPT-6.1 Terra as the model behind Skydive and describes a two-stage safety system: quick probes escalate flagged actions to a reasoning layer. Monitoring is synchronous, intended to intervene before an unsafe action proceeds. That design makes low-latency oversight part of the product rather than a report produced afterward.</p>
    </section>
    <section className={styles.section} id="access">
      <h2>Who can use it, and what to check first</h2>
      <p>The <a href={help}>Help Center</a> specifies macOS 26 or later. Pro 100, 200 and 500 are eligible outside the EEA, UK and Switzerland; Business Premium seats are eligible wherever ChatGPT is available. Plus and Business Standard are excluded. Windows support is planned, without a launch date in the announcement.</p>
      <p>Update ChatGPT, select Skydive beside your profile, and follow the screen-viewing and app-control permission prompts. Microphone access is optional for typed requests. Permissions remain adjustable in macOS settings. <a href={help}>Setup instructions</a>.</p>
      <p>Usage is shared with ChatGPT Work and Codex; background listening counts. Fastest model speed is a Pro 500 option and consumes allowance faster. Cursor action speed is a separate setting. <a href={help}>Usage and speed settings</a>.</p>
      <p>Before adopting it, check eligibility on the intended machine and estimate the allowance left after your existing work. An assistant that is economical for occasional edits may have different economics when it listens throughout a working day.</p>
    </section>
    <section className={styles.section} id="performance">
      <h2>Read the speed claims at the right level</h2>
      <p>OpenAI reports the following comparisons against existing ChatGPT computer use with GPT-6.1 Terra. These are vendor-reported results, not measurements from this article. <a href={launch}>Benchmark explanation</a>.</p>
      <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Scrollable vendor performance comparison">
        <table><caption>Two different measures of speed</caption><thead><tr><th scope="col">Measure</th><th scope="col">Reported result</th><th scope="col">Interpretation</th></tr></thead><tbody>
          <tr><th scope="row">Action response</th><td>17× faster at Default; 26× at Fastest</td><td>Seeing new information and clicking in response.</td></tr>
          <tr><th scope="row">OSWorld 2.1 tasks</th><td>Around 2 minutes versus 11, with similar accuracy</td><td>Task completion time, approximately 5.5× by division.</td></tr>
        </tbody></table>
      </div>
      <p>A faster click loop does not imply an equally large gain in completed business work. Waiting for a report, checking a calculation and getting an approval can dominate the elapsed time. Measure a complete workflow with its corrections included before using a speed multiplier in a business case.</p>
    </section>
    <section className={styles.section} id="limitations">
      <h2>Where the limitations matter</h2>
      <p><strong>Application latency remains.</strong> OpenAI notes that loading pages, rendering previews and application rate limits constrain the experience. <a href={launch}>Published limitations</a>.</p>
      <p><strong>Stopping needs a clear mental model.</strong> The Help Center says moving the mouse or typing can pause activity, but some actions may continue and the pointer may resume. Use Stop to end the task. <a href={help}>Takeover guidance</a>.</p>
      <p><strong>Privacy needs the full explanation.</strong> OpenAI says it does not retain Skydive audio/video or train on Skydive data. Safety flags can retain text transcripts, screen summaries and action records; chats opened in ChatGPT or Codex follow those products’ training settings. <a href={help}>Data handling</a>; <a href={launch}>safety retention details</a>.</p>
      <p><strong>Safety testing is evidence with boundaries.</strong> The <a href={safety}>appendix</a> notes that some alignment evaluations use low-stakes settings without system controls and may not predict real-world behavior. It also says deployment-simulation evaluation lacked sufficient traffic for this new product. Neither a demo nor an evaluation establishes universal reliability.</p>
      <p><strong>My operational concern is error propagation.</strong> A mistaken edit can become input to the next step. For consequential work, verify the final state, keep recoverable versions and define which actions require review. A fast operator still needs a well-defined task and an accountable owner.</p>
      <p><strong>Voice will not fit every environment.</strong> Shared offices, confidential work and personal preferences make typing important. Accessibility potential should be evaluated with the people who will use the product; it should not be assumed from a launch video.</p>
    </section>
    <section className={styles.section} id="startups">
      <h2>Which startups face pressure?</h2>
      <p>The useful unit of analysis is the part of the product customers pay for. Two companies in the same category can have very different exposure depending on their data, distribution, reliability and ownership of the final outcome.</p>
      <ExposureExplorer />
      <div className={styles.notes}>
        <h3>Full category analysis</h3>
        {exposures.map((item) => <details key={item.id}><summary>{item.name}</summary><p><strong>{item.pressure}.</strong> {item.why}</p><p><strong>Where to build value:</strong> {item.response}</p></details>)}
      </div>
      <p>These are strategic scenarios, not claims that particular companies will disappear. Existing customers, procurement requirements and workflow depth can matter more than feature overlap. A startup should test how much of its paid value a general assistant can reproduce reliably, including the support effort when something fails.</p>
    </section>
    <section className={styles.section} id="industry">
      <h2>How the industry should respond</h2>
      <p><strong>Founders:</strong> choose one customer job and compare your product with an assistant using the existing software. Include setup, correction and verification time. If your advantage disappears, move toward a business outcome you can own and measure.</p>
      <p><strong>Software vendors:</strong> make important operations available as narrow, permissioned capabilities with predictable results. A desktop interface is useful for people and can be an execution path for agents; an API can provide more explicit semantics and validation where it exists. Pick the path based on the task and its failure modes.</p>
      <p><strong>Enterprise teams:</strong> begin with a reversible workflow using approved data. Assign a process owner, define the successful final state, and compare total completion time, correction rate and cost per accepted result. Expand only when the evidence supports it.</p>
      <p><strong>Engineering and security teams:</strong> evaluate screen-based workflows as access to real business systems. Apply existing identity, permission and change-management practices. Test confusing screens and unexpected content, and make recovery a requirement rather than an improvised response.</p>
      <p><strong>People leading teams:</strong> include the users in the trial. Notice where the assistant removes drudgery and where supervision creates new work. Invest in judgment, process knowledge and verification skills alongside tool adoption.</p>
      <aside className={styles.callout}><p>A practical pilot asks: “Can this workflow reach the right final state more consistently and at an acceptable total cost?” Record the answer with real tasks before expanding scope.</p></aside>
    </section>
    <section className={styles.section} id="future">
      <h2>What could change next?</h2>
      <p><strong>Near term:</strong> I expect more competition around the interaction loop. Speed is valuable when it makes correction feel natural. Distribution inside an existing assistant can also make a separate generic utility harder to justify.</p>
      <p><strong>If reliability improves:</strong> more routine interface work could become something users describe rather than perform step by step. Applications would still need to hold records, enforce rules and deliver specialist capabilities. The place where users express intent could change faster than the underlying systems.</p>
      <p><strong>If governance and economics lag:</strong> adoption may remain concentrated in supervised, reversible tasks. A compelling demonstration does not settle the cost of monitoring a long session, recovering from a bad action or meeting an organisation’s approval requirements.</p>
      <p>The signals I would watch are successful completion on repeatable real-world tasks, correction time, cost per accepted outcome, wider access and evidence of controllable behavior. Those signals tell us more than the number of apps shown in a demo.</p>
      <p>Skydive makes a strategic question more immediate: when an assistant can operate the interface, what does your software uniquely contribute? The strongest answers will connect domain knowledge, trusted information and dependable execution to a result the customer values.</p>
    </section>
    <section className={`${styles.section} ${styles.sources}`} id="sources">
      <h2>Sources and image credits</h2>
      <ol>
        <li><a href={launch}>OpenAI: Meet Skydive</a>, 14 December 2026. Launch, benchmark comparisons, limitations and artwork.</li>
        <li><a href={help}>OpenAI Help Center: Using Skydive on your Mac</a>. Requirements, setup, usage, takeover and data handling. Checked 15 December 2026.</li>
        <li><a href={safety}>GPT-6.1 Terra system card: Skydive appendix</a>. Implementation, safeguards and evaluation caveats.</li>
        <li><a href={video}>OpenAI: Meet Skydive in ChatGPT</a>. Official product introduction, 14 December 2026.</li>
      </ol>
      <p className={styles.note}>Launch artwork and Dock screenshot © OpenAI, reproduced with attribution for editorial identification and commentary. Product names and marks belong to their owners. Availability and limits can change; consult the linked documentation before subscribing. Startup exposure and forecasts are the author’s assessments.</p>
    </section>
  </article>;
}
