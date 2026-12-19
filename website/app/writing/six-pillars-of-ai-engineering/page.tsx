import type { Metadata } from "next";
import ViewCount from "../../components/ViewCount";
import styles from "./article.module.css";

const title = "The Six Pillars of AI Engineering: Prompt, Context, Memory, Harness, Graph & Inference";
const description = "A beginner-friendly guide to prompt, context, memory, harness, graph and inference engineering, with ten diagrams and a running travel-assistant example.";
const url = "https://www.bhaiyasingh.com/writing/six-pillars-of-ai-engineering";
const image = "/articles/six-pillars-of-ai-engineering.svg";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  authors: [{ name: "Bhaiya Singh", url: "https://www.bhaiyasingh.com" }],
  openGraph: {
    title, description, url, type: "article",
    publishedTime: "2026-12-03T00:00:00+04:00",
    modifiedTime: "2026-12-05T00:00:00+04:00",
    authors: ["Bhaiya Singh"],
    images: [{ url: image, width: 1200, height: 630, alt: "The six pillars of AI engineering" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: title,
  description,
  datePublished: "2026-12-03T00:00:00+04:00",
  dateModified: "2026-12-05T00:00:00+04:00",
  author: { "@type": "Person", name: "Bhaiya Singh", url: "https://www.bhaiyasingh.com" },
  url,
  mainEntityOfPage: url,
  image: `https://www.bhaiyasingh.com${image}`,
};

export default function ArticlePage() {
  return (
    <article className={styles.article}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />

<a href="/writing" className={styles["back"]}>← All articles</a>
<header className={styles["hero"]}>
  <div className={styles["eyebrow"]}>AI Engineering · Beginner Friendly</div>
  <h1>The Six Pillars of AI Engineering: Prompt, Context, Memory, Harness, Graph &amp; Inference</h1>
  <div className={styles["meta"]}>
    <span>By <strong>Bhaiya Singh</strong></span>
    <time dateTime="2026-12-03">December 3, 2026</time><span>Updated December 5, 2026</span><ViewCount path="/writing/six-pillars-of-ai-engineering" />
    <span id="readtime">~16 min read</span>
  </div>
</header>

<p className={styles["lead"]}>If you have used ChatGPT, Claude or Gemini, you have seen what a Large Language Model (LLM) can do. Turning that raw ability into a <em>product people can trust</em> involves several overlapping engineering disciplines. Here are six useful lenses for understanding that work. This guide explains each one in plain English, with diagrams and one example that runs from start to finish. You don&#x27;t need any background in AI to follow it.</p>


<figure className={styles["fig"]}>
<div className={styles["diagram"]} tabIndex={0} role="region" aria-label="Figure 1 diagram; scroll horizontally on small screens"><svg viewBox="0 0 720 360" role="img" aria-labelledby="f1t" aria-describedby="figure-1-description">
  <desc id="figure-1-description">A reliable application rests on an LLM foundation. Prompt, context, memory, harness, graph and inference represent six complementary areas of engineering work.</desc><title id="f1t">Six pillars holding up a reliable AI application, standing on the LLM foundation</title>
  <polygon points="360,18 690,92 30,92" fill="#1d2433"></polygon>
  <text x="360" y="78" textAnchor="middle" fontSize="19" fontWeight="700" style={{"fill": "#fff"}}>A Reliable AI Application</text>
  <g fontSize="13" fontWeight="700" textAnchor="middle">
    <rect x="52" y="104" width="84" height="180" rx="8" fill="#4f46e5"></rect>
    <rect x="160" y="104" width="84" height="180" rx="8" fill="#0891b2"></rect>
    <rect x="268" y="104" width="84" height="180" rx="8" fill="#059669"></rect>
    <rect x="376" y="104" width="84" height="180" rx="8" fill="#b45309"></rect>
    <rect x="484" y="104" width="84" height="180" rx="8" fill="#db2777"></rect>
    <rect x="592" y="104" width="84" height="180" rx="8" fill="#7c3aed"></rect>
    <text x="94" y="200" style={{"fill": "#fff"}}>Prompt</text>
    <text x="202" y="200" style={{"fill": "#fff"}}>Context</text>
    <text x="310" y="200" style={{"fill": "#fff"}}>Memory</text>
    <text x="418" y="200" style={{"fill": "#fff"}}>Harness</text>
    <text x="526" y="200" style={{"fill": "#fff"}}>Graph</text>
    <text x="634" y="200" style={{"fill": "#fff"}}>Inference</text>
    <g fontSize="22">
      <text x="94" y="160" style={{"fill": "#fff"}}>✎</text>
      <text x="202" y="160" style={{"fill": "#fff"}}>▤</text>
      <text x="310" y="160" style={{"fill": "#fff"}}>◉</text>
      <text x="418" y="160" style={{"fill": "#fff"}}>⚙</text>
      <text x="526" y="160" style={{"fill": "#fff"}}>⬡</text>
      <text x="634" y="160" style={{"fill": "#fff"}}>⚡</text>
    </g>
  </g>
  <rect x="30" y="290" width="660" height="50" rx="8" fill="#e3e6ee"></rect>
  <text x="360" y="321" textAnchor="middle" fontSize="16" fontWeight="700" style={{"fill": "#1d2433"}}>Foundation: the Large Language Model (LLM)</text>
</svg></div>
<figcaption>Figure 1. The model is the foundation. The six pillars are what turn it into a dependable product.</figcaption>
</figure>

<nav className={styles["toc"]} aria-label="Table of contents">
  <strong>What you&#x27;ll learn</strong>
  <ol>
    <li><a href="#primer">A 2-minute primer: how an LLM works</a></li>
    <li><a href="#example">Our running example: “TripMate”</a></li>
    <li><a href="#prompt">Pillar 1: Prompt Engineering</a></li>
    <li><a href="#context">Pillar 2: Context Engineering</a></li>
    <li><a href="#memory">Pillar 3: Memory Engineering</a></li>
    <li><a href="#harness">Pillar 4: Harness Engineering</a></li>
    <li><a href="#graph">Pillar 5: Graph Engineering</a></li>
    <li><a href="#inference">Pillar 6: Inference Engineering</a></li>
    <li><a href="#together">How the six pillars fit together</a></li>
    <li><a href="#cheatsheet">Cheat sheet &amp; learning roadmap</a></li>
    <li><a href="#glossary">Glossary</a></li>
  </ol>
</nav>


<h2 id="primer">A 2-minute primer: how an LLM works</h2>
<p>An LLM is a program trained on a huge amount of text. At its core it does one thing: <strong>given some text, it predicts the next small piece of text</strong>. It repeats that over and over until the answer is complete.</p>
<ul>
  <li><strong>Token:</strong> the small piece of text a model reads and writes, often a word or part of a word.</li>
  <li><strong>Context window:</strong> everything the model can “see” at one moment: your question, instructions, documents, earlier messages. It has a size limit.</li>
  <li><strong>Application memory:</strong> a typical stateless model call has no personal memory of previous calls. The surrounding application stores history or preferences and supplies relevant information again.</li>
</ul>

<figure className={styles["fig"]}>
<div className={styles["diagram"]} tabIndex={0} role="region" aria-label="Figure 2 diagram; scroll horizontally on small screens"><svg viewBox="0 0 720 200" role="img" aria-labelledby="f2t" aria-describedby="figure-2-description">
  <desc id="figure-2-description">Text is split into tokens. The model predicts the next token, appends it to the sequence, and repeats until it stops. The token boundaries here are illustrative.</desc><title id="f2t">Text goes in, is split into tokens, the model predicts the next token, and the loop repeats</title>
  <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#9aa3b8"></path></marker></defs>
  <rect className={[styles["box"], styles["stroke"]].join(" ")} x="10" y="60" width="150" height="70" rx="12" strokeWidth="2"></rect>
  <text x="85" y="90" textAnchor="middle" fontSize="14" fontWeight="700">Your text</text>
  <text className={styles["muted"]} x="85" y="112" textAnchor="middle" fontSize="12">“The capital of France is”</text>
  <line className={styles["stroke"]} x1="162" y1="95" x2="200" y2="95" strokeWidth="2" markerEnd="url(#ar)"></line>
  <rect className={[styles["box"], styles["stroke"]].join(" ")} x="202" y="60" width="150" height="70" rx="12" strokeWidth="2"></rect>
  <text x="277" y="90" textAnchor="middle" fontSize="14" fontWeight="700">Tokens</text>
  <text className={styles["muted"]} x="277" y="112" textAnchor="middle" fontSize="12">[The][capital][of][France][is]</text>
  <line className={styles["stroke"]} x1="354" y1="95" x2="392" y2="95" strokeWidth="2" markerEnd="url(#ar)"></line>
  <rect x="394" y="50" width="140" height="90" rx="14" fill="#1d2433"></rect>
  <text x="464" y="90" textAnchor="middle" fontSize="15" fontWeight="700" style={{"fill": "#fff"}}>LLM</text>
  <text x="464" y="112" textAnchor="middle" fontSize="12" style={{"fill": "#c7cce0"}}>predicts next token</text>
  <line className={styles["stroke"]} x1="536" y1="95" x2="574" y2="95" strokeWidth="2" markerEnd="url(#ar)"></line>
  <rect className={[styles["box"], styles["stroke"]].join(" ")} x="576" y="60" width="134" height="70" rx="12" strokeWidth="2"></rect>
  <text x="643" y="90" textAnchor="middle" fontSize="14" fontWeight="700">“Paris”</text>
  <text className={styles["muted"]} x="643" y="112" textAnchor="middle" fontSize="12">added to the text</text>
  <path className={styles["stroke"]} d="M643,132 C643,185 464,190 464,145" fill="none" strokeWidth="2" strokeDasharray="5 5" markerEnd="url(#ar)"></path>
  <text className={styles["muted"]} x="560" y="186" textAnchor="middle" fontSize="12">repeat until done</text>
</svg></div>
<figcaption>Figure 2. An LLM writes one token at a time, feeding each new token back in.</figcaption>
</figure>

<div className={styles["callout"]}><strong>An analogy we&#x27;ll reuse</strong>Think of an LLM as a <em>brilliant new employee with no long-term memory</em>. They are fast and well-read, but every morning they arrive knowing nothing about your company, your customers or yesterday&#x27;s work. The six pillars are how you brief, equip, organise and pay for that employee.</div>


<h2 id="example">Our running example: “TripMate”</h2>
<p>Imagine a travel company builds an assistant called <strong>TripMate</strong>. A customer types:</p>
<div className={styles["callout"]} style={{"borderColor": "#0891b2"}}><em>“Plan a 3-day trip to Goa for me and my wife next month. Budget ₹40,000. I&#x27;m vegetarian.”</em></div>
<p>To answer this well, TripMate must give the model clear instructions, hand it the right flight and hotel data, remember that this customer is vegetarian, actually search and book things using tools, coordinate several steps, and do all of it quickly and cheaply. Each of those is one pillar. We&#x27;ll follow this request through all six. TripMate is an illustrative product, and the outcomes below are examples rather than measured results.</p>


<div className={styles["pillar-head"]} id="prompt"><div className={styles["num"]} style={{"background": "var(--c-prompt)"}}>1</div><h2>Prompt Engineering</h2></div>
<div className={styles["oneliner"]} style={{"background": "#eef0ff", "color": "#312e81"}}>Writing clear instructions so the model knows exactly what to do, how to do it, and what the answer should look like.</div>

<p><strong>Analogy:</strong> it&#x27;s the briefing you give the new employee. “Handle this customer” gets you a guess. “You&#x27;re a travel planner; here&#x27;s the customer&#x27;s budget; give three options in a table, cheapest first” gets you useful work.</p>

<h3>The anatomy of a good prompt</h3>
<figure className={styles["fig"]}>
<div className={styles["diagram"]} tabIndex={0} role="region" aria-label="Figure 3 diagram; scroll horizontally on small screens"><svg viewBox="0 0 720 300" role="img" aria-labelledby="f3t" aria-describedby="figure-3-description">
  <desc id="figure-3-description">A prompt can specify a role, task, relevant context, constraints, examples and an output format. For TripMate these include two adults, Goa, a forty-thousand-rupee budget and vegetarian food.</desc><title id="f3t">Six building blocks of a prompt: role, task, context, constraints, examples, output format</title>
  <g fontSize="14">
    <rect x="40" y="20" width="300" height="40" rx="8" fill="#4f46e5"></rect><text x="60" y="45" fontWeight="700" style={{"fill": "#fff"}}>1 · Role</text>
    <rect x="40" y="66" width="300" height="40" rx="8" fill="#5b54e8"></rect><text x="60" y="91" fontWeight="700" style={{"fill": "#fff"}}>2 · Task</text>
    <rect x="40" y="112" width="300" height="40" rx="8" fill="#6a63eb"></rect><text x="60" y="137" fontWeight="700" style={{"fill": "#fff"}}>3 · Context</text>
    <rect x="40" y="158" width="300" height="40" rx="8" fill="#7a74ee"></rect><text x="60" y="183" fontWeight="700" style={{"fill": "#fff"}}>4 · Constraints</text>
    <rect x="40" y="204" width="300" height="40" rx="8" fill="#8a85f1"></rect><text x="60" y="229" fontWeight="700" style={{"fill": "#fff"}}>5 · Examples</text>
    <rect x="40" y="250" width="300" height="40" rx="8" fill="#9b97f4"></rect><text x="60" y="275" fontWeight="700" style={{"fill": "#fff"}}>6 · Output format</text>
    <g className={styles["muted"]} fontSize="13">
      <text x="360" y="45">“You are an expert travel planner.”</text>
      <text x="360" y="91">“Plan a 3-day Goa trip for 2 adults.”</text>
      <text x="360" y="137">“Budget ₹40,000, travelling next month.”</text>
      <text x="360" y="183">“Vegetarian food only. Don&#x27;t invent prices.”</text>
      <text x="360" y="229">“Here&#x27;s a sample itinerary we liked: …”</text>
      <text x="360" y="275">“Reply as a day-by-day table.”</text>
    </g>
  </g>
</svg></div>
<figcaption>Figure 3. Most strong prompts are built from these six blocks.</figcaption>
</figure>

<div className={styles["grid2"]}>
  <div className={[styles["card"], styles["bad"]].join(" ")}><h4>❌ Vague prompt</h4><p>“Plan a Goa trip.”</p><p style={{"marginTop": "8px", "color": "var(--muted)"}}>Possible result: a generic list, an unsuitable budget, non-vegetarian restaurants or an inconsistent format.</p></div>
  <div className={[styles["card"], styles["good"]].join(" ")}><h4>✅ Engineered prompt</h4><p>Role + task + budget + diet + “don&#x27;t invent prices” + “answer as a table”.</p><p style={{"marginTop": "8px", "color": "var(--muted)"}}>Intended result: a specific, checkable plan in the shape you need. Validate that the output actually meets those constraints.</p></div>
</div>

<h3>Techniques worth knowing</h3>
<ul>
  <li><strong>Be specific and direct.</strong> State the goal, the audience and what “good” looks like.</li>
  <li><strong>Show examples (“few-shot”).</strong> One or two examples of the output you want often work better than a paragraph describing it.</li>
  <li><strong>Match the prompt to the model.</strong> Give clear goals and ask for a concise explanation or verifiable calculations when useful. Reasoning models may work best without instructions to reveal their internal reasoning; see <a href="https://developers.openai.com/api/docs/guides/reasoning-best-practices">OpenAI’s reasoning best practices</a>.</li>
  <li><strong>Give it permission to say “I don&#x27;t know”.</strong> This can help, but factual answers still need verification.</li>
  <li><strong>Use structure.</strong> Separate instructions from data with headings or tags like <code>&lt;customer_request&gt;</code>.</li>
</ul>
<p><strong>Real world:</strong> many AI products use system or developer instructions written and tested by their engineers. Those instructions set the assistant&#x27;s tone, rules and boundaries before you ever type a word.</p>
<div className={styles["callout"]} style={{"borderColor": "var(--c-prompt)"}}><strong>Limit of this pillar</strong>A perfect prompt can&#x27;t help if the model lacks the facts. No wording will make it know today&#x27;s flight prices. That&#x27;s where the next pillar comes in.</div>


<div className={styles["pillar-head"]} id="context"><div className={styles["num"]} style={{"background": "var(--c-context)"}}>2</div><h2>Context Engineering</h2></div>
<div className={styles["oneliner"]} style={{"background": "#e6f7fb", "color": "#155e75"}}>Deciding what information goes into the model&#x27;s context window, so it has exactly what it needs for the next step, and little else.</div>

<p>In June 2025, Tobi Lütke and Andrej Karpathy helped popularise the term: the work includes assembling enough relevant information for a model to solve the task (as collected by <a href="https://simonwillison.net/2025/Jun/27/context-engineering/" target="_blank" rel="noopener">Simon Willison</a>). Anthropic later published a guide on <a href="https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents" target="_blank" rel="noopener">effective context engineering for AI agents</a>.</p>

<p><strong>Analogy:</strong> prompt engineering is <em>how you phrase the briefing</em>. Context engineering is <em>which files you put on the employee&#x27;s desk</em>. The desk is small. Pile on everything and they waste time or grab the wrong page. Leave out the key file and they guess.</p>

<figure className={styles["fig"]}>
<div className={styles["diagram"]} tabIndex={0} role="region" aria-label="Figure 4 diagram; scroll horizontally on small screens"><svg viewBox="0 0 720 320" role="img" aria-labelledby="f4t" aria-describedby="figure-4-description">
  <desc id="figure-4-description">Instructions, documents, user preferences and tool results are candidate inputs. Context engineering selects the relevant material for the model’s limited context window.</desc><title id="f4t">Many sources pass through a selection step into a limited context window</title>
  <defs><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#0891b2"></path></marker></defs>
  <g fontSize="13">
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="10" y="20" width="180" height="40" rx="8" strokeWidth="1.5"></rect><text x="100" y="45" textAnchor="middle">Company docs &amp; policies</text>
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="10" y="70" width="180" height="40" rx="8" strokeWidth="1.5"></rect><text x="100" y="95" textAnchor="middle">Live flight/hotel data</text>
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="10" y="120" width="180" height="40" rx="8" strokeWidth="1.5"></rect><text x="100" y="145" textAnchor="middle">Customer profile</text>
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="10" y="170" width="180" height="40" rx="8" strokeWidth="1.5"></rect><text x="100" y="195" textAnchor="middle">Past conversations</text>
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="10" y="220" width="180" height="40" rx="8" strokeWidth="1.5"></rect><text x="100" y="245" textAnchor="middle">Tool results</text>
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="10" y="270" width="180" height="40" rx="8" strokeWidth="1.5"></rect><text x="100" y="295" textAnchor="middle">Thousands more…</text>
  </g>
  <polygon points="230,40 360,120 360,210 230,290" fill="#0891b2" opacity=".15" stroke="#0891b2" strokeWidth="2"></polygon>
  <text x="295" y="160" textAnchor="middle" fontSize="14" fontWeight="700" style={{"fill": "#0891b2"}}>SELECT</text>
  <text x="295" y="178" textAnchor="middle" fontSize="12" className={styles["muted"]}>filter · rank</text>
  <text x="295" y="194" textAnchor="middle" fontSize="12" className={styles["muted"]}>summarise</text>
  <line x1="362" y1="165" x2="410" y2="165" stroke="#0891b2" strokeWidth="2.5" markerEnd="url(#ar2)"></line>
  <rect x="412" y="40" width="296" height="250" rx="14" fill="none" stroke="#0891b2" strokeWidth="3"></rect>
  <text x="560" y="30" textAnchor="middle" fontSize="14" fontWeight="700" style={{"fill": "#0891b2"}}>Context window (limited space)</text>
  <g fontSize="13" fontWeight="600">
    <rect x="426" y="54" width="268" height="38" rx="6" fill="#4f46e5"></rect><text x="560" y="78" textAnchor="middle" style={{"fill": "#fff"}}>System prompt &amp; rules</text>
    <rect x="426" y="98" width="268" height="38" rx="6" fill="#0891b2"></rect><text x="560" y="122" textAnchor="middle" style={{"fill": "#fff"}}>3 relevant hotel options</text>
    <rect x="426" y="142" width="268" height="38" rx="6" fill="#059669"></rect><text x="560" y="166" textAnchor="middle" style={{"fill": "#fff"}}>“Vegetarian, prefers beaches”</text>
    <rect x="426" y="186" width="268" height="38" rx="6" fill="#b45309"></rect><text x="560" y="210" textAnchor="middle" style={{"fill": "#fff"}}>Latest tool result (flights)</text>
    <rect x="426" y="230" width="268" height="38" rx="6" fill="#64748b"></rect><text x="560" y="254" textAnchor="middle" style={{"fill": "#fff"}}>The user&#x27;s question</text>
  </g>
</svg></div>
<figcaption>Figure 4. Context engineering is mostly about choosing: many possible sources, one small window.</figcaption>
</figure>

<h3>A common technique: RAG (Retrieval-Augmented Generation)</h3>
<p>RAG means: before the model answers, <strong>search your own data</strong> for the most relevant pieces and add them to the context. That gives the model relevant source material to use alongside its training. Retrieval can miss information, and generated answers still need source checks.</p>

<figure className={styles["fig"]}>
<div className={styles["diagram"]} tabIndex={0} role="region" aria-label="Figure 5 diagram; scroll horizontally on small screens"><svg viewBox="0 0 720 170" role="img" aria-labelledby="f5t" aria-describedby="figure-5-description">
  <desc id="figure-5-description">A retrieval pipeline turns the user’s question into a search, retrieves relevant document chunks, adds them to a prompt, and asks the model to answer using that context.</desc><title id="f5t">RAG pipeline: question, search knowledge base, top matches, combined prompt, LLM, grounded answer</title>
  <defs><marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#9aa3b8"></path></marker></defs>
  <g fontSize="12.5" textAnchor="middle">
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="5" y="50" width="105" height="64" rx="10" strokeWidth="2"></rect><text x="57" y="78" fontWeight="700">Question</text><text className={styles["muted"]} x="57" y="96">“Veg hotels?”</text>
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="128" y="50" width="110" height="64" rx="10" strokeWidth="2"></rect><text x="183" y="78" fontWeight="700">Search</text><text className={styles["muted"]} x="183" y="96">knowledge base</text>
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="256" y="50" width="110" height="64" rx="10" strokeWidth="2"></rect><text x="311" y="78" fontWeight="700">Top 3 matches</text><text className={styles["muted"]} x="311" y="96">hotel pages</text>
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="384" y="50" width="110" height="64" rx="10" strokeWidth="2"></rect><text x="439" y="78" fontWeight="700">Build context</text><text className={styles["muted"]} x="439" y="96">prompt + matches</text>
    <rect x="512" y="50" width="80" height="64" rx="10" fill="#1d2433"></rect><text x="552" y="87" fontWeight="700" style={{"fill": "#fff"}}>LLM</text>
    <rect x="610" y="50" width="105" height="64" rx="10" fill="#0891b2"></rect><text x="662" y="78" fontWeight="700" style={{"fill": "#fff"}}>Answer</text><text x="662" y="96" style={{"fill": "#e0f7fb"}}>with sources</text>
  </g>
  <g className={styles["stroke"]} strokeWidth="2">
    <line x1="111" y1="82" x2="125" y2="82" markerEnd="url(#ar3)"></line><line x1="239" y1="82" x2="253" y2="82" markerEnd="url(#ar3)"></line>
    <line x1="367" y1="82" x2="381" y2="82" markerEnd="url(#ar3)"></line><line x1="495" y1="82" x2="509" y2="82" markerEnd="url(#ar3)"></line>
    <line x1="593" y1="82" x2="607" y2="82" markerEnd="url(#ar3)"></line>
  </g>
  <text className={styles["muted"]} x="360" y="150" textAnchor="middle" fontSize="13">The model answers from <tspan fontWeight="700">your</tspan> data, not only from what it memorised during training.</text>
</svg></div>
<figcaption>Figure 5. A basic RAG pipeline.</figcaption>
</figure>

<h3>Everyday context-engineering moves</h3>
<ul>
  <li><strong>Select:</strong> include only the documents relevant to this step.</li>
  <li><strong>Compress:</strong> summarise a 40-message chat into 5 key facts.</li>
  <li><strong>Order:</strong> put the most important instructions and facts where they&#x27;re easy to find.</li>
  <li><strong>Isolate:</strong> give a sub-task its own clean context instead of one giant, cluttered window.</li>
</ul>
<p><strong>Real world:</strong> “chat with your PDF” tools, customer-support bots that answer from a help centre, and coding assistants that read the relevant files in your project before suggesting a change all depend on context engineering.</p>


<div className={styles["pillar-head"]} id="memory"><div className={styles["num"]} style={{"background": "var(--c-memory)"}}>3</div><h2>Memory Engineering</h2></div>
<div className={styles["oneliner"]} style={{"background": "#e7f8f1", "color": "#065f46"}}>Designing how an AI system saves, organises, retrieves, updates and forgets information across conversations, so it can use relevant past information over time.</div>

<p>In a typical stateless model API, information does not persist automatically between requests. The application must store it and supply relevant information again. Memory is something <em>we build around the model</em>. Researchers call this “agent memory” and study how to design, implement and evaluate it (<a href="https://arxiv.org/abs/2603.07670" target="_blank" rel="noopener">survey, 2026</a>). Some approaches borrow ideas from how operating systems manage computer memory (<a href="https://arxiv.org/abs/2605.06716" target="_blank" rel="noopener">survey, 2026</a>). The name “memory engineering” is less settled than the others. Many writers treat memory as a part of context engineering.</p>

<p><strong>Analogy:</strong> the employee keeps a notebook. At the end of each day they write down what matters (“Mr. Sharma is vegetarian, hates early flights”). The next morning they read the relevant pages before starting work.</p>

<figure className={styles["fig"]}>
<div className={styles["diagram"]} tabIndex={0} role="region" aria-label="Figure 6 diagram; scroll horizontally on small screens"><svg viewBox="0 0 720 300" role="img" aria-labelledby="f6t" aria-describedby="figure-6-description">
  <desc id="figure-6-description">A conversation has working context. The application writes selected information to persistent storage and retrieves relevant memories into a later conversation, with update and deletion policies.</desc><title id="f6t">Short-term memory in the context window and long-term memory in a store, connected by write, retrieve, update and forget</title>
  <defs><marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#059669"></path></marker></defs>
  <rect x="20" y="40" width="250" height="220" rx="16" fill="#059669" opacity=".12" stroke="#059669" strokeWidth="2"></rect>
  <text x="145" y="72" textAnchor="middle" fontSize="16" fontWeight="700" style={{"fill": "#059669"}}>Short-term memory</text>
  <text className={styles["muted"]} x="145" y="94" textAnchor="middle" fontSize="12">lives in the context window</text>
  <g fontSize="13" textAnchor="middle">
    <text x="145" y="135">Current conversation</text>
    <text x="145" y="165">Current task progress</text>
    <text x="145" y="195">Recent tool results</text>
    <text className={styles["muted"]} x="145" y="235" fontSize="12">gone when the session ends</text>
  </g>
  <rect x="450" y="40" width="250" height="220" rx="16" fill="#1d2433"></rect>
  <text x="575" y="72" textAnchor="middle" fontSize="16" fontWeight="700" style={{"fill": "#6ee7b7"}}>Long-term memory</text>
  <text x="575" y="94" textAnchor="middle" fontSize="12" style={{"fill": "#c7cce0"}}>database / vector store / files</text>
  <g fontSize="13" textAnchor="middle" style={{"fill": "#fff"}}>
    <text x="575" y="135" style={{"fill": "#fff"}}>Facts: “vegetarian”</text>
    <text x="575" y="165" style={{"fill": "#fff"}}>Preferences: “window seat”</text>
    <text x="575" y="195" style={{"fill": "#fff"}}>Past trips &amp; outcomes</text>
    <text x="575" y="235" fontSize="12" style={{"fill": "#c7cce0"}}>survives across sessions</text>
  </g>
  <g fontSize="13" fontWeight="700" textAnchor="middle">
    <path d="M272,110 C330,80 390,80 448,110" fill="none" stroke="#059669" strokeWidth="2.5" markerEnd="url(#ar4)"></path>
    <text x="360" y="78" style={{"fill": "#059669"}}>WRITE</text>
    <path d="M448,200 C390,230 330,230 272,200" fill="none" stroke="#059669" strokeWidth="2.5" markerEnd="url(#ar4)"></path>
    <text x="360" y="244" style={{"fill": "#059669"}}>RETRIEVE</text>
    <text x="360" y="150" className={styles["muted"]} fontSize="12" fontWeight="600">UPDATE when facts change</text>
    <text x="360" y="170" className={styles["muted"]} fontSize="12" fontWeight="600">FORGET what is stale</text>
  </g>
</svg></div>
<figcaption>Figure 6. Memory engineering moves the right information between short-term and long-term storage.</figcaption>
</figure>

<h3>Key design questions</h3>
<div className={styles["grid2"]}>
  <div className={styles["card"]}><h4>What to save?</h4><p>Stable facts and preferences, not every word. Saving everything creates noise.</p></div>
  <div className={styles["card"]}><h4>When to recall?</h4><p>Fetch only memories relevant to the current request, or they crowd the context window.</p></div>
  <div className={styles["card"]}><h4>How to update?</h4><p>If the user moves from Delhi to Pune, the old fact must be replaced, not kept beside the new one.</p></div>
  <div className={styles["card"]}><h4>What to forget &amp; protect?</h4><p>Expire stale data, let users view and delete their memories, and handle personal data carefully.</p></div>
</div>
<p><strong>TripMate:</strong> next month, when the same customer asks about Kerala, TripMate already knows they&#x27;re vegetarian, travel as a couple and liked beach hotels in Goa. The customer doesn&#x27;t have to repeat themselves.</p>
<p><strong>Real world:</strong> several chat assistants now offer a “memory” feature that remembers your preferences across chats and lets you review or delete what they stored.</p>


<div className={styles["pillar-head"]} id="harness"><div className={styles["num"]} style={{"background": "var(--c-harness)"}}>4</div><h2>Harness Engineering</h2></div>
<div className={styles["oneliner"]} style={{"background": "#fdf3e2", "color": "#7c2d12"}}>Building the software around the model (the loop, tools, permissions, safety checks and error handling) that lets it act reliably in the real world.</div>

<p>Practitioners sum it up with a formula: <strong>Agent = Model + Harness</strong>. The harness is <em>everything except the model</em>. The term spread in early 2026 (<a href="https://arxiv.org/abs/2609.00006" target="_blank" rel="noopener">source-code study of 11 coding agents</a>; <a href="https://www.digitalocean.com/resources/articles/what-is-harness-engineering" target="_blank" rel="noopener">DigitalOcean</a>). Its exact boundaries are still being debated (<a href="https://arxiv.org/abs/2606.10106" target="_blank" rel="noopener">arXiv, 2026</a>).</p>

<p><strong>Analogy:</strong> a racehorse is powerful, but without a harness, reins and a track it won&#x27;t pull your cart anywhere useful. The harness turns raw power into controlled work. For our employee, it&#x27;s their laptop, logins, approval rules and checklists.</p>

<figure className={styles["fig"]}>
<div className={styles["diagram"]} tabIndex={0} role="region" aria-label="Figure 7 diagram; scroll horizontally on small screens"><svg viewBox="0 0 720 360" role="img" aria-labelledby="f7t" aria-describedby="figure-7-description">
  <desc id="figure-7-description">The model proposes an action. The harness checks permissions, calls an allowed tool, and returns its result to the model. The loop ends with a response or a stopping condition.</desc><title id="f7t">The agent loop: the model decides, the harness checks permission and runs the tool, and the result goes back to the model until done</title>
  <defs><marker id="ar5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b45309"></path></marker></defs>
  <rect x="40" y="20" width="640" height="320" rx="20" fill="#b45309" opacity=".08" stroke="#b45309" strokeWidth="2" strokeDasharray="8 6"></rect>
  <text x="60" y="48" fontSize="14" fontWeight="700" style={{"fill": "#b45309"}}>THE HARNESS</text>
  <g fontSize="12" className={styles["muted"]}><text x="560" y="48">logging · retries</text><text x="60" y="328">guardrails · limits · cost tracking</text></g>
  <rect className={[styles["box"], styles["stroke"]].join(" ")} x="70" y="140" width="120" height="70" rx="12" strokeWidth="2"></rect>
  <text x="130" y="170" textAnchor="middle" fontSize="14" fontWeight="700">User goal</text>
  <text className={styles["muted"]} x="130" y="190" textAnchor="middle" fontSize="12">“Plan &amp; book Goa”</text>
  <rect x="290" y="70" width="140" height="70" rx="14" fill="#1d2433"></rect>
  <text x="360" y="100" textAnchor="middle" fontSize="14" fontWeight="700" style={{"fill": "#fff"}}>Model thinks</text>
  <text x="360" y="120" textAnchor="middle" fontSize="12" style={{"fill": "#c7cce0"}}>“I need flight prices”</text>
  <rect className={styles["box"]} x="500" y="140" width="150" height="70" rx="12" stroke="#b45309" strokeWidth="2"></rect>
  <text x="575" y="168" textAnchor="middle" fontSize="14" fontWeight="700">Permission check</text>
  <text className={styles["muted"]} x="575" y="188" textAnchor="middle" fontSize="12">Allowed? Ask human?</text>
  <rect x="290" y="220" width="140" height="70" rx="12" fill="#b45309"></rect>
  <text x="360" y="250" textAnchor="middle" fontSize="14" fontWeight="700" style={{"fill": "#fff"}}>Run the tool</text>
  <text x="360" y="270" textAnchor="middle" fontSize="12" style={{"fill": "#fff"}}>search_flights()</text>
  <g stroke="#b45309" strokeWidth="2.5" fill="none">
    <path d="M190,165 C230,130 250,110 286,105" markerEnd="url(#ar5)"></path>
    <path d="M432,105 C490,110 560,115 573,136" markerEnd="url(#ar5)"></path>
    <path d="M573,212 C560,240 490,255 434,255" markerEnd="url(#ar5)"></path>
    <path d="M300,218 C260,190 270,170 320,144" markerEnd="url(#ar5)"></path>
  </g>
  <g fontSize="12" fontWeight="700" style={{"fill": "#b45309"}}>
    <text x="470" y="98">tool request</text>
    <text x="500" y="262">approved</text>
    <text x="196" y="215">result fed back</text>
  </g>
  <text className={styles["muted"]} x="360" y="60" textAnchor="middle" fontSize="12">loop until the task is done →  final answer</text>
</svg></div>
<figcaption>Figure 7. The agent loop. The model only <em>suggests</em> actions; the harness decides whether and how to run them.</figcaption>
</figure>

<h3>What a harness usually handles</h3>
<div className={styles["table-wrap"]} tabIndex={0} role="region" aria-label="Comparison table; scroll horizontally on small screens"><table><thead><tr><th scope="col">Part</th><th scope="col">What it does</th><th scope="col">TripMate example</th></tr></thead><tbody><tr><td><strong>Agent loop</strong></td><td>Repeats think → act → observe until finished</td><td>Search flights, then hotels, then check budget</td></tr><tr><td><strong>Tools</strong></td><td>Functions the model may call</td><td><code>search_flights</code>, <code>book_hotel</code>, <code>get_weather</code></td></tr><tr><td><strong>Permissions</strong></td><td>What needs human approval</td><td>Searching is automatic; paying requires the customer to confirm</td></tr><tr><td><strong>Guardrails</strong></td><td>Checks on inputs and outputs</td><td>Block bookings above the stated budget</td></tr><tr><td><strong>Error handling</strong></td><td>Retries, timeouts, fallbacks</td><td>Airline API is down → retry, then tell the user honestly</td></tr><tr><td><strong>Observability</strong></td><td>Records useful traces for debugging and evaluation, with sensitive data redacted</td><td>See exactly why a wrong hotel was picked</td></tr></tbody></table></div>
<p><strong>Real world:</strong> AI coding agents such as Claude Code, Cursor and GitHub Copilot&#x27;s agent mode are mostly harness. They wrap a model with tools to read files, run commands and edit code, plus rules about what needs your approval. The same model can perform very differently inside different harnesses.</p>


<div className={styles["pillar-head"]} id="graph"><div className={styles["num"]} style={{"background": "var(--c-graph)"}}>5</div><h2>Graph Engineering</h2></div>
<div className={styles["oneliner"]} style={{"background": "#fdeaf3", "color": "#831843"}}>Designing a multi-step AI workflow as a map of steps (nodes) connected by paths (edges), with clear branches, parallel work, loops and human checkpoints.</div>

<p>LangChain says the name “graph engineering” took off in July 2026, and calls it the latest label for a well-established way of building reliable agents (<a href="https://www.langchain.com/blog/3-years-of-graph-engineering-with-langgraph" target="_blank" rel="noopener">LangChain</a>). DataCamp draws the line this way: <em>loop</em> engineering designs the cycle one agent repeats, and <em>graph</em> engineering designs how several of those cycles coordinate (<a href="https://www.datacamp.com/tutorial/graph-engineering-guide" target="_blank" rel="noopener">DataCamp</a>).</p>

<div className={styles["callout"]} style={{"borderColor": "var(--c-graph)"}}><strong>Don&#x27;t confuse it with GraphRAG</strong>Knowledge graphs and GraphRAG are about <em>data</em>: storing facts as connected entities. Graph engineering is about <em>execution</em>: the order in which work happens. A workflow can still include a knowledge-graph retrieval step (<a href="https://www.datacamp.com/tutorial/graph-engineering-guide" target="_blank" rel="noopener">DataCamp</a>).</div>

<p><strong>Analogy:</strong> a single agent loop is one employee working alone. A graph is the whole team&#x27;s workflow chart. The researcher passes to the planner, two people work in parallel, the manager signs off, and the work goes back if it fails a check.</p>

<figure className={styles["fig"]}>
<div className={styles["diagram"]} tabIndex={0} role="region" aria-label="Figure 8 diagram; scroll horizontally on small screens"><svg viewBox="0 0 720 380" role="img" aria-labelledby="f8t" aria-describedby="figure-8-description">
  <desc id="figure-8-description">Start by understanding the request. Search flights and hotels in parallel, join the results and check the budget. Over-budget plans return for replanning; acceptable plans go to the customer for approval before booking and emailing. Rejection or expiry must stop or revise the booking; retries need limits.</desc><title id="f8t">TripMate graph: router, parallel flight and hotel agents, budget check that loops back if over budget, human approval, then booking</title>
  <defs><marker id="ar6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#db2777"></path></marker></defs>
  <g fontSize="13" textAnchor="middle" fontWeight="700">
    <circle cx="50" cy="190" r="28" fill="#1d2433"></circle><text x="50" y="195" style={{"fill": "#fff"}}>Start</text>
    <rect x="110" y="160" width="110" height="60" rx="12" fill="#db2777"></rect><text x="165" y="187" style={{"fill": "#fff"}}>Understand</text><text x="165" y="205" fontSize="11" fontWeight="400" style={{"fill": "#fde7f1"}}>request</text>
    <rect x="270" y="70" width="120" height="60" rx="12" className={styles["box"]} stroke="#db2777" strokeWidth="2"></rect><text x="330" y="97">Flight agent</text><text x="330" y="115" fontSize="11" fontWeight="400" className={styles["muted"]}>searches flights</text>
    <rect x="270" y="250" width="120" height="60" rx="12" className={styles["box"]} stroke="#db2777" strokeWidth="2"></rect><text x="330" y="277">Hotel agent</text><text x="330" y="295" fontSize="11" fontWeight="400" className={styles["muted"]}>veg-friendly hotels</text>
    <polygon points="500,150 560,190 500,230 440,190" fill="#fde7f1" stroke="#db2777" strokeWidth="2"></polygon><text x="500" y="187" style={{"fill": "#831843"}}>Under</text><text x="500" y="203" style={{"fill": "#831843"}}>budget?</text>
    <rect x="590" y="70" width="120" height="60" rx="12" fill="#f59e0b"></rect><text x="650" y="97" style={{"fill": "#fff"}}>Human</text><text x="650" y="115" fontSize="11" fontWeight="400" style={{"fill": "#fff"}}>customer approves</text>
    <rect x="590" y="250" width="120" height="60" rx="12" fill="#059669"></rect><text x="650" y="277" style={{"fill": "#fff"}}>Book &amp; email</text><text x="650" y="295" fontSize="11" fontWeight="400" style={{"fill": "#e7f8f1"}}>itinerary</text>
  </g>
  <g stroke="#db2777" strokeWidth="2.2" fill="none">
    <line x1="79" y1="190" x2="106" y2="190" markerEnd="url(#ar6)"></line>
    <path d="M220,180 C245,140 250,110 266,102" markerEnd="url(#ar6)"></path>
    <path d="M220,200 C245,240 250,270 266,278" markerEnd="url(#ar6)"></path>
    <path d="M390,100 C420,110 440,150 462,172" markerEnd="url(#ar6)"></path>
    <path d="M390,280 C420,270 440,230 462,208" markerEnd="url(#ar6)"></path>
    <path d="M540,165 C560,120 570,105 586,100" markerEnd="url(#ar6)"></path>
    <line x1="650" y1="132" x2="650" y2="246" markerEnd="url(#ar6)"></line>
    <path d="M500,232 C500,360 165,370 165,224" strokeDasharray="6 5" markerEnd="url(#ar6)"></path>
  </g>
  <g fontSize="12" fontWeight="700" style={{"fill": "#db2777"}}>
    <text x="240" y="150" textAnchor="middle">in parallel</text>
    <text x="560" y="140">yes</text>
    <text x="330" y="352" textAnchor="middle">no → re-plan with cheaper options (loop)</text>
    <text x="660" y="195">approved</text>
  </g>
</svg></div>
<figcaption>Figure 8. TripMate as a graph: parallel branches, a conditional check, a loop back, and a human checkpoint.</figcaption>
</figure>

<h3>Why use a graph instead of one big agent?</h3>
<ul>
  <li><strong>Predictable:</strong> you can see and test every path, including the “over budget” path.</li>
  <li><strong>Faster:</strong> independent steps (flights and hotels) can run at the same time.</li>
  <li><strong>Safer:</strong> a human approval node sits exactly where money or risk is involved.</li>
  <li><strong>Easier to debug:</strong> when something goes wrong, you know which node failed.</li>
</ul>
<p>A node can be plain code, a single LLM call, a tool call, or a full agent with its own loop. Frameworks such as <strong>LangGraph</strong> are built around this idea. Some practitioners call “graph engineering” just a rebrand (a loop is a graph with one node), so treat the label as a useful lens rather than a brand-new science.</p>


<div className={styles["pillar-head"]} id="inference"><div className={styles["num"]} style={{"background": "var(--c-inference)"}}>6</div><h2>Inference Engineering</h2></div>
<div className={styles["oneliner"]} style={{"background": "#f2ecfe", "color": "#4c1d95"}}>Making the model actually run in production: fast, affordable and reliable, on real hardware, for many users at once.</div>

<p>“Inference” is the moment a trained model produces an answer. Inference engineering covers the whole path from model to production: GPUs, serving software such as vLLM, SGLang and TensorRT-LLM, and day-to-day operations. That scope is laid out in Philip Kiely&#x27;s book <a href="https://www.baseten.co/inference-engineering/" target="_blank" rel="noopener"><em>Inference Engineering</em></a> (Baseten, 2026). The <a href="https://newsletter.pragmaticengineer.com/p/what-is-inference-engineering" target="_blank" rel="noopener">Pragmatic Engineer</a> also has an overview.</p>

<p><strong>Analogy:</strong> the other five pillars decide <em>what</em> the employee does. Inference engineering is the office itself: rent, electricity and how many desks you need when 10,000 customers walk in at once.</p>

<figure className={styles["fig"]}>
<div className={styles["diagram"]} tabIndex={0} role="region" aria-label="Figure 9 diagram; scroll horizontally on small screens"><svg viewBox="0 0 720 300" role="img" aria-labelledby="f9t" aria-describedby="figure-9-description">
  <desc id="figure-9-description">Requests pass through a model router and batching to a GPU. Prefill processes the prompt; decoding generates output tokens that stream to the user. Quality, speed and cost must be evaluated together.</desc><title id="f9t">A request&#x27;s journey: router chooses a model, requests are batched, GPU does prefill and decode, tokens stream back; trade-off between quality, speed and cost</title>
  <defs><marker id="ar7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#7c3aed"></path></marker></defs>
  <g fontSize="12.5" textAnchor="middle">
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="5" y="40" width="96" height="60" rx="10" strokeWidth="2"></rect><text x="53" y="66" fontWeight="700">Requests</text><text className={styles["muted"]} x="53" y="84">many users</text>
    <rect className={styles["box"]} x="120" y="40" width="104" height="60" rx="10" stroke="#7c3aed" strokeWidth="2"></rect><text x="172" y="66" fontWeight="700">Router</text><text className={styles["muted"]} x="172" y="84">small or big?</text>
    <rect className={styles["box"]} x="243" y="40" width="104" height="60" rx="10" stroke="#7c3aed" strokeWidth="2"></rect><text x="295" y="66" fontWeight="700">Batching</text><text className={styles["muted"]} x="295" y="84">group requests</text>
    <rect x="366" y="25" width="190" height="90" rx="12" fill="#7c3aed"></rect><text x="461" y="50" fontWeight="700" style={{"fill": "#fff"}}>GPU</text>
    <text x="461" y="72" style={{"fill": "#ede9fe"}}>Prefill: read the prompt</text><text x="461" y="92" style={{"fill": "#ede9fe"}}>Decode: write token by token</text>
    <rect className={[styles["box"], styles["stroke"]].join(" ")} x="575" y="40" width="140" height="60" rx="10" strokeWidth="2"></rect><text x="645" y="66" fontWeight="700">Streamed answer</text><text className={styles["muted"]} x="645" y="84">words appear live</text>
  </g>
  <g stroke="#7c3aed" strokeWidth="2"><line x1="102" y1="70" x2="117" y2="70" markerEnd="url(#ar7)"></line><line x1="225" y1="70" x2="240" y2="70" markerEnd="url(#ar7)"></line><line x1="348" y1="70" x2="363" y2="70" markerEnd="url(#ar7)"></line><line x1="557" y1="70" x2="572" y2="70" markerEnd="url(#ar7)"></line></g>
  <polygon points="360,150 470,285 250,285" fill="#7c3aed" opacity=".1" stroke="#7c3aed" strokeWidth="2"></polygon>
  <g fontSize="14" fontWeight="700" textAnchor="middle" style={{"fill": "#7c3aed"}}>
    <text x="360" y="142" style={{"fill": "#7c3aed"}}>Quality</text><text x="230" y="298" style={{"fill": "#7c3aed"}}>Speed</text><text x="490" y="298" style={{"fill": "#7c3aed"}}>Cost</text>
  </g>
  <text className={styles["muted"]} x="360" y="248" textAnchor="middle" fontSize="12">every choice</text>
  <text className={styles["muted"]} x="360" y="264" textAnchor="middle" fontSize="12">moves this balance</text>
</svg></div>
<figcaption>Figure 9. Top: a request&#x27;s journey through a serving system. Bottom: the trade-off inference engineers manage.</figcaption>
</figure>

<h3>Common techniques, in plain words</h3>
<div className={styles["table-wrap"]} tabIndex={0} role="region" aria-label="Comparison table; scroll horizontally on small screens"><table><thead><tr><th scope="col">Technique</th><th scope="col">Plain-English meaning</th><th scope="col">Main benefit</th></tr></thead><tbody><tr><td><strong>Model routing</strong></td><td>Send easy questions to a small model and hard ones to a large model</td><td>Lower cost</td></tr><tr><td><strong>Batching</strong></td><td>Process many users&#x27; requests together on the same GPU</td><td>More users per GPU</td></tr><tr><td><strong>KV cache</strong></td><td>Keep intermediate results so the model doesn&#x27;t redo work for each new token</td><td>Faster generation</td></tr><tr><td><strong>Prompt caching</strong></td><td>Reuse work on a long, repeated prefix, such as the same system prompt each time</td><td>Lower cost and latency</td></tr><tr><td><strong>Quantization</strong></td><td>Store model numbers with less precision (for example 8-bit instead of 16-bit)</td><td>Less memory, often faster; can slightly reduce quality</td></tr><tr><td><strong>Speculative decoding</strong></td><td>A small model drafts several tokens; the big model checks them in one go</td><td>Faster output</td></tr><tr><td><strong>Streaming</strong></td><td>Show words as they&#x27;re generated instead of waiting for the full answer</td><td>Feels faster to users</td></tr></tbody></table></div>
<p><strong>Metrics to know:</strong> <em>time to first token</em> (how long before the first word appears), <em>tokens per second</em> (how fast the rest arrives), and <em>cost per request</em>.</p>
<p><strong>TripMate:</strong> the “understand request” step uses a small, cheap model. Planning uses a stronger model. The long system prompt is cached. Answers stream to the screen. These choices may reduce cost or latency, but must be measured against itinerary quality and tool-call correctness.</p>


<h2 id="together">How the six pillars fit together</h2>
<p>These disciplines overlap and support each other. The stack below is a learning aid, not a required dependency order or runtime architecture:</p>

<figure className={styles["fig"]}>
<div className={styles["diagram"]} tabIndex={0} role="region" aria-label="Figure 10 diagram; scroll horizontally on small screens"><svg viewBox="0 0 720 340" role="img" aria-labelledby="f10t" aria-describedby="figure-10-description">
  <desc id="figure-10-description">The conceptual stack lists prompt, context, memory, harness, graph and inference. Their questions are: what instructions, what information now, what persists, how actions are controlled, how steps coordinate and how models are served. The layout is not a required execution order.</desc><title id="f10t">Layered stack from inference at the bottom to prompt at the top</title>
  <g fontSize="14" fontWeight="700">
    <rect x="160" y="10" width="400" height="46" rx="8" fill="#4f46e5"></rect><text x="180" y="39" style={{"fill": "#fff"}}>Prompt</text><text x="540" y="39" textAnchor="end" fontWeight="400" fontSize="12.5" style={{"fill": "#e0e7ff"}}>What do I say?</text>
    <rect x="130" y="62" width="460" height="46" rx="8" fill="#0891b2"></rect><text x="150" y="91" style={{"fill": "#fff"}}>Context</text><text x="570" y="91" textAnchor="end" fontWeight="400" fontSize="12.5" style={{"fill": "#e0f7fb"}}>What does the model see right now?</text>
    <rect x="100" y="114" width="520" height="46" rx="8" fill="#059669"></rect><text x="120" y="143" style={{"fill": "#fff"}}>Memory</text><text x="600" y="143" textAnchor="end" fontWeight="400" fontSize="12.5" style={{"fill": "#e7f8f1"}}>What does it carry over time?</text>
    <rect x="70" y="166" width="580" height="46" rx="8" fill="#b45309"></rect><text x="90" y="195" style={{"fill": "#fff"}}>Harness</text><text x="630" y="195" textAnchor="end" fontWeight="400" fontSize="12.5" style={{"fill": "#fff7ed"}}>How does one agent act safely?</text>
    <rect x="40" y="218" width="640" height="46" rx="8" fill="#db2777"></rect><text x="60" y="247" style={{"fill": "#fff"}}>Graph</text><text x="660" y="247" textAnchor="end" fontWeight="400" fontSize="12.5" style={{"fill": "#fde7f1"}}>How do many steps and agents coordinate?</text>
    <rect x="10" y="270" width="700" height="46" rx="8" fill="#7c3aed"></rect><text x="30" y="299" style={{"fill": "#fff"}}>Inference</text><text x="690" y="299" textAnchor="end" fontWeight="400" fontSize="12.5" style={{"fill": "#ede9fe"}}>How does it all run fast and cheap?</text>
  </g>
</svg></div>
<figcaption>Figure 10. One way to picture the stack: from the words you write (top) to the hardware that runs them (bottom).</figcaption>
</figure>

<h3>One TripMate request, through all six pillars</h3>
<ol>
  <li><strong>Inference:</strong> the request is routed to a suitable model on a GPU server.</li>
  <li><strong>Graph:</strong> the workflow starts: understand → (flights ∥ hotels) → budget check → approval → book.</li>
  <li><strong>Harness:</strong> inside each node, the agent loop calls tools like <code>search_flights</code> and checks permissions before paying.</li>
  <li><strong>Memory:</strong> “customer is vegetarian, prefers beaches” is pulled from long-term memory.</li>
  <li><strong>Context:</strong> only the 3 best hotels, that memory and the latest flight results are placed in the window.</li>
  <li><strong>Prompt:</strong> clear instructions say “stay under ₹40,000, vegetarian options only, answer as a day-by-day table.”</li>
</ol>
<p>The investment each pillar needs depends on the product. A one-off itinerary generator may need no persistent memory. A booking assistant needs controlled tool execution and approval. A hosted model provider may operate the GPUs while your team measures end-to-end cost and latency.</p>

<div className={styles["callout"]}><strong>An honest note on the names</strong>Prompt and context engineering are widely used terms. “Harness”, “graph” and “memory” engineering are newer labels (2025–2026), and people still disagree about where one ends and the next begins. Some treat prompt engineering as part of context engineering, and context engineering as part of harness engineering. The labels will keep shifting. The underlying problems won&#x27;t.</div>


<h2 id="cheatsheet">Cheat sheet &amp; learning roadmap</h2>
<div className={styles["table-wrap"]} tabIndex={0} role="region" aria-label="Comparison table; scroll horizontally on small screens"><table><thead><tr><th scope="col">Pillar</th><th scope="col">Core question</th><th scope="col">Typical tools / ideas</th><th scope="col">Start by…</th></tr></thead><tbody><tr><td><span className={styles["tag"]} style={{"background": "var(--c-prompt)"}}>Prompt</span></td><td>How do I instruct the model?</td><td>System prompts, few-shot examples, output formats</td><td>Rewriting one vague prompt with all six building blocks</td></tr><tr><td><span className={styles["tag"]} style={{"background": "var(--c-context)"}}>Context</span></td><td>What should it see now?</td><td>RAG, embeddings, vector databases, summarisation</td><td>Building a “chat with your PDF” demo</td></tr><tr><td><span className={styles["tag"]} style={{"background": "var(--c-memory)"}}>Memory</span></td><td>What should it remember later?</td><td>Profiles, vector stores, memory write/retrieve policies</td><td>Saving 3 user preferences and reloading them in a new chat</td></tr><tr><td><span className={styles["tag"]} style={{"background": "var(--c-harness)"}}>Harness</span></td><td>How does it act safely?</td><td>Tool calling, agent loops, permissions, logging, evals</td><td>Writing a loop where a model can call one tool (e.g. weather)</td></tr><tr><td><span className={styles["tag"]} style={{"background": "var(--c-graph)"}}>Graph</span></td><td>How do steps coordinate?</td><td>LangGraph, state machines, human-in-the-loop</td><td>Drawing your workflow on paper as boxes and arrows first</td></tr><tr><td><span className={styles["tag"]} style={{"background": "var(--c-inference)"}}>Inference</span></td><td>How does it run fast and cheap?</td><td>vLLM, SGLang, TensorRT-LLM, caching, quantization</td><td>Measuring time-to-first-token and cost for your app</td></tr></tbody></table></div>

<p><strong>Suggested order for beginners:</strong> Prompt → Context → Harness → Memory → Graph → Inference. This is a suggested learning path, not a deployment checklist. Start with a small prototype, then add the capabilities your product needs and evaluate its behavior before release.</p>


<h2 id="glossary">Glossary</h2>
<ul>
  <li><strong>LLM (Large Language Model):</strong> an AI model trained on large amounts of text to predict and generate text.</li>
  <li><strong>Token:</strong> a small chunk of text (word or part of a word) the model reads and writes.</li>
  <li><strong>Context window:</strong> the maximum amount of text the model can consider at once.</li>
  <li><strong>RAG:</strong> Retrieval-Augmented Generation. Search your data first, then let the model answer using what was found.</li>
  <li><strong>Embedding / vector database:</strong> a way to turn text into numbers so you can find text with similar meaning.</li>
  <li><strong>Agent:</strong> a model running in a loop that can use tools to finish a multi-step goal.</li>
  <li><strong>Tool (function) calling:</strong> the model asks the software to run a specific function, such as searching flights.</li>
  <li><strong>Human-in-the-loop:</strong> a step where a person reviews or approves before the AI continues.</li>
  <li><strong>Latency:</strong> how long a response takes.</li>
  <li><strong>GPU:</strong> the specialised chip most LLMs run on.</li>
</ul>

<h2>Final thought</h2>
<p>The model is just the start. The products people trust are the ones where someone carefully engineered the <strong>words</strong> (prompt), the <strong>information</strong> (context), the <strong>experience over time</strong> (memory), the <strong>actions</strong> (harness), the <strong>workflow</strong> (graph) and the <strong>machinery</strong> (inference). Build something small with each, measure where it fails, and use those findings to guide the next improvement.</p>

<h2 id="references">References &amp; further reading</h2>
<ol className={styles["refs"]}>
  <li>OpenAI, “Reasoning best practices”: <a href="https://developers.openai.com/api/docs/guides/reasoning-best-practices">developers.openai.com</a></li>
  <li>Simon Willison, “Context engineering” (June 27, 2025): <a href="https://simonwillison.net/2025/Jun/27/context-engineering/" target="_blank" rel="noopener">simonwillison.net</a></li>
  <li>Anthropic, “Effective context engineering for AI agents”: <a href="https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents" target="_blank" rel="noopener">anthropic.com</a></li>
  <li>“Memory for Autonomous LLM Agents: Mechanisms, Evaluation, and Emerging Frontiers” (2026): <a href="https://arxiv.org/abs/2603.07670" target="_blank" rel="noopener">arXiv:2603.07670</a></li>
  <li>“From Storage to Experience: A Survey on the Evolution of LLM Agent Memory Mechanisms” (2026): <a href="https://arxiv.org/abs/2605.06716" target="_blank" rel="noopener">arXiv:2605.06716</a></li>
  <li>“Harness Engineering: Anatomy, Architecture, and Evolution of Coding Agents” (2026): <a href="https://arxiv.org/abs/2609.00006" target="_blank" rel="noopener">arXiv:2609.00006</a></li>
  <li>“What makes a harness a harness” (2026): <a href="https://arxiv.org/abs/2606.10106" target="_blank" rel="noopener">arXiv:2606.10106</a></li>
  <li>DigitalOcean, “What Is Harness Engineering?”: <a href="https://www.digitalocean.com/resources/articles/what-is-harness-engineering" target="_blank" rel="noopener">digitalocean.com</a></li>
  <li>LangChain, “3 years of graph engineering with LangGraph”: <a href="https://www.langchain.com/blog/3-years-of-graph-engineering-with-langgraph" target="_blank" rel="noopener">langchain.com</a></li>
  <li>DataCamp, “Graph Engineering guide”: <a href="https://www.datacamp.com/tutorial/graph-engineering-guide" target="_blank" rel="noopener">datacamp.com</a></li>
  <li>Philip Kiely, <em>Inference Engineering</em> (Baseten, 2026): <a href="https://www.baseten.co/inference-engineering/" target="_blank" rel="noopener">baseten.co</a></li>
  <li>The Pragmatic Engineer, “What is inference engineering?”: <a href="https://newsletter.pragmaticengineer.com/p/what-is-inference-engineering" target="_blank" rel="noopener">newsletter.pragmaticengineer.com</a></li>
</ol>

<footer>
  <p>Written by <strong>Bhaiya Singh</strong> · <a href="https://www.bhaiyasingh.com/">bhaiyasingh.com</a></p>
  <p>All diagrams in this article are original illustrations. Feel free to share with attribution.</p>
</footer>

    </article>
  );
}
