"""Copy the recordings that are new or changed since the last backup. Usage: backup_recordings.py school-config.js <backup folder>"""
import base64, json, os, re, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

BOOKS = {'qd': 'qaaidah', 'br': 'bridge', 'ar': 'arabic', 'du': 'duaas'}
KEY_OK = re.compile(r'^[0-9a-z]{1,40}$')
cfg, out = Path(sys.argv[1]).read_text(encoding='utf8'), Path(sys.argv[2])
val = lambda k: re.search(k + r":\s*'([^']+)'", cfg).group(1)
BASE = os.environ.get('FS_BASE', 'https://firestore.googleapis.com/v1') + f"/projects/{val('projectId')}/databases/(default)/documents/"
API = val('apiKey')

def get(path):
    for n in range(4):
        try:
            with urllib.request.urlopen(f'{BASE}{path}?key={API}', timeout=60) as r:
                return json.load(r).get('fields', {})
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            if n == 3 or e.code in (400, 401, 403): raise
        except OSError:
            if n == 3: raise
        time.sleep(2 ** n)

mf = out / 'manifest.json'
old = json.loads(mf.read_text()) if mf.exists() else {'sounds': {}}
saved, todo, live = dict(old['sounds']), [], 0
for b, folder in BOOKS.items():
    idx = json.loads(((get(f'recidx/{b}') or {}).get('j') or {}).get('stringValue') or '{}')
    for k, t in idx.items():
        if not KEY_OK.match(k): continue
        live += 1
        if saved.get(f'{b}_{k}') != t or not (out / folder / f'{b}_{k}.mp3').exists(): todo.append((b, folder, k, t))

def copy(job):
    b, folder, k, t = job; i = f'{b}_{k}'
    try:
        a = ((get(f'rec/{i}') or {}).get('a') or {}).get('stringValue')
        if not a: return i, None, 'no sound in the database'
        d = base64.b64decode(a, validate=True)
        if len(d) < 200: return i, None, 'the sound is empty'
        (out / folder).mkdir(parents=True, exist_ok=True); (out / folder / f'{i}.mp3').write_bytes(d); return i, t, None
    except Exception as e: return i, None, f'{type(e).__name__}: {e}'

bad = []
with ThreadPoolExecutor(8) as ex:
    for i, t, err in ex.map(copy, todo):
        if err: bad.append(f'{i}: {err}')
        else: saved[i] = t
if saved != old['sounds'] or not mf.exists():
    mf.write_text(json.dumps({'at': int(time.time() * 1000), 'sounds': dict(sorted(saved.items()))}, separators=(',', ':')))
(out / 'README.md').write_text("# As-Suffa Institute recordings (backup)\n\nCopied automatically from the school's database every hour. The file names are the box names used by the site "
    "(qd = Qaaidah, br = Bridge, ar = Arabic, du = Duaas). Nothing here is deleted when a recording is removed from the site, and older versions of a sound are in this branch's history.\n")
print(f'{live} recordings in the database, {len(todo)} new or changed, {len(todo) - len(bad)} copied, {len(bad)} failed, {len(saved)} kept in the backup')
if bad: Path(os.environ.get('RUNNER_TEMP', '/tmp'), 'failed').write_text('Could not copy:\n' + '\n'.join(bad) + '\n')
