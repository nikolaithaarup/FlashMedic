"""Loopback-only QA server. Never copies private media to the web export."""
import argparse, hashlib, json, pathlib, urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

p=argparse.ArgumentParser()
p.add_argument('dist',type=pathlib.Path)
p.add_argument('assembly',type=pathlib.Path)
p.add_argument('--port',type=int,default=4829)
a=p.parse_args()
dist=a.dist.resolve(); media=a.assembly.resolve()
if not (dist/'index.html').is_file() or media.is_relative_to(dist) or dist.is_relative_to(media):
    p.error('Use a completed web export and a separate private assembly root')
if (dist/'private-narration').exists():
    p.error('Do not export private media')
manifest=json.loads((media/'runtime-manifest.json').read_text())
allowed={'runtime-manifest.json',*(clip['file'] for lesson in manifest['lessons'].values() for clip in lesson.values())}
correction=media/'cardiac-output.mp3'
if correction.is_file() and hashlib.sha256(correction.read_bytes()).hexdigest()=='cd7061e33d76700d2ac2cc6f50c5cbcd51723a99ae78b01c7d4d6bd4f1f3dbf6':
    allowed.add('cardiac-output.mp3')
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        relative=urllib.parse.unquote(urllib.parse.urlsplit(path).path).lstrip('/')
        prefix='private-narration/runtime/'
        if relative.startswith(prefix):
            name=relative.removeprefix(prefix)
            candidate=(media/name).resolve()
            return str(candidate) if name in allowed and candidate.is_relative_to(media) and candidate.is_file() else '/nonexistent'
        candidate=(dist/relative).resolve()
        if not candidate.is_relative_to(dist): return '/nonexistent'
        return str(candidate) if candidate.is_file() else str(dist/'index.html')
    def list_directory(self,path):
        self.send_error(404); return None
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
print('Private local QA: http://127.0.0.1:'+str(a.port),flush=True)
ThreadingHTTPServer(('127.0.0.1',a.port),Handler).serve_forever()
