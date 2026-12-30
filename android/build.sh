#!/bin/bash
set -eu
project="$PWD"
python3 assemble.py
mkdir -p ../kit
cd ../kit
m=https://repo.maven.apache.org/maven2
g=https://dl.google.com/dl/android/maven2/com/android/tools/build
for p in $m/com/google/android/android/4.1.1.4/android-4.1.1.4.jar $m/org/eclipse/jdt/ecj/3.33.0/ecj-3.33.0.jar $m/com/jakewharton/android/repackaged/dalvik-dx/9.0.0_r3/dalvik-dx-9.0.0_r3.jar $g/aapt2/8.2.2-10154469/aapt2-8.2.2-10154469-linux.jar $g/apksig/8.2.2/apksig-8.2.2.jar; do test -s "${p##*/}" || curl -fsSLO "$p"; done
unzip -oq aapt2*.jar aapt2
chmod +x aapt2
src="$project"
python3 "$src/tools/app_icons.py" launcher-res
./aapt2 compile --dir launcher-res -o launcher.zip
./aapt2 link -I android*.jar --manifest "$src/android/AndroidManifest.xml" -A "$src/assets" -o game.zip launcher.zip
java -jar ecj*.jar -8 -proc:none -cp android-4.1.1.4.jar -d classes "$src/android/Game.java"
java -cp 'dalvik-dx-9.0.0_r3.jar' com.android.dx.command.Main --dex --output=classes.dex classes
zip -0 game.zip classes.dex
java -jar ecj*.jar -17 -proc:none -cp apksig-8.2.2.jar -d . "$src/android/Sign.java"
umask 077
test -f password || openssl rand -hex 24 >password
export PASS=$(cat password)
test -f key.p12 || keytool -genkeypair -keystore key.p12 -storetype PKCS12 -storepass:env PASS -alias game -keyalg RSA -validity 10000 -dname CN=Spielbucht
java -cp '.:apksig-8.2.2.jar' Sign "$(python3 "$src/tools/version.py")"
