#!/bin/bash
# Schließt Firefox und schaltet den Bildschirm aus.
export DISPLAY=:0
export XAUTHORITY=/home/fsie/.Xauthority

# Firefox sauber beenden, nach 15 s notfalls hart
pkill -TERM firefox
for i in $(seq 1 15); do
    pgrep firefox >/dev/null || break
    sleep 1
done
pgrep firefox >/dev/null && pkill -KILL firefox

# Bildschirm aus
xset dpms force off
