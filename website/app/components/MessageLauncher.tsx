"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import ContactForm from "./ContactForm";
import { localArticles } from "../lib/articles";
import styles from "./engagement.module.css";

export default function MessageLauncher() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const article = localArticles.find((entry) => entry.url === pathname);
  return (
    <>
      <button type="button" className={styles.launcher} onClick={() => dialog.current?.showModal()} aria-haspopup="dialog" aria-controls="message-dialog">
        <span aria-hidden="true">✉</span> Message Bhaiya
      </button>
      <dialog ref={dialog} id="message-dialog" className={styles.dialog} aria-labelledby="message-title" aria-describedby="message-description">
        <div className={styles.dialogHeading}>
          <h2 id="message-title">Let’s talk.</h2>
          <button type="button" aria-label="Close message" onClick={() => dialog.current?.close()}>×</button>
        </div>
        <p id="message-description">Have a question or something to build together? Leave me a private message. I’ll reply by email when I can.</p>
        <ContactForm key={pathname} article={article?.url.split("/").pop()} chooseKind />
      </dialog>
    </>
  );
}
