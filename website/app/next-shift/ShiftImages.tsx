import Image from "next/image";
import { posterPath } from "../lib/next-shift";
import styles from "./next-shift.module.css";

/** Both shifts of one workplace as stills, cut at --split (0 to 1) by CSS. */
export default function ShiftImages({ slug, name, sizes, priority = false }: { slug: string; name: string; sizes: string; priority?: boolean }) {
  return (
    <>
      <Image className={styles.still} src={posterPath(slug, "next")} alt={`${name}, next shift: robots do the repeated work in the evening while people supervise.`} fill sizes={sizes} priority={priority} />
      <Image className={`${styles.still} ${styles.stillDay}`} src={posterPath(slug, "day")} alt={`${name}, day shift: people do the same work by hand.`} fill sizes={sizes} priority={priority} />
    </>
  );
}
