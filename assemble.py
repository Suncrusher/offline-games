from pathlib import Path

ROOT = Path(__file__).resolve().parent
files = sorted((ROOT / 'games').glob('*.js'))
shell = (ROOT / 'shell.html').read_text(encoding='utf-8')
modules = '\n'.join(f.read_text(encoding='utf-8') for f in files)
output = ROOT / 'assets' / 'index.html'
output.parent.mkdir(exist_ok=True)
output.write_text(shell.replace('/*MODULES*/', modules), encoding='utf-8', newline='\n')
