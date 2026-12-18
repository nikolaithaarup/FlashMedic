
"""Replace only the first four seconds of staged narration; keep cue times."""
import argparse, json, math, shutil, subprocess
from pathlib import Path
from stageNarrationLeadIn import duration, read_pcm, sha

def correlation(a, b):
    return sum(x*y for x,y in zip(a,b))/math.sqrt(sum(x*x for x in a)*sum(y*y for y in b))

def run(ffmpeg, source, out, wide, tall):
    if out.exists():
        raise ValueError("Choose a new staging folder.")
    if any(abs(duration(ffmpeg, p)-4) > .02 for p in (wide,tall)):
        raise ValueError("Opening video must be exactly four seconds; otherwise cues require a new clock.")
    if correlation(read_pcm(ffmpeg,wide,3.98),read_pcm(ffmpeg,tall,3.98)) < .98:
        raise ValueError("Landscape and portrait must share the same audio.")
    out.mkdir()
    sheets={}
    for file in ("timelines.json","ekg-timelines.json"):
        if (source/file).is_file():
            sheets[file]=json.loads((source/file).read_text(encoding="utf-8-sig"))
    clips={}
    for manifest in sheets.values():
        for key, entry in manifest["lessons"].items():
            if key in clips:
                raise ValueError(f"Duplicate track: {key}")
            clips[key]=entry
    if (source/"cardiac-cycle-opening.mp3").is_file():
        clips["cardiac-cycle-opening"]=None
    jingle=read_pcm(ffmpeg,wide,3.98)
    for key, entry in clips.items():
        old=source/(key+".mp3")
        new=out/old.name
        if entry and sha(old)!=entry["sha256"]:
            raise ValueError(f"Audio did not match existing timeline: {key}")
        subprocess.run([ffmpeg,"-nostdin","-v","error","-i",str(wide),"-i",str(old),
            "-filter_complex","[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=duration=4,asetpts=PTS-STARTPTS[intro];"
            "[1:a]aresample=44100,aformat=channel_layouts=stereo,atrim=start=4,asetpts=PTS-STARTPTS[voice];"
            "[intro][voice]concat=n=2:v=0:a=1[a]","-map","[a]","-c:a","libmp3lame","-b:a","192k",str(new)],check=True)
        a=read_pcm(ffmpeg,old,12)
        b=read_pcm(ffmpeg,new,12)
        if correlation(jingle,b[:len(jingle)]) < .98 or correlation(a[80000:],b[80000:]) < .97:
            raise ValueError(f"Unexpected audio or timing shift: {key}")
        d=duration(ffmpeg,new)
        if abs(d-duration(ffmpeg,old)) > .04:
            raise ValueError(f"Playback length shifted: {key}")
        if entry:
            entry["sha256"]=sha(new)
            entry["duration"]=d
    for size, src in (("16x9",wide),("9x16",tall)):
        subprocess.run([ffmpeg,"-nostdin","-v","error","-i",str(src),"-map","0:v:0","-an","-c","copy",
                        "-movflags","+faststart",str(out/f"FlashMedic-Surge-{size}.mp4")],check=True)
    for filename,sheet in sheets.items():
        (out/filename).write_text(json.dumps(sheet,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(f"Verified Surge audio, unchanged voice timing, and new hashes for {len(clips)} staged tracks.")

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("source","out","wide","tall"):
        p.add_argument(name,type=Path)
    p.add_argument("--ffmpeg",default="ffmpeg")
    ns=p.parse_args()
    run(ns.ffmpeg,ns.source,ns.out,ns.wide,ns.tall)
