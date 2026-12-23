#!/bin/sh
# Versionnosto (CLAUDE.md › Julkaisu): sh tools/bump.sh VANHA UUSI [MVANHA MUUSI]   esim. sh tools/bump.sh 4.70 4.71 m0.28 m0.29
# Kolme lukua (käyttäjä 23.12.), kaikki index.html:ssä: window.HV juokseva versio (4.70 …, nousee JOKA erässä; myös kaikki ?v=, core.js __JSV, main.js __JSV2,
# boot.js __BJV, style.css --css-v), window.HVM moninpelin versio (m0.28 …, joka erässä), window.HVB iso versio (2.0, vain käyttäjän pyynnöstä – EI tällä työkalulla).
# Päävalikossa näkyy vain iso versio; kaikki kolme näkyvät asetusten alareunassa (settings.js #setVer).
cd "$(dirname "$0")/.." && sed -i "s/?v=$1/?v=$2/g; s/window.HV='$1'/window.HV='$2'/" index.html && \
sed -i "s/window.__JSV='$1'/window.__JSV='$2'/" js/core.js && sed -i "s/window.__JSV2='$1'/window.__JSV2='$2'/" js/main.js && \
sed -i "s/window.__BJV='$1'/window.__BJV='$2'/" js/boot.js && sed -i "s/--css-v:'$1'/--css-v:'$2'/" css/style.css && \
if [ -n "$4" ]; then sed -i "s/window.HVM='$3'/window.HVM='$4'/" index.html; fi && grep -c "$2" index.html
