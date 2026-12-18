
import argparse, array, hashlib, json, math, shutil, subprocess
from pathlib import Path

def read_pcm(ffmpeg, path, seconds):
    data = subprocess.check_output([ffmpeg, "-nostdin", "-v", "error", "-i", str(path),
        "-t", str(seconds), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
    return array.array("h", data)

def onset(samples):
    for i in range(0, len(samples)-320, 320):
        if sum(x*x for x in samples[i:i+320]) > 320 * 184**2:
            return i / 16000
    return None

def duration(ffmpeg, path):
    import re
    # Match the MP3 container duration used by the browser.
    run = subprocess.run([ffmpeg, "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    hh, mm, ss = re.search(r"Duration: (\d+):(\d+):([\d.]+)", run.stderr).groups()
    return int(hh)*3600 + int(mm)*60 + float(ss)

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def encode(ffmpeg, original, output, lead, jingle):
    args = [ffmpeg, "-nostdin", "-v", "error", "-y", "-i", str(original)]
    if jingle:
        args += ["-i", str(jingle), "-filter_complex",
            f"[1:a]aresample=44100,aformat=channel_layouts=mono,apad,atrim=duration={lead/1000}[intro];"
            "[0:a]aresample=44100,aformat=channel_layouts=mono[voice];[intro][voice]concat=n=2:v=0:a=1[a]",
            "-map", "[a]"]
    else:
        args += ["-af", f"adelay={lead}:all=1"]
    subprocess.run(args + ["-c:a", "libmp3lame", "-b:a", "192k", str(output)], check=True)

def run(source, staged, ffmpeg, onset_ms, guided_heart_ms, jingle):
    if staged.exists() or source.resolve() == staged.resolve():
        raise ValueError("Choose a new staging folder; do not overwrite originals.")
    shutil.copytree(source, staged)
    manifest_path = staged / "timelines.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    report = []
    for stem, timeline in manifest["lessons"].items():
        if stem == "fra-impuls-til-hjerteslag":
            continue # The original pilot already has its own lead-in and hard-coded timing.
        original = source / (stem + ".mp3")
        output = staged / original.name
        if not original.is_file() or sha(original) != timeline["sha256"]:
            raise ValueError("Source MP3 does not match timing: " + stem)
        before = read_pcm(ffmpeg, original, 3)
        opening = onset(before)
        if opening is None or opening >= onset_ms / 1000:
            report.append((stem, opening, 0))
            continue
        lead = onset_ms - int(round(opening * 1000))
        encode(ffmpeg, original, output, lead, jingle)
        after = read_pcm(ffmpeg, output, 3 + lead/1000)
        new_opening = onset(after[lead*16:])
        if new_opening is not None:
            new_opening += lead/1000
        if new_opening is None or abs(new_opening - (opening + lead/1000)) > .05:
            raise ValueError("Unexpected change at audio onset: " + stem)
        offset = lead*16
        b, a = before[:16000], after[offset:offset+16000]
        corr = sum(x*y for x,y in zip(a,b)) / math.sqrt(sum(x*x for x in a)*sum(y*y for y in b))
        if corr < .94:
            raise ValueError("Opening waveform changed unexpectedly: " + stem)
        old_duration, new_duration = duration(ffmpeg, original), duration(ffmpeg, output)
        if abs(new_duration - old_duration - lead/1000) > .06:
            raise ValueError("Unexpected duration change: " + stem)
        timeline["sha256"] = sha(output)
        timeline["duration"] = new_duration
        for cue in [*timeline["cues"], *(timeline.get("captions") or [])]:
            cue["start"] = round(cue["start"] + lead/1000, 4)
            if "end" in cue:
                cue["end"] = min(new_duration, round(cue["end"] + lead/1000, 4))
        report.append((stem, opening, lead))
    if guided_heart_ms:
        original = source / "fra-impuls-til-hjerteslag.mp3"
        output = staged / "cardiac-cycle-opening.mp3"
        before = read_pcm(ffmpeg, original, 3)
        encode(ffmpeg, original, output, guided_heart_ms, jingle)
        after = read_pcm(ffmpeg, output, 3 + guided_heart_ms/1000)
        if abs(onset(after[guided_heart_ms*16:]) - onset(before)) > .05:
            raise ValueError("Unexpected guided heart opening")
        if abs(duration(ffmpeg, output) - duration(ffmpeg, original) - guided_heart_ms/1000) > .06:
            raise ValueError("Unexpected guided heart duration")
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Stage private MP3 copies with a short opening lead-in; shift cues, not the originals.")
    parser.add_argument("source", type=Path)
    parser.add_argument("staged", type=Path)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    parser.add_argument("--onset-ms", type=int, default=750)
    parser.add_argument("--guided-heart-ms", type=int, default=0,
        help="Create a separate guided-heart clip; must match the player's clock offset.")
    parser.add_argument("--jingle", type=Path, help="Four-second audio source for the opening.")
    opts = parser.parse_args()
    run(opts.source, opts.staged, opts.ffmpeg, opts.onset_ms, opts.guided_heart_ms, opts.jingle)
