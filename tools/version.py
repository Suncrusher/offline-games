"""Read the one version shared by the installed app and static site."""
from pathlib import Path
from xml.etree import ElementTree
import re
import sys

manifest = ElementTree.parse(Path(__file__).resolve().parents[1] / 'android/AndroidManifest.xml')
android = '{http://schemas.android.com/apk/res/android}'
name = manifest.getroot().attrib[android + 'versionName']
code = int(manifest.getroot().attrib[android + 'versionCode'])
if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', name):
    raise ValueError('Expected major.minor.patch in AndroidManifest.xml')
if __name__ == '__main__':
    print(code if '--code' in sys.argv else name)
