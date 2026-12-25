import { readinessLabels, type Readiness, type Source } from "../lib/next-shift";
import styles from "./next-shift.module.css";

export function ReadinessBadge({ value }: { value: Readiness }) {
  return <span className={`${styles.badge} ${styles[value]}`}>{readinessLabels[value]}</span>;
}

export function SourceLinks({ sources }: { sources: Source[] }) {
  return sources.map((source, index) => (
    <span key={source.href}>{index > 0 && ", "}<a className={styles.source} href={source.href} target="_blank" rel="noreferrer">{source.label}</a></span>
  ));
}
