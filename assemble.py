from pathlib import Path
files=sorted(Path('games').glob('*.js'))
Path('assets').mkdir(exist_ok=True)
Path('assets/index.html').write_text(Path('shell.html').read_text().replace('/*MODULES*/','\n'.join(f.read_text() for f in files)))
