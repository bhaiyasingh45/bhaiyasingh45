"""Record the narration in a stock voice (ADR 0029). The site uses the owner's voice instead: see clone.py.

Usage: python generate.py MODEL_DIR [--all]   Records changed clips only, unless --all is given.
"""
import json, sys
from pathlib import Path

from kokoro_onnx import Kokoro

from clips import CUES, VOICE, digest, save, script

models = Path(sys.argv[1])
kokoro = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
cues = json.loads(CUES.read_text()) if CUES.exists() else {}
for name, lines in script():
    if "--all" not in sys.argv and cues.get(name, {}).get("hash") == digest(lines): continue
    made = [kokoro.create(line, voice="af_heart", speed=0.96, lang="en-us") for line in lines]
    cues[name] = save(VOICE, name, lines, [wave for wave, _ in made], made[0][1], "stock")
    print(name, cues[name]["length"], "s", flush=True)
CUES.write_text(json.dumps(cues, indent=1) + "\n")
