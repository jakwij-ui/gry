#!/bin/bash
# Buduje APK, które otwiera stronę gry. Potrzebne: aapt, dalvik-exchange, zipalign, apksigner, javac.
# Użycie: build.sh <android.jar> <klucz.p12> <plik z hasłem> <wynik.apk>
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); w=$(mktemp -d); mkdir -p $w/cls $w/dex
javac -nowarn --release 8 -cp "$1" -d $w/cls $here/src/pl/wyspy/tabliczka/Main.java
dalvik-exchange --dex --min-sdk-version=26 --output=$w/dex/classes.dex $w/cls
aapt package -f -M $here/AndroidManifest.xml -S $here/res -I "$1" -F $w/a.apk $w/dex
zipalign -f 4 $w/a.apk $w/b.apk
apksigner sign --ks "$2" --ks-pass file:"$3" --out "$4" $w/b.apk
apksigner verify --verbose "$4" | head -5
