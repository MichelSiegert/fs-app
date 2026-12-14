#!/bin/bash
# Am Wochenende kein Dashboard: Bildschirm aus und beenden (date +%u: 1 = Montag ... 7 = Sonntag)
DASHBOARD_WOCHENENDE="aus"   # "an" = auch Samstag und Sonntag starten
if [ "$DASHBOARD_WOCHENENDE" = "aus" ] && [ "$(date +%u)" -ge 6 ]; then
    xset dpms force off
    exit 0
fi

unclutter -idle 1 &

for i in {1..150}; do
    if curl -s -o /dev/null http://localhost:3000; then
        firefox --kiosk http://localhost:3000
        exit 0
    fi
    sleep 2
done
exit 1