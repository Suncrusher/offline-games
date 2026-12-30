"""Exercise both build commands with Windows line endings and a non-ASCII project path."""
from pathlib import Path
import subprocess
import sys
import tempfile

source = Path(__file__).resolve().parents[2]
with tempfile.TemporaryDirectory() as directory:
    root = Path(directory) / 'Spiele für Gäste'
    paths = ['assemble.py','pwa.py','LICENSE','android/AndroidManifest.xml']
    paths.extend(f.relative_to(source) for folder in ('src','tools') for f in (source/folder).rglob('*') if f.is_file() and f.suffix != '.pyc')
    for path in paths:
        (root / path).parent.mkdir(parents=True,exist_ok=True)
        text = (source / path).read_text(encoding='utf-8')
        (root / path).write_text(text, encoding='utf-8', newline='\r\n')
    for script in ('assemble.py', 'pwa.py'):
        subprocess.run([sys.executable, '-X', 'warn_default_encoding',
                        '-W', 'error::EncodingWarning', str(root / script)],
                       cwd=directory, check=True)
    for path in ('assets/index.html', 'dist/offline-games/index.html'):
        data = (root / path).read_bytes()
        assert b'\r' not in data
        page = data.decode('utf-8')
        for symbol in ('Wähle', '♠', '♥', '✓', '✦'):
            assert symbol in page, symbol
print('UTF-8 build OK')
