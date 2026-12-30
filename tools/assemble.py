from pathlib import Path
import html
import runpy

ROOT = Path(__file__).resolve().parents[1]
MODULES = [
    'src/shared/common.js',
    'src/shared/local.js',
    'src/shared/celebrate.js',
    'src/games/gezeiten/index.js',
    'src/games/blocks/index.js',
    'src/games/merge/index.js',
    'src/games/sudoku/index.js',
    'src/games/solitaire/index.js',
    'src/games/reef/core.js',
    'src/games/reef/sound.js',
    'src/games/reef/index.js',
    'src/games/pearls/core.js',
    'src/games/pearls/index.js',
    'src/games/four/core.js',
    'src/games/four/index.js',
    'src/games/maze/core.js',
    'src/games/maze/index.js',
    'src/games/orbit/core.js',
    'src/games/orbit/art.js',
    'src/games/orbit/sound.js',
    'src/games/orbit/index.js',
    'src/games/frost/core.js', 'src/games/frost/art.js',
    'src/games/frost/sound.js', 'src/games/frost/index.js',
]
files = [ROOT / name for name in MODULES]
shell = (ROOT / 'src/shell.html').read_text(encoding='utf-8')
shell = shell.replace('/*STYLES*/', (ROOT / 'src/styles.css').read_text(encoding='utf-8'))
build = runpy.run_path(str(ROOT / 'tools/version.py'))
shell = shell.replace('@@VERSION@@', build['name']).replace('@@CODE@@', str(build['code']))
shell = shell.replace('@@LICENSE@@', html.escape((ROOT / 'LICENSE').read_text(encoding='utf-8')))
modules = '\n'.join(f.read_text(encoding='utf-8') for f in files)
clips = (ROOT / 'src/games/reef/clips.json').read_text(encoding='utf-8')
modules = modules.replace('/*REEF_CLIPS*/', clips)
modules = modules.replace('/*ORBIT_CLIPS*/', (ROOT / 'src/games/orbit/clips.json').read_text(encoding='utf-8'))
modules = modules.replace('/*FROST_CLIPS*/', (ROOT / 'src/games/frost/clips.json').read_text(encoding='utf-8'))
output = ROOT / 'assets' / 'index.html'
output.parent.mkdir(exist_ok=True)
output.write_text(shell.replace('/*MODULES*/', modules), encoding='utf-8', newline='\n')
