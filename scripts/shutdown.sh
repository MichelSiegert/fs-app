#!/bin/bash
# Stoppt den MC-Server, stellt den Wecker auf WECKZEIT und schaltet den Rechner aus.
# Uhrzeiten stehen in shutdown.conf. Die Warnungen aufm MC-Server davor macht shutdown-warning.sh.

source "$(dirname "$(readlink -f "$0")")/shutdown.conf"

cd /home/fsie/minecraft
PW=$(grep '^rcon.password=' server.properties | cut -d= -f2-)
PORT=$(grep '^rcon.port=' server.properties | cut -d= -f2-)
rcon() { /home/fsie/mcrcon/mcrcon -P "${PORT:-25575}" -p "$PW" "$@"; }

# Zeitpunkt des nächsten Shutdowns (liegt die Uhrzeit heute schon zurueck: morgen)
ZIEL=$(date -d "$SHUTDOWN" +%s)
[ "$ZIEL" -le "$(date +%s)" ] && ZIEL=$((ZIEL + 86400))
WARTEN=$(( ZIEL - $(date +%s) ))
[ "$WARTEN" -gt 0 ] && sleep "$WARTEN"

# Server sauber stoppen (Paper speichert die MC-Welt)
rcon "stop"
sleep 20

# nächstes Vorkommen von WECKZEIT (liegt es heute schon in der Vergangenheit, dann morgen)
WECKEN=$(date -d "$WECKZEIT" +%s)
[ "$WECKEN" -le "$(date +%s)" ] && WECKEN=$((WECKEN + 86400))

/usr/sbin/rtcwake -m no -t "$WECKEN" && /usr/bin/systemctl poweroff
