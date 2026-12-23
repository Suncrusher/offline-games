"""Validate the public Pages artifact before upload. No repo files at its root."""
from pathlib import Path
import json, struct
from app_icons import WEB

root = Path(__file__).resolve().parents[1] / 'dist' / 'offline-games'
allowed = {'index.html', 'manifest.webmanifest', 'sw.js', *WEB}
if root.is_symlink() or root.parent.is_symlink() or set(p.name for p in root.iterdir()) != allowed:
    raise SystemExit('Unexpected Pages artifact layout')
for path in root.iterdir():
    if path.is_symlink() or not path.is_file() or not path.stat().st_size:
        raise SystemExit('Invalid Pages file')
manifest = json.loads((root / 'manifest.webmanifest').read_text(encoding='utf-8'))
if not all(manifest[k] == './' for k in ('id', 'start_url', 'scope')):
    raise SystemExit('Use relative PWA paths')
for name, size in WEB.items():
    data = (root / name).read_bytes()
    if not data.startswith(b'\x89PNG\r\n\x1a\n') or struct.unpack('>II',data[16:24]) != (size,size):
        raise SystemExit('Wrong PNG dimensions')
    if name not in (root/'sw.js').read_text(encoding='utf-8'):
        raise SystemExit('Icon not cached')
if {(i['src'],i['purpose']) for i in manifest['icons']} != {
    ('icon-192.png','any'),('icon-512.png','any'),('maskable-512.png','maskable')}:
    raise SystemExit('Unexpected icon paths')
html = (root / 'index.html').read_text(encoding='utf-8')
if "register('./sw.js')" not in html or 'href="./manifest.webmanifest"' not in html:
    raise SystemExit('Missing relative PWA links')
print('Pages artifact OK:', ', '.join(sorted(allowed)))
