#!/usr/bin/env python3
"""Synthetic tone fixtures, never provider-generated or production audio."""
import array
import json
import math
import subprocess
import tempfile
import unittest
from pathlib import Path

from assembleReviewedNarration import (
    RATE, Held, align_parts, compose, decode, encode_and_verify, probe, samples, seconds, sha,
    validated_plan,
)


def fixtures(base):
    root = base/"inputs"
    (root/"metadata").mkdir(parents=True)
    (root/"clips").mkdir()
    first = ("pharm-fixture", "pharmacology")
    second = ("gas-fixture", "vgas")
    third = ("drug-fixture", "regning")
    fourth = ("pharm-thiamin", "pharmacology")

    def cue(lesson, step, texts, stop=None, question=None, marked_at=None):
        parts = [{"id": f"{lesson[0]}/{step}/{i+2}", "text": text,
                  "sourcePartIndex": i+1, "regions": marked_at.get(i, []) if marked_at else []}
                 for i,text in enumerate(texts)]
        return {"stepId":step, "title":step, "segmentId":f"{lesson[0]}/{step}",
                "path":f"{lesson[1]}/{lesson[0]}/{step}.txt", "parts":parts,
                "characters":len("\n\n".join(texts)), **({"stop":stop} if stop else {}),
                **({"questionId":question} if question else {})}

    def lesson(pair, steps, assessment=None):
        return {"id":pair[0], "category":pair[1], "title":pair[0],
                "steps":steps, "assessment":assessment or []}

    manifest = {"version":1,"language":"da-DK","lessons":[
        lesson(first, [
            cue(first,"start",["Start her.","Se modellen."],marked_at={1:["item:0"]}),
            cue(first,"choice",["Hvad sker?"],"question","q-1"),
            cue(first,"middle",["Nu videre."],marked_at={0:["frame:1"]}),
            cue(first,"scenario",["Gør selv."],"scenario"),
            cue(first,"end",["Slut her."]),
        ], [cue(first,"assessment",["Prøv selv."],"question","assessment")]),
        lesson(second,[cue(second,"row",["Læs tal."],marked_at={0:["row:ph"]})]),
        lesson(third,[cue(third,"math",["Del tal."],marked_at={0:["field:math"]})]),
        lesson(fourth,[cue(fourth,"pharm-thiamin-urgent",["Vent ikke."])]),
    ]}
    plan = []
    for lesson_ in manifest["lessons"]:
        for kind in ("steps","assessment"):
            for c in lesson_[kind]:
                text="\n\n".join(p["text"] for p in c["parts"])
                row={"lesson_id":lesson_["id"],"category":lesson_["category"],
                     "lesson_title":lesson_["title"],"segment_id":c["segmentId"],
                     "relative_path":c["path"],"characters":len(text),
                     "prompt_sha256":sha(text.encode()),"prompt":text,
                     "parts":c["parts"],"stop":c.get("stop"),"question_id":c.get("questionId")}
                plan.append(row)
    for name,value in [("manifest-reviewed.json",manifest),("plan.json",plan)]:
        (root/"metadata"/name).write_text(json.dumps(value,ensure_ascii=False))
    return root, manifest, plan


def make_complete(root,row,overhang=0.08,mismatch=False,alter_sha=False, bad_path=False):
    id_=row["segment_id"]
    path=root/"clips"/(id_+".mp3")
    path.parent.mkdir(parents=True,exist_ok=True)
    # Pitched tones ONLY, not spoken language. The supplied timestamps are
    # known synthetic test values, never offered as real timing evidence.
    count=RATE*2
    raw=array.array("h",(int(6000*math.sin(2*math.pi*(300 if i<RATE else 500)*i/RATE))
                         for i in range(count))).tobytes()
    subprocess.run(["ffmpeg","-nostdin","-v","error","-f","s16le","-ar",str(RATE),
                    "-ac","1","-i","-","-c:a","libmp3lame","-b:a","192k",str(path)],
                   input=raw,check=True)
    dur=seconds(samples(decode(path)))
    tokens=row["prompt"].split()
    if mismatch: tokens[0]="FORKERT"
    words=[{"text":t,"type":"word","start":i*.4,"end":i*.4+.3} for i,t in enumerate(tokens)]
    words[-1]["end"]=dur+overhang
    meta={"segment_id":id_,"prompt_sha256":row["prompt_sha256"],"status":"complete",
          "duration":probe(path),"sha256": "0"*64 if alter_sha else sha(path.read_bytes()),
          "audio_file":"../outside.mp3" if bad_path else "clips/"+id_+".mp3","words":words}
    (root/"metadata"/(id_.replace("/","__")+".complete.json")).write_text(json.dumps(meta))
    return path


class AssemblyTest(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.base=Path(self.temp.name)
        self.root,self.manifest,self.plan=fixtures(self.base)
        self.pin=sha((self.root/"metadata/manifest-reviewed.json").read_bytes())

    def tearDown(self):
        self.temp.cleanup()

    def test_strict_manifest(self):
        with self.assertRaises(Held):
            compose(self.root,self.base/"wrong-pin",True)
        rows=validated_plan(self.manifest,self.plan)
        self.assertEqual(len(rows),9)
        self.assertEqual(rows[1]["stop"],"question")
        edited=json.loads(json.dumps(self.plan))
        edited[0]["parts"][1]["regions"]=["incorrect"]
        with self.assertRaises(Held):
            validated_plan(self.manifest,edited)

    def test_exact_alignment_only(self):
        row=self.plan[0]
        words=[{"text":t,"type":"word","start":i*.3,"end":i*.3+.2}
               for i,t in enumerate(row["prompt"].split())]
        words[-1]["end"]=2.08
        parts,captions,overhang=align_parts(row,words,2*RATE)
        self.assertAlmostEqual(overhang,.08)
        self.assertEqual(parts[-1]["end"],2.0)
        self.assertEqual(parts[-1]["regions"],["item:0"])
        self.assertEqual(parts[-1]["id"],row["parts"][-1]["id"])
        self.assertEqual(" ".join(c["text"] for c in captions), " ".join(row["prompt"].split()))
        words[-1]["end"]=2.12
        with self.assertRaises(Held):
            align_parts(row,words,2*RATE)
        words[-1]["end"]=1.5
        words[0]["text"]="wrong"
        with self.assertRaises(Held):
            align_parts(row,words,2*RATE)
        words[0]["text"]=row["prompt"].split()[0]
        words[1]["start"]=.1
        with self.assertRaises(Held):
            align_parts(row,words,2*RATE)

    def test_composition_manual_stops_and_hold(self):
        # Stage a complete theory lesson, a mismatching specialist clip,
        # missing specialist clip, and one explicit clinical hold.
        hashes={}
        for row in self.plan[:6]:
            path=make_complete(self.root,row)
            hashes[path]=sha(path.read_bytes())
        make_complete(self.root,self.plan[6],mismatch=True)
        make_complete(self.root,self.plan[8])
        out=self.base/"staged"
        result=compose(self.root,out,False,self.pin)
        self.assertEqual(result["summary"]["validatedSegments"],6)
        self.assertEqual(result["summary"]["heldSegments"],3)
        self.assertFalse(result["summary"]["releaseReady"])
        theory=result["lessons"][0]
        self.assertEqual(theory["status"],"staged")
        self.assertEqual(len(theory["runs"]),3)
        self.assertEqual(theory["manualSequence"],[
            {"playRun":1},
            {"manualPrompt":"pharm-fixture/choice","stop":"question","questionId":"q-1"},
            {"playRun":2},
            {"manualPrompt":"pharm-fixture/scenario","stop":"scenario","questionId":None},
            {"playRun":3},
            {"assessmentPrompt":"pharm-fixture/assessment","questionId":"assessment"},
        ])
        self.assertEqual(theory["runs"][0]["nextAction"]["type"],"manual-question")
        self.assertEqual(theory["runs"][1]["nextAction"]["type"],"manual-scenario")
        self.assertEqual(theory["runs"][2]["nextAction"]["type"],"manual-assessment")
        for run in theory["runs"]:
            path=out/run["file"]
            meta=json.loads(path.with_suffix(".json").read_text())
            self.assertEqual(meta["sha256"],sha(path.read_bytes()))
            self.assertEqual(meta["decodedSamples"],samples(decode(path)))
            self.assertEqual(meta["timeline"]["cues"][0]["start"],.75)
            self.assertEqual(meta["runtimeRegistration"],"not-integrated")
            self.assertFalse(meta["independentListeningVerified"])
            self.assertTrue(all(c["stepId"] not in ("choice","scenario","assessment")
                                for c in meta["timeline"]["cues"]))
            # Use the actual TypeScript parser to check draft run schema with
            # the explicit valid marker map. Real app integration needs the
            # expanded marker map covered in the handoff documentation.
            js="""const {parseLessonTimeline}=require('./src/features/theory/narration/batchTimeline.ts');
            const m=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
            if(!parseLessonTimeline({version:1,lessons:{fixture:m.timeline}},'fixture',
                  {start:['item:0'],middle:['frame:1'],end:[]})) process.exit(1);"""
            subprocess.run(["node","--import","tsx","-e",js],input=json.dumps(meta),text=True,check=True)
        for path, digest in hashes.items():
            self.assertEqual(digest,sha(path.read_bytes()))
        held={s["segmentId"]:s.get("reason","") for s in result["segments"] if s["status"]=="held"}
        self.assertIn("alignment text differs",held["gas-fixture/row"])
        self.assertIn("No completed",held["drug-fixture/math"])
        self.assertIn("Clinical hold",held["pharm-thiamin/pharm-thiamin-urgent"])
        with self.assertRaises(Held):
            compose(self.root,out,False,self.pin)

    def test_mp3_gapless_frame_padding(self):
        # The real encoder edge case is input length 36 modulo 1152.
        # A synthetic waveform with that exact length must decode precisely,
        # without touching its start, cue offsets, or speech-like signal.
        requested=199332
        self.assertEqual(requested % 1152,36)
        tone=array.array("h",(int(6000*math.sin(2*math.pi*400*i/RATE))
                               for i in range(requested-11025))).tobytes()+bytes(11025*2)
        out=self.base/"frame-aligned.mp3"
        evidence=encode_and_verify(out,tone)
        self.assertEqual(evidence["requestedSamplesBeforeFramePadding"],requested)
        self.assertEqual(evidence["encoderFrameTailSamples"],1116)
        self.assertEqual(evidence["decodedSamples"],200448)
        self.assertEqual(samples(decode(out)),200448)
        self.assertGreaterEqual(evidence["minimumVerifiedWaveformCorrelation"],.94)

    def test_pilot_ledger_and_conflicting_completion(self):
        make_complete(self.root,self.plan[0])
        complete=self.root/"metadata/pharm-fixture__start.complete.json"
        body=complete.read_text()
        complete.unlink()
        (self.root/"metadata/ledger.jsonl").write_text(body+"\n")
        report=compose(self.root,self.base/"pilot",True,self.pin)
        self.assertEqual(report["segments"][0]["status"],"provider-alignment-validated")
        conflicting=json.loads(body)
        conflicting["sha256"]="0"*64
        complete.write_text(json.dumps(conflicting))
        report=compose(self.root,self.base/"conflict",True,self.pin)
        self.assertEqual(report["segments"][0]["status"],"held")
        self.assertIn("Conflicting pilot ledger",report["segments"][0]["reason"])

    def test_source_path_and_output_isolation(self):
        make_complete(self.root,self.plan[0],bad_path=True)
        with self.assertRaises(Held):
            compose(self.root,self.root/"bad",True,self.pin)
        self.assertFalse((self.root/"bad").exists())
        out=self.base/"path-check"
        result=compose(self.root,out,True,self.pin)
        held=[s for s in result["segments"] if s["segmentId"]==self.plan[0]["segment_id"]][0]
        self.assertIn("Unexpected source path",held["reason"])
        self.assertEqual(list(out.iterdir()),[out/"assembly-report.json"])

    def test_validate_only_and_bad_hash(self):
        for row in self.plan[:6]:
            make_complete(self.root,row,alter_sha=(row==self.plan[1]))
        out=self.base/"validation"
        report=compose(self.root,out,True,self.pin)
        self.assertEqual(list(out.iterdir()),[out/"assembly-report.json"])
        self.assertIn("checksum mismatch",[s["reason"] for s in report["segments"] if s["segmentId"]=="pharm-fixture/choice"][0])
        self.assertEqual(report["lessons"][0]["status"],"held")


if __name__=="__main__":
    unittest.main()
