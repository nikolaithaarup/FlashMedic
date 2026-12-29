#!/usr/bin/env python3
"""Offline staging only. No provider calls, remote publication or runtime writes."""
from __future__ import annotations

import argparse
import array
import hashlib
import json
import math
import re
import subprocess
from dataclasses import dataclass
from pathlib import Path
from typing import Any

RATE = 44_100
BYTE_RATE = RATE * 2
LEAD_SAMPLES = round(.75 * RATE)
TAIL_SAMPLES = round(.25 * RATE)
JOIN_SAMPLES = round(.12 * RATE)
MP3_FRAME_SAMPLES = 1152  # MPEG-1 Layer III at the fixed 44.1 kHz output rate.
# ElevenLabs's recorded word alignment is quantized in 40 ms frames. Actual
# provider outputs carry a final 80 ms overhang relative to decoded MP3 PCM.
# Permit at most two frames plus 1ms rounding, only on the last word end.
# Every other timestamp and every start must fit decoded media.
FINAL_END_OVERHANG = .081
DURATION_TOLERANCE = .06
REVIEWED_MANIFEST_SHA256 = "b19e8481fdee65cd32f71937ccd31c35728e4f1e8dc4fbdca64e173d9175e267"
SAFE = re.compile(r"^[a-z0-9][a-z0-9-]*$")
SHA = re.compile(r"^[a-f0-9]{64}$")
HOLD = {"pharm-thiamin/pharm-thiamin-urgent":
        "Local clinical clarification of thiamin versus emergency hypoglycaemia treatment order pending."}


class Held(ValueError):
    """Clip cannot be composed without additional evidence."""


def must(condition: bool, message: str) -> None:
    if not condition:
        raise Held(message)


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8") as file:
        json.dump(value, file, ensure_ascii=False, indent=2)
        file.write("\n")


def finite(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def probe(path: Path) -> float:
    p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", str(path)], capture_output=True, check=True, text=True)
    seconds = float(p.stdout.strip())
    must(finite(seconds) and seconds > 0, "Invalid measured media duration")
    return seconds


def decode(path: Path) -> bytes:
    data = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-threads", "1",
                           "-i", str(path), "-map", "0:a:0", "-ac", "1", "-ar", str(RATE),
                           "-f", "s16le", "-"], capture_output=True, check=True).stdout
    must(len(data) >= BYTE_RATE // 10 and len(data) % 2 == 0, "No usable decoded PCM")
    return data


def seconds(samples: int) -> float:
    return samples / RATE


def silence(samples: int) -> bytes:
    return bytes(samples * 2)


def samples(data: bytes) -> int:
    return len(data) // 2


def relative_safe(root: Path, raw: str, expected: str) -> Path:
    must(raw == expected, "Unexpected source path")
    path = root / raw
    must(path.resolve().is_relative_to(root.resolve()), "Source path escapes input directory")
    must(path.is_file() and not path.is_symlink(), "Source clip missing or symlinked")
    return path


def validated_plan(manifest: dict, plan: list[dict]) -> list[dict]:
    must(manifest.get("version") == 1 and manifest.get("language") == "da-DK",
         "Unsupported reviewed manuscript manifest")
    expected = []
    seen = set()
    for lesson in manifest["lessons"]:
        lid, cat = lesson["id"], lesson["category"]
        must(SAFE.fullmatch(lid) is not None and cat in ("pharmacology", "vgas", "regning"),
             "Unexpected lesson/category")
        for kind in ("steps", "assessment"):
            for cue in lesson[kind]:
                sid = cue["stepId"]
                id_ = f"{lid}/{sid}"
                must(SAFE.fullmatch(sid) is not None and id_ == cue["segmentId"] and id_ not in seen,
                     "Duplicate or invalid segment ID")
                seen.add(id_)
                parts = cue["parts"]
                must(isinstance(parts, list) and parts, "Empty reviewed clip")
                indices = []
                for i, part in enumerate(parts):
                    index = part.get("sourcePartIndex", i)
                    must(isinstance(index, int) and not isinstance(index, bool) and index >= 0
                         and part["id"] == f"{id_}/{index + 1}", "Changed source part identity")
                    must(isinstance(part["text"], str) and part["text"].strip() == part["text"]
                         and bool(part["text"]), "Empty or untrimmed reviewed paragraph")
                    must(isinstance(part["regions"], list) and all(isinstance(r, str)
                         and bool(r) for r in part["regions"]) and len(set(part["regions"])) == len(part["regions"]),
                         "Invalid reviewed region list")
                    indices.append(index)
                must(indices == sorted(set(indices)), "Reordered source part")
                stop = cue.get("stop")
                must(stop in (None, "question", "scenario"), "Invalid manual stop")
                if kind == "assessment":
                    must(stop == "question" and bool(cue.get("questionId")), "Assessment must remain manual")
                if stop == "question":
                    must(all(not part["regions"] for part in parts), "Question has answer-revealing region marker")
                text = "\n\n".join(part["text"] for part in parts)
                must(len(text) == cue["characters"], "Reviewed character count changed")
                expected.append({
                    "lesson_id": lid, "category": cat, "lesson_title": lesson["title"],
                    "segment_id": id_, "relative_path": cue["path"], "characters": len(text),
                    "prompt_sha256": sha(text.encode()), "prompt": text, "parts": parts,
                    "stop": stop, "question_id": cue.get("questionId"),
                })
    must(expected == plan, "Generation plan does not exactly match the reviewed manifest")
    return [{**row, "kind": kind} for row, kind in zip(expected,
            (kind for lesson in manifest["lessons"] for kind in ("steps", "assessment")
             for _ in lesson[kind]))]


@dataclass
class Clip:
    row: dict
    pcm: bytes
    info: dict
    # Provider words retain the exact unmodified timestamps. Computed bounded
    # display end may be shorter only for the final quantization overhang.
    words: list[dict]
    part_cues: list[dict]
    captions: list[dict]


def align_parts(row: dict, words: list[dict], count: int) -> tuple[list[dict], list[dict], float]:
    duration = seconds(count)
    expected_tokens = row["prompt"].split()
    must(isinstance(words, list) and len(words) == len(expected_tokens) and len(words) > 0,
         "Provider alignment word count differs from reviewed text")
    must(all(isinstance(w, dict) and w.get("type") == "word" and isinstance(w.get("text"), str)
             for w in words), "Unexpected provider alignment token type")
    must([w["text"] for w in words] == expected_tokens, "Provider alignment text differs from reviewed text")
    prior_end = -1.0
    for i, w in enumerate(words):
        start, end = w.get("start"), w.get("end")
        must(finite(start) and finite(end) and 0 <= start < end and start < duration,
             "Invalid or out-of-media word start/end")
        must(start >= prior_end - 1e-8, "Overlapping or reversed word timestamps")
        prior_end = end
        if i < len(words)-1:
            must(end <= duration, "Interior word extends beyond decoded audio")
        else:
            must(end <= duration + FINAL_END_OVERHANG, "Final word exceeds decoded media beyond measured quantization tolerance")
    overhang = max(0., words[-1]["end"] - duration)
    parts, captions = [], []
    cursor = 0

    def boundary(i: int, end: bool = False) -> float:
        value = words[i]["end"] if end else words[i]["start"]
        return min(value, duration) if end and i == len(words)-1 else value

    for part in row["parts"]:
        tokens = part["text"].split()
        end = cursor + len(tokens)
        must(end > cursor and words[cursor]["text"] == tokens[0]
             and [w["text"] for w in words[cursor:end]] == tokens, "Part lost exact word alignment")
        parts.append({"id": part["id"], "regions": part["regions"], "text": part["text"],
                      "start": boundary(cursor), "end": boundary(end-1, True),
                      "wordStartIndex": cursor, "wordEndIndexExclusive": end})
        # Select caption grouping by text only; every boundary is the actual
        # first and last provider word in that group, never estimated duration.
        first = cursor
        for i in range(cursor, end):
            next_long = i+1 < end and len(" ".join(w["text"] for w in words[first:i+2])) > 105
            sentence_end = words[i]["text"].endswith((".", "!", "?"))
            if i == end-1 or next_long or sentence_end:
                captions.append({"start": boundary(first), "end": boundary(i, True),
                                 "text": " ".join(w["text"] for w in words[first:i+1])})
                first = i + 1
        cursor = end
    must(cursor == len(words), "Unconsumed provider words")
    must(all(c["end"] > c["start"] for c in captions), "Zero-duration caption")
    must(all(b["start"] >= a["end"] - 1e-8 for a, b in zip(captions, captions[1:])),
         "Overlapping captions")
    return parts, captions, overhang


def audible_bounds(pcm: bytes) -> tuple[float, float]:
    # Amplitude check only, not a speech recognizer. Use measured 20ms
    # windows at a conservative -50dBFS threshold. Keep provider word times;
    # grossly displaced or apparently silent clips are held for listening.
    import sys
    signal = array.array("h", pcm)
    if sys.byteorder != "little":
        signal.byteswap()
    window = RATE // 50
    active = [i for i in range(0, len(signal)-window+1, window)
              if sum(x*x for x in signal[i:i+window]) > window * 100**2]
    must(bool(active), "No audible decoded audio above inspection threshold")
    return seconds(active[0]), seconds(active[-1] + window)


def load_clip(root: Path, row: dict, record: dict) -> Clip:
    id_ = row["segment_id"]
    must(record.get("status") == "complete" and record.get("segment_id") == id_,
         "Provider completion evidence doesn't name this clip")
    must(record.get("prompt_sha256") == row["prompt_sha256"], "Completed clip has a different reviewed prompt hash")
    must(isinstance(record.get("sha256"), str) and SHA.fullmatch(record["sha256"]) is not None,
         "Missing or invalid source MP3 hash")
    source = relative_safe(root, record.get("audio_file"), f"clips/{id_}.mp3")
    must(sha(source.read_bytes()) == record["sha256"], "Source MP3 checksum mismatch")
    container = probe(source)
    must(finite(record.get("duration")) and abs(container - record["duration"]) < .005,
         "Stored duration does not match ffprobe")
    pcm = decode(source)
    measured = seconds(samples(pcm))
    must(abs(container - measured) <= DURATION_TOLERANCE,
         "Unexpected MP3 container-versus-decoded duration difference")
    # Prove source did not change during the read.
    must(sha(source.read_bytes()) == record["sha256"], "Source MP3 changed during validation")
    words = record.get("words")
    parts, captions, overhang = align_parts(row, words, samples(pcm))
    onset, last_sound = audible_bounds(pcm)
    must(abs(onset - words[0]["start"]) <= .35, "Audible onset is unexpectedly displaced from provider first word")
    must(last_sound >= words[-1]["start"] - .10, "Final aligned word starts after measurable audible material")
    return Clip(row, pcm, {"sourceAudioPath": record["audio_file"], "sourceSha256": record["sha256"],
                          "promptSha256": row["prompt_sha256"], "measuredContainerDuration": container,
                          "measuredDecodedSamples": samples(pcm), "measuredDecodedDuration": measured,
                          "finalWordOverhangSeconds": overhang,
                          "measuredAudibleOnsetSeconds": onset, "measuredLastAudibleSeconds": last_sound,
                          "finalCaptionBoundedToDecodedEnd": overhang > 0,
                          "providerAlignmentMatchesReviewedTokens": True,
                          "independentListeningVerified": False}, words, parts, captions)


def encode_and_verify(output: Path, pcm: bytes) -> dict:
    # libmp3lame/FFmpeg has an observed gapless padding edge case: input
    # length 36 modulo 1152 is decoded with 11 extra samples. Avoid accepting
    # a mismatch or shifting any voice/cue: deliberately append silence up
    # to the next whole MPEG-1 frame, then still demand an exact decoded
    # sample count. This adds at most 1151 samples (~26.1 ms) to the tail.
    requested_samples = samples(pcm)
    frame_tail_samples = (-requested_samples) % MP3_FRAME_SAMPLES
    pcm += silence(frame_tail_samples)
    output.parent.mkdir(parents=True, exist_ok=True)
    must(not output.exists(), "Refusing to overwrite staged media")
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-n", "-threads", "1",
                    "-f", "s16le", "-ac", "1", "-ar", str(RATE), "-i", "-",
                    "-c:a", "libmp3lame", "-b:a", "192k", str(output)],
                   input=pcm, capture_output=True, check=True)
    encoded = decode(output)
    must(samples(encoded) == samples(pcm), "Output decoder changed sample count; timing cannot be reused")
    dur = probe(output)
    must(abs(dur - seconds(samples(pcm))) <= DURATION_TOLERANCE,
         "Output container duration does not match measured PCM")
    # Compare in aligned sample windows over the entire output, including
    # silence; no shift search is permitted. MP3 encoding is lossy, so exact
    # PCM hashes cannot match. Refuse missing/shifted audible material.
    before, after = array.array("h", pcm), array.array("h", encoded)
    import sys
    if sys.byteorder != "little":
        before.byteswap(); after.byteswap()
    correlations = []
    width = RATE // 5
    stride = RATE // 2
    for i in range(0, len(before) - width + 1, stride):
        a,b = before[i:i+width], after[i:i+width]
        aa=sum(x*x for x in a)
        if aa < width * 100**2:
            continue
        bb=sum(x*x for x in b)
        must(bb > 0, "Audible source window missing after encoding")
        corr = sum(x*y for x,y in zip(a,b)) / math.sqrt(aa*bb)
        must(corr >= .94, "Output waveform changed or shifted relative to source clock")
        correlations.append(corr)
    must(bool(correlations), "No audible waveform window verified")
    return {"sha256": sha(output.read_bytes()), "duration": dur,
            "decodedDuration": seconds(samples(pcm)), "decodedSamples": samples(pcm),
            "requestedSamplesBeforeFramePadding": requested_samples,
            "encoderFrameTailSamples": frame_tail_samples,
            "minimumVerifiedWaveformCorrelation": min(correlations),
            "verifiedWaveformWindows": len(correlations)}


def shift(intervals: list[dict], offset: int) -> list[dict]:
    at = seconds(offset)
    return [{**entry, "start": entry["start"] + at, "end": entry["end"] + at}
            for entry in intervals]


def stage_segment(out: Path, clip: Clip) -> dict:
    row = clip.row
    path = f"segments/{row['category']}/{row['segment_id']}.mp3"
    pcm = silence(LEAD_SAMPLES) + clip.pcm + silence(TAIL_SAMPLES)
    measured = encode_and_verify(out/path, pcm)
    parts = shift(clip.part_cues, LEAD_SAMPLES)
    captions = shift(clip.captions, LEAD_SAMPLES)
    meta = {**clip.info, **measured, "segmentId": row["segment_id"], "lessonId": row["lesson_id"],
            "category": row["category"], "file": path, "sourceLeadSamples": LEAD_SAMPLES,
            "sourceTailSamples": TAIL_SAMPLES, "sampleRate": RATE,
            "stepId": row["segment_id"].split("/")[-1], "kind": row["kind"], "stop": row["stop"],
            "questionId": row["question_id"], "text": row["prompt"],
            "parts": parts, "captions": captions, "rawProviderWords": clip.words,
            "manualOnly": row["stop"] is not None or row["kind"] == "assessment"}
    write_json(out/(path.removesuffix(".mp3") + ".json"), meta)
    return meta


def stage_run(out: Path, lesson: str, category: str, index: int, clips: list[Clip],
              next_action: dict) -> dict:
    # Preserve genuine pauses in source audio. The run has a short opening
    # silence; the learner-facing player supplies its own page dwell. No
    # question/scenario prompt may enter an autoplay run.
    count = LEAD_SAMPLES
    pcm = bytearray(silence(LEAD_SAMPLES))
    cues, captions, source_segments = [], [], []
    for i, clip in enumerate(clips):
        row = clip.row
        must(row["stop"] is None and row["kind"] == "steps", "Manual clip entered autoplay run")
        if i:
            pcm.extend(silence(JOIN_SAMPLES)); count += JOIN_SAMPLES
        step = row["segment_id"].split("/")[-1]
        parts = shift(clip.part_cues, count)
        cues.extend({"start": p["start"], "stepId": step, "regions": p["regions"]} for p in parts)
        captions.extend(shift(clip.captions, count))
        source_segments.append({"segmentId": row["segment_id"], "sourceSha256": clip.info["sourceSha256"],
                                "offsetSamples": count, "parts": parts})
        pcm.extend(clip.pcm); count += samples(clip.pcm)
    pcm.extend(silence(TAIL_SAMPLES)); count += TAIL_SAMPLES
    must(count == samples(pcm), "Internal PCM accounting error")
    must(0 < len(cues) <= 200 and len(captions) <= 500, "Run exceeds existing timeline limits")
    must(all(b["start"] > a["start"] for a,b in zip(cues,cues[1:])), "Run cue starts not strictly increasing")
    must(all(b["start"] >= a["end"] - 1e-8 for a,b in zip(captions,captions[1:])), "Run caption overlap")
    path = f"runs/{category}/{lesson}/run-{index:02}.mp3"
    measured = encode_and_verify(out/path, bytes(pcm))
    spoken_points = {}
    for entry in source_segments:
        step_id = entry["segmentId"].split("/")[-1]
        spoken_points[step_id] = [[part["start"], part["text"]] for part in entry["parts"]]
    timeline = {"sha256": measured["sha256"], "duration": measured["duration"],
                "waitForFirstCue": True, "cues": cues, "captions": captions}
    meta = {"file": path, "lessonId": lesson, "run": index, "sampleRate": RATE,
            **measured, "timeline": timeline, "sourceSegments": source_segments,
            "verbatimPartPointsCandidate": {"sha256": measured["sha256"], "steps": spoken_points},
            "nextAction": next_action, "runtimeRegistration": "not-integrated",
            "independentListeningVerified": False}
    write_json(out/(path.removesuffix(".mp3") + ".json"), meta)
    return meta


def compose(root: Path, out: Path, validate_only: bool, expected_manifest_sha: str = REVIEWED_MANIFEST_SHA256) -> dict:
    root, out = root.resolve(), out.resolve()
    must(root.is_dir(), "Input directory missing")
    must(not out.exists() and not out.is_relative_to(root) and not root.is_relative_to(out),
         "Use a fresh isolated output directory outside generation input")
    must("public" not in out.parts, "Do not stage in a public media directory")
    manifest_path = root/"metadata/manifest-reviewed.json"
    plan_path = root/"metadata/plan.json"
    manifest_bytes, plan_bytes = manifest_path.read_bytes(), plan_path.read_bytes()
    must(SHA.fullmatch(expected_manifest_sha) is not None and sha(manifest_bytes) == expected_manifest_sha,
         "Manifest differs from the independently pinned reviewed text; do not stage")
    manifest, plan = json.loads(manifest_bytes), json.loads(plan_bytes)
    rows = validated_plan(manifest, plan)
    # Snapshot names at start. Ignore new completions arriving during this run.
    available = {p.name: p for p in (root/"metadata").glob("*.complete.json")}
    # The initial approved pilot is recorded only in ledger.jsonl, while
    # later worker completions are individual atomic JSON files. Read the
    # ledger once; never rewrite or merge it while generation runs.
    ledger_path = root/"metadata/ledger.jsonl"
    ledger = {}
    if ledger_path.is_file():
        must(not ledger_path.is_symlink(), "Pilot ledger may not be a symlink")
        for line in ledger_path.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            entry = json.loads(line)
            id_ = entry.get("segment_id")
            must(isinstance(id_, str), "Pilot ledger entry does not name a segment")
            ledger.setdefault(id_, []).append(entry)
    def evidence(id_: str, name: str) -> dict:
        records = list(ledger.get(id_, []))
        if name in available:
            complete = available[name]
            must(complete.is_file() and not complete.is_symlink(), "Completion evidence unavailable")
            records.append(read_json(complete))
        must(bool(records), "No completed source clip in this run's input snapshot")
        must(all(isinstance(record, dict) for record in records), "Completion evidence is not an object")
        # Never choose between conflicting completion records, even if a
        # later file looks more recent. Exact duplicated evidence is safe.
        core = ("segment_id", "prompt_sha256", "status", "duration", "sha256", "audio_file", "words")
        must(all(all(r.get(k) == records[0].get(k) for k in core) for r in records[1:]),
             "Conflicting pilot ledger and completion evidence")
        return records[0]
    out.mkdir(parents=True)
    report = {"version": 1, "mode": "validate-only" if validate_only else "offline-staging",
              "reviewedManifestSha256": sha(manifest_bytes), "planSha256": sha(plan_bytes),
              "sampleRate": RATE, "leadSamples": LEAD_SAMPLES, "tailSamples": TAIL_SAMPLES,
              "joinSamples": JOIN_SAMPLES, "encoderFrameSamples": MP3_FRAME_SAMPLES, "independentListeningVerified": False,
              "segments": [], "lessons": []}
    by_lesson = {}
    for row in rows:
        by_lesson.setdefault(row["lesson_id"], []).append(row)
    for lesson, lesson_rows in by_lesson.items():
        clips = {}
        lesson_status = {"lessonId": lesson, "category": lesson_rows[0]["category"],
                         "runs": [], "manualSequence": [], "held": []}
        for row in lesson_rows:
            id_ = row["segment_id"]
            if id_ in HOLD:
                reason = "Clinical hold: " + HOLD[id_]
                report["segments"].append({"segmentId": id_, "status": "held", "reason": reason})
                lesson_status["held"].append(id_)
                continue
            name = id_.replace("/", "__") + ".complete.json"
            try:
                clip = load_clip(root, row, evidence(id_, name))
                clips[id_] = clip
                staged = stage_segment(out, clip) if not validate_only else None
                report["segments"].append({"segmentId": id_, "status": "provider-alignment-validated" if validate_only else "staged",
                                           **clip.info, **({"file": staged["file"], "stagedSha256": staged["sha256"]} if staged else {})})
            except (Held, ValueError, KeyError, TypeError, OSError, subprocess.SubprocessError) as err:
                clips.pop(id_, None)
                report["segments"].append({"segmentId": id_, "status": "held", "reason": str(err)})
                lesson_status["held"].append(id_)
        # Do not silently skip a missing/held clip and call the lesson complete.
        if lesson_status["held"]:
            lesson_status["status"] = "held"
        else:
            category = lesson_rows[0]["category"]
            pending_run = []
            def finish_run(next_action: dict):
                if not pending_run:
                    return
                index = len(lesson_status["runs"])+1
                ids = [c.row["segment_id"] for c in pending_run]
                metadata = {"run": index, "segments": ids, "nextAction": next_action}
                if not validate_only:
                    run = stage_run(out, lesson, category, index, pending_run, next_action)
                    metadata.update({"file": run["file"], "sha256": run["sha256"]})
                lesson_status["runs"].append(metadata)
                lesson_status["manualSequence"].append({"playRun": index})
                pending_run.clear()
            try:
                assessment_begun = False
                for row in lesson_rows:
                    id_ = row["segment_id"]
                    if row["kind"] == "assessment":
                        if not assessment_begun:
                            finish_run({"type": "manual-assessment", "questionId": row["question_id"]})
                            assessment_begun = True
                        lesson_status["manualSequence"].append({"assessmentPrompt": id_, "questionId": row["question_id"]})
                    elif row["stop"]:
                        finish_run({"type": "manual-" + row["stop"], "segmentId": id_,
                                    "questionId": row["question_id"]})
                        lesson_status["manualSequence"].append({"manualPrompt": id_, "stop": row["stop"],
                                                                  "questionId": row["question_id"]})
                    else:
                        pending_run.append(clips[id_])
                finish_run({"type": "manual-assessment-or-finish"})
                lesson_status["status"] = "provider-alignment-validated" if validate_only else "staged"
            except (Held, ValueError, OSError, subprocess.SubprocessError) as err:
                lesson_status["status"] = "held"
                lesson_status["reason"] = str(err)
                # Any partially staged runs remain private and cannot be used
                # as a successful lesson; preserve evidence rather than delete.
        report["lessons"].append(lesson_status)
    must(manifest_path.read_bytes() == manifest_bytes and plan_path.read_bytes() == plan_bytes,
         "Reviewed plan or manifest changed during validation; do not use output")
    report["summary"] = {
        "lessonCount": len(report["lessons"]), "segmentCount": len(rows),
        "validatedSegments": sum(s["status"] != "held" for s in report["segments"]),
        "heldSegments": sum(s["status"] == "held" for s in report["segments"]),
        "completeLessons": sum(l["status"] != "held" for l in report["lessons"]),
        "heldLessons": sum(l["status"] == "held" for l in report["lessons"]),
        "runtimeRegistration": "not-integrated",
        "releaseReady": False,
    }
    write_json(out/"assembly-report.json", report)
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="Generation root containing clips/ and metadata/")
    parser.add_argument("output", type=Path, help="New isolated private staging directory")
    parser.add_argument("--validate-only", action="store_true", help="Read source clips and write report only; no audio output")
    parser.add_argument("--expected-manifest-sha", default=REVIEWED_MANIFEST_SHA256,
                        help="Independently reviewed manifest SHA-256; defaults to the locked December 29 queue")
    args = parser.parse_args()
    result = compose(args.input, args.output, args.validate_only, args.expected_manifest_sha)
    print(json.dumps(result["summary"], indent=2))
