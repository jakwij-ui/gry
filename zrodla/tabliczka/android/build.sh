#!/bin/bash
# Buduje APK. Potrzebne: aapt, dalvik-exchange, zipalign, apksigner, javac.
# Użycie: build.sh <index.html> <android.jar> <klucz.p12> <plik z hasłem> <wynik.apk>
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); w=$(mktemp -d); mkdir -p $w/assets $w/cls $w/dex
cp "$1" $w/assets/index.html; cp -r "$(dirname "$1")/v" $w/assets/v; rm -f $w/assets/v/czasy.json
javac -nowarn --release 8 -cp "$2" -d $w/cls $here/src/pl/wyspy/tabliczka/Main.java
dalvik-exchange --dex --min-sdk-version=26 --output=$w/dex/classes.dex $w/cls
aapt package -f -0 mp3 -M $here/AndroidManifest.xml -S $here/res -A $w/assets -I "$2" -F $w/a.apk $w/dex
zipalign -f 4 $w/a.apk $w/b.apk
apksigner sign --ks "$3" --ks-pass file:"$4" --out "$5" $w/b.apk
apksigner verify --verbose "$5" | head -5
