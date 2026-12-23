"""Validate the public Pages artifact before upload. No repo files at its root."""
from pathlib import Path
import json

root = Path(__file__).resolve().parent / 'dist' / 'offline-games'
allowed = {'index.html', 'manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png'}
if root.is_symlink() or root.parent.is_symlink() or set(p.name for p in root.iterdir()) != allowed:
    raise SystemExit('Unexpected Pages artifact layout')
for path in root.iterdir():
    if path.is_symlink() or not path.is_file() or not path.stat().st_size:
        raise SystemExit('Invalid Pages file')
manifest = json.loads((root / 'manifest.webmanifest').read_text(encoding='utf-8'))
if not all(manifest[k] == './' for k in ('id', 'start_url', 'scope')):
    raise SystemExit('Use relative PWA paths')
if {icon['src'] for icon in manifest['icons']} != {'icon-192.png', 'icon-512.png'}:
    raise SystemExit('Unexpected icon paths')
html = (root / 'index.html').read_text(encoding='utf-8')
if "register('./sw.js')" not in html or 'href="./manifest.webmanifest"' not in html:
    raise SystemExit('Missing relative PWA links')
print('Pages artifact OK:', ', '.join(sorted(allowed)))
