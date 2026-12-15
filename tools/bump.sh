#!/bin/sh
# Versionnosto (CLAUDE.md › Julkaisu): sh tools/bump.sh VANHA UUSI [MVANHA MUUSI]   esim. sh tools/bump.sh 4.44 4.45 m0.01 m0.02
# Päivittää index.html (versio, window.HV, kaikki ?v=), core.js __JSV, main.js __JSV2, boot.js __BJV, style.css --css-v.
# v4.44 ONLINE: moninpelin versio (mX.XX) näkyy valikossa versionumeron perässä ("versio 4.44 m0.01", index.html .mMv) – nosta se joka erässä (3. ja 4. argumentti).
cd "$(dirname "$0")/.." && sed -i "s/?v=$1/?v=$2/g; s/versio $1/versio $2/; s/window.HV='$1'/window.HV='$2'/" index.html && \
sed -i "s/window.__JSV='$1'/window.__JSV='$2'/" js/core.js && sed -i "s/window.__JSV2='$1'/window.__JSV2='$2'/" js/main.js && \
sed -i "s/window.__BJV='$1'/window.__BJV='$2'/" js/boot.js && sed -i "s/--css-v:'$1'/--css-v:'$2'/" css/style.css && \
if [ -n "$4" ]; then sed -i "s/class=\"mMv\">$3</class=\"mMv\">$4</" index.html; fi && grep -c "$2" index.html
