// The background loop (scripts/voiceover/music.py). Web Audio repeats it without the short gap that an
// <audio> element leaves. Any stretch of LOOP seconds inside the file repeats cleanly.
const LOOP = 160 / 3, FROM = 0.25;
/** About 17 dB below the voice. */
const LEVEL = 0.17;

let context: AudioContext | null = null;
let gain: GainNode | null = null;
let loading = false;
let wanted = false;

function prepare() {
  if (context) return;
  try { context = new AudioContext(); } catch { return; }
  gain = context.createGain();
  gain.gain.value = 0;
  gain.connect(context.destination);
}

/** Call from a click, tap or key press: Safari lets a page make sound only from there. */
export function allowMusic() {
  if (context && !wanted) return;
  prepare();
  context?.resume().catch(() => {});
}

export function setMusic(on: boolean) {
  if (on === wanted) return;
  wanted = on;
  if (on) prepare();
  if (!context || !gain) return;
  if (on) { context.resume().catch(() => {}); start(); }
  gain.gain.cancelScheduledValues(context.currentTime);
  gain.gain.setTargetAtTime(on ? LEVEL : 0, context.currentTime, on ? 0.9 : 0.25);
  if (!on) setTimeout(() => { if (!wanted) context?.suspend().catch(() => {}); }, 1500);
}

/** Loaded the first time it is wanted. Without it, the voice goes on alone. */
async function start() {
  if (loading || !context || !gain) return;
  loading = true;
  try {
    const response = await fetch("/next-shift/music.mp3");
    if (!response.ok) throw new Error();
    const source = context.createBufferSource();
    source.buffer = await context.decodeAudioData(await response.arrayBuffer());
    Object.assign(source, { loop: true, loopStart: FROM, loopEnd: FROM + LOOP });
    source.connect(gain);
    source.start(0, FROM);
  } catch { loading = false; }
}
