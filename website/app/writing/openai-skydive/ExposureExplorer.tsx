"use client";

import { useState } from "react";
import { exposures } from "./exposure";
import styles from "./article.module.css";

export default function ExposureExplorer() {
  const [selected, setSelected] = useState<string>(exposures[0].id);
  const item = exposures.find((entry) => entry.id === selected)!;
  return <div className={styles.explorer}>
    <p id="exposure-label"><strong>Explore a business category</strong></p>
    <div className={styles.choices} role="group" aria-labelledby="exposure-label">
      {exposures.map((entry) => <button key={entry.id} type="button" aria-pressed={selected === entry.id} aria-controls="exposure-result" onClick={() => setSelected(entry.id)}>{entry.name}</button>)}
    </div>
    <div id="exposure-result" className={styles.result} aria-live="polite" aria-atomic="true">
      <p className={styles.pressure}>{item.pressure}</p>
      <h3>{item.name}</h3><p>{item.why}</p><h4>Where to build value</h4><p>{item.response}</p>
    </div>
    <p className={styles.note}>Editorial assessment, not a measured risk score or a prediction of any company’s failure. Full category notes are available below.</p>
  </div>;
}
