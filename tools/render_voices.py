"""Records every spoken line with Piper (free, offline text to speech).

    node tools/voicelines.mjs > /tmp/lines.json
    python3 tools/render_voices.py /tmp/lines.json /path/to/voices

Needs: pip install piper-tts numpy, and ffmpeg with libmp3lame.
Voices (from github.com/rhasspy/piper/releases/tag/v0.0.2):
  en-gb-southern_english_female-low, en-gb-alan-low, en-us-libritts-high
  (libritts is run with espeak voice en-gb-x-rp so names and vowels come out British).
Writes audio/<file>.mp3 for each line, audio/knocks.mp3, audio/silence.mp3 and src/audio-manifest.js.
Lines whose mp3 already exists are skipped, so re-running after a script edit only records what changed.
"""
import json, os, subprocess, sys, wave, io
import numpy as np
from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig

LINES, VOICES = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio')
os.makedirs(OUT, exist_ok=True)
SR = 22050

# Who plays whom. length_scale above 1 is slower.
CAST = {
    'narrator': ('voice-en-gb-southern_english_female-low/en-gb-southern_english_female-low.onnx', None, 1.40),
    'you':      ('libritts.onnx', 312, 1.36),
    'honoria':  ('libritts.onnx', 768, 1.38),
    'clara':    ('libritts.onnx', 558, 1.32),
    'hartley':  ('voice-en-gb-alan-low/en-gb-alan-low.onnx', None, 1.18),
    'rowe':     ('libritts.onnx', 750, 1.25),
    'gideon':   ('libritts.onnx', 66, 1.17),
    'varley':   ('libritts.onnx', 342, 1.1),
}

_loaded = {}
def voice(path):
    if path not in _loaded:
        _loaded[path] = PiperVoice.load(os.path.join(VOICES, path))
    return _loaded[path]

def resample(x, sr):
    if sr == SR: return x
    n = int(round(len(x) * SR / sr))
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)

def level(x, target_db=-19.0):
    """Even out loudness across voices, without clipping."""
    act = x[np.abs(x) > 0.02]
    rms = np.sqrt((act ** 2).mean()) if len(act) else 1e-3
    x = x * (10 ** (target_db / 20) / rms)
    peak = np.abs(x).max()
    return x * (0.97 / peak) if peak > 0.97 else x

def trim(x, pad=0.12):
    idx = np.where(np.abs(x) > 0.01)[0]
    if not len(idx): return x
    a, b = max(0, idx[0] - int(0.03 * SR)), min(len(x), idx[-1] + int(pad * SR))
    return x[a:b]

def to_mp3(x, path):
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-codec:a', 'libmp3lame', '-b:a', '40k', path], input=pcm, check=True)

def render(item):
    path, sid, ls = CAST[item['speaker']]
    v = voice(path)
    cfg = SynthesisConfig(speaker_id=sid, length_scale=ls, noise_scale=0.6, noise_w_scale=0.8)
    chunks = list(v.synthesize(item['say'], cfg))
    sr = chunks[0].sample_rate
    gap = np.zeros(int(0.45 * sr), np.float32)
    parts = []
    for c in chunks:
        parts += [c.audio_float_array, gap]
    return level(trim(resample(np.concatenate(parts[:-1]), sr)))

def knocks(n=11, every=0.62):
    rng = np.random.default_rng(7)
    out = np.zeros(int((n * every + 0.6) * SR), np.float32)
    for i in range(n):
        t = np.arange(int(0.16 * SR)) / SR
        body = np.sin(2 * np.pi * (165 + rng.uniform(-6, 6)) * t) * np.exp(-t * 38)
        click = rng.normal(0, 1, len(t)) * np.exp(-t * 160) * 0.5
        k = (body + click) * (0.9 + rng.uniform(-0.05, 0.05))
        s = int((0.25 + i * every + rng.uniform(-0.015, 0.015)) * SR)
        out[s:s + len(k)] += k
    return out * (0.8 / np.abs(out).max())

def main():
    items = json.load(open(LINES))
    for i, it in enumerate(items):
        dest = os.path.join(OUT, it['file'])
        if os.path.exists(dest): continue
        to_mp3(render(it), dest)
        print(f'{i + 1}/{len(items)} {it["file"]}', flush=True)
    to_mp3(knocks(), os.path.join(OUT, 'knocks.mp3'))
    to_mp3(np.zeros(int(0.15 * SR), np.float32), os.path.join(OUT, 'silence.mp3'))
    keep = {it['file'] for it in items} | {'knocks.mp3', 'silence.mp3'}
    for f in os.listdir(OUT):
        if f.endswith('.mp3') and f not in keep: os.remove(os.path.join(OUT, f))
    # Real listening time per line, for the path walker (tools/walk.mjs).
    durs = {}
    for it in items:
        out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                              os.path.join(OUT, it['file'])], capture_output=True, text=True, check=True).stdout
        durs[it['key']] = round(float(out), 2)
    with open(os.path.join(ROOT, 'tools', 'line-seconds.json'), 'w') as fh:
        json.dump(durs, fh, ensure_ascii=False, indent=0)
    manifest = {it['key']: it['file'] for it in items}
    with open(os.path.join(ROOT, 'src', 'audio-manifest.js'), 'w') as fh:
        fh.write('/* Made by tools/render_voices.py: which recording plays each line. */\n')
        fh.write('window.AUDIO = ' + json.dumps(manifest, ensure_ascii=False, indent=0) + ';\n')

if __name__ == '__main__':
    main()
