"""Generate private runtime manifest from verified offline staging; never copy audio."""
import argparse, hashlib, json
from pathlib import Path

def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def fail(msg): raise ValueError(msg)
def prepare(root, bindings, output, include_amended_thiamin=False):
    report=json.loads((root/'assembly-report.json').read_text())
    binding=json.loads(bindings.read_text())
    if report['reviewedManifestSha256'] != binding['reviewedManifestSha256']: fail('Binding mismatch')
    complete={x['lessonId']:x for x in report['lessons'] if x['status']=='staged' and not x['held']}
    records={x['segmentId']:x for x in report['segments'] if x['status']=='staged'}
    result={}
    for lesson in binding['lessons']:
        lid=lesson['lessonId']
        if lid not in complete: continue
        if lid=='pharm-thiamin':
            if not include_amended_thiamin: continue
            if (sha(root/'assembly-report.json') != 'edd4f18d7a2591860d488c0cd19667eccac7b079f61c4a1047e4e9ced4cbc1bf'
                or report.get('postReviewAmendment',{}).get('newPromptSha256') != 'cde93544b298dfe952671f751ed97ea5a1140006efccf0b93c654444cf9719a6'):
                fail('Unverified thiamin amendment')
        clips={}
        for b in [*lesson['steps'],*lesson['assessment']]:
            seg=records[b['segmentId']]
            path=root/seg['file']
            meta=json.loads(path.with_suffix('.json').read_text())
            if not (path.is_relative_to(root) and sha(path)==seg['stagedSha256']==meta['sha256']
                    and meta['promptSha256']==b['spokenTextSha256']
                    and meta['segmentId']==b['segmentId']
                    and meta['questionId']==b.get('recordingQuestionId')
                    and meta['stop']==b.get('stop', 'question')
                    and all(set(part['regions'])<=set(b['allowedRegions']) for part in meta['parts'])):
                fail('Stale segment '+b['segmentId'])
            cues=[{'start':p['start'],'stepId':meta['stepId'],'regions':p['regions']} for p in meta['parts']]
            clips[b['segmentId'].split('/',1)[1]]={
                'file':seg['file'],'sha256':meta['sha256'],'duration':meta['duration'],
                'stepId':meta['stepId'],'manual':bool(meta['stop']), 'assessment':meta['kind']=='assessment',
                'questionKey':b.get('applicationQuestionKey'),'displayPromptSha256':b.get('displayPromptSha256'),
                'spokenTextSha256':b['spokenTextSha256'],'allowedRegions':b['allowedRegions'],
                'cues':cues,'captions':meta['captions'],
            }
        result[lid]=clips
    manifest={'version':1,'lessons':result}
    if not output.resolve().is_relative_to(root.resolve()) or output.parent.resolve()!=root.resolve(): fail('Manifest only in private assembly root')
    with output.open('x') as out: json.dump(manifest,out,ensure_ascii=False,separators=(',',':'))
    print('Private runtime manifest:',len(result),'lessons,',sum(len(x) for x in result.values()),'clips; SHA-256:',sha(output))

if __name__=='__main__':
    p=argparse.ArgumentParser(); p.add_argument('assembly',type=Path); p.add_argument('bindings',type=Path)
    p.add_argument('output',type=Path)
    p.add_argument("--include-amended-thiamin",action="store_true")
    a=p.parse_args(); prepare(a.assembly.resolve(),a.bindings,a.output,a.include_amended_thiamin)
