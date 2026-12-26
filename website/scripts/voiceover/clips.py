"""Shared by the voiceover scripts: the words, the clean-up of a recording, and the timing file."""
import difflib, hashlib, json, re, subprocess
from pathlib import Path

import numpy as np
import soundfile as sf

SITE = Path(__file__).resolve().parents[2]
VOICE, CUES = SITE / "public/next-shift/voice", SITE / "app/lib/next-shift-voice.json"
GAP, LOUDNESS = 0.5, 0.085


def script():
    """[(clip name, lines)] in page order."""
    code = "import('./app/lib/next-shift-narration.ts').then((m) => console.log(JSON.stringify(m.narration)))"
    words = json.loads(subprocess.run(["node", "-e", code], cwd=SITE, capture_output=True, text=True, check=True).stdout)
    return [(f"{place}-{key}", lines) for place, clips in words.items() for key, lines in clips.items()]


def digest(lines):
    return hashlib.sha256("\n".join(lines).encode()).hexdigest()[:10]


def trim(wave, rate):
    wave = np.asarray(wave, dtype=np.float32)
    loud = np.flatnonzero(np.abs(wave) > max(0.01, 0.03 * np.abs(wave).max()))
    pad = int(rate * 0.05)
    cut = wave[max(0, loud[0] - pad): loud[-1] + pad * 3].copy()
    fade = min(pad // 2, len(cut) // 2)
    cut[:fade] *= np.linspace(0, 1, fade); cut[-fade:] *= np.linspace(1, 0, fade)
    return cut


def save(folder, name, lines, waves, rate, speaker):
    """Joins one clip's lines at an even level, writes the MP3 and returns its cue."""
    parts, starts, at = [], [], 0.0
    for wave in waves:
        wave = trim(wave, rate)
        wave = wave / np.sqrt(np.mean(wave[np.abs(wave) > 0.05 * np.abs(wave).max()] ** 2))
        starts.append(round(at, 2))
        parts += [wave, np.zeros(int(rate * GAP), dtype=np.float32)]
        at += len(wave) / rate + GAP
    full = np.tanh(np.concatenate(parts) * LOUDNESS / 0.95) * 0.95
    folder.mkdir(parents=True, exist_ok=True)
    target = folder / f"{name}.mp3"
    sf.write(target, full, rate, format="MP3", subtype="MPEG_LAYER_III", bitrate_mode="CONSTANT", compression_level=0.75)
    version = hashlib.sha256(target.read_bytes()).hexdigest()[:10]
    return {"hash": digest(lines), "version": version, "speaker": speaker, "starts": starts, "length": round(len(full) / rate, 2)}


def words(text):
    return re.findall(r"[a-z0-9]+", text.lower().replace("-", " ").replace("'", ""))


SMALL = {w: str(i) for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve".split())}


def differences(want, got):
    text = lambda t: re.sub(r"\byou('|’)?re\b", "your", t.lower())  # they sound the same
    want, got = text(want), text(got)
    plain = lambda text: [SMALL.get(w, w) for w in words(text.replace("one hundred thousand", "100000").replace("100,000", "100000"))]
    a, b = plain(want), plain(got)
    match = difflib.SequenceMatcher(None, a, b, autojunk=False)
    return [(" ".join(a[i:j]), " ".join(b[k:m])) for op, i, j, k, m in match.get_opcodes() if op != "equal"]


def listener():
    from faster_whisper import WhisperModel
    model = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=6)

    def hear(wave, rate):
        at_16k = np.interp(np.arange(0, len(wave), rate / 16000), np.arange(len(wave)), wave).astype("float32")
        return list(model.transcribe(at_16k, beam_size=2, word_timestamps=True)[0])
    return hear
