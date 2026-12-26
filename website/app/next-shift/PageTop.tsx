import styles from "./next-shift.module.css";

/**
 * After a link, Next.js scrolls to where the new page's own content starts. Here that is below the
 * stage, which belongs to the layout, so visitors landed on the text and missed the scene. This
 * invisible first element puts the start of the page's content at the top of the document.
 */
export default function PageTop() {
  return <span className={styles.pageTop} aria-hidden="true" />;
}
