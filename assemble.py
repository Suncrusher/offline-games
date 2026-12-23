from pathlib import Path
import runpy
import sys

tools = Path(__file__).resolve().parent / "tools"
sys.path.insert(0, str(tools))
runpy.run_path(str(tools / "assemble.py"), run_name="__main__")
