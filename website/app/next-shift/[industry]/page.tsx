import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findIndustry, industries, industryPath, posterPath } from "../../lib/next-shift";
import { ReadinessBadge, SourceLinks } from "../Evidence";
import PageTop from "../PageTop";
import styles from "../next-shift.module.css";
import TaskLink from "../TaskLink";

type Props = { params: Promise<{ industry: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => industries.map(({ slug }) => ({ industry: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const industry = findIndustry((await params).industry);
  if (!industry) return {};
  const title = `${industry.name}: ${industry.headline}`;
  const description = `${industry.today} See the same place on the next shift, with robots: ${industry.tasks.map((t) => t.title.toLowerCase()).join(", ")}.`;
  const image = posterPath(industry.slug, "both");
  return {
    title: `${industry.name} on the next shift`,
    description,
    alternates: { canonical: industryPath(industry.slug) },
    openGraph: { title, description, url: industryPath(industry.slug), images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function IndustryPage({ params }: Props) {
  const industry = findIndustry((await params).industry);
  if (!industry) notFound();
  const at = industries.indexOf(industry), next = industries[(at + 1) % industries.length];
  return (
    <>
      <PageTop />
      <div className="section-wrap">
        <section className={styles.lead}>
          <h2>{industry.headline}</h2>
          <p>{industry.today}</p>
          <p>{industry.intro} <SourceLinks sources={industry.sources} /></p>
        </section>
        {industry.tasks.map((task) => (
          <section className={styles.task} key={task.key}>
            <div className={styles.taskHead}>
              <h2>{task.title}</h2>
              <ReadinessBadge value={task.readiness} />
              <TaskLink className={styles.show} slug={industry.slug} task={task.key}>Show in 3D</TaskLink>
            </div>
            <dl>
              <div><dt>By hand today</dt><dd>{task.today}</dd></div>
              <div><dt>By machine next</dt><dd>{task.next}</dd></div>
              <div><dt>Stays with people</dt><dd>{task.people}</dd></div>
              <div><dt>Where it stands</dt><dd>{task.evidence} <SourceLinks sources={task.sources} /></dd></div>
            </dl>
          </section>
        ))}
        <nav className={styles.onward} aria-label="More workplaces">
          <Link href="/next-shift">All nine workplaces</Link>
          <Link href={industryPath(next.slug)}>Next: {next.name}</Link>
        </nav>
      </div>
    </>
  );
}
