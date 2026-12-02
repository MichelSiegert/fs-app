#!/bin/bash
# Warnungen, Backup und Countdown vor dem naechtlichen Herunterfahren.
# Cron (Startzeit egal, Hauptsache vor SHUTDOWN minus 30 Minuten):
# 0 18 * * * /home/fsie/minecraft/warnung.sh >> /home/fsie/warnung.log 2>&1

SHUTDOWN="00:00"   # Uhrzeit, zu der der Server heruntergefaehrt wird

cd /home/fsie/minecraft
PW=$(grep '^rcon.password=' server.properties | cut -d= -f2-)
PORT=$(grep '^rcon.port=' server.properties | cut -d= -f2-)

rcon() { /home/fsie/mcrcon/mcrcon -P "${PORT:-25575}" -p "$PW" "$@"; }

# Zeitpunkt des naechsten Shutdowns (liegt die Uhrzeit heute schon zurueck: morgen)
ZIEL=$(date -d "$SHUTDOWN" +%s)
[ "$ZIEL" -le "$(date +%s)" ] && ZIEL=$((ZIEL + 86400))

# wartet bis <Sekunden> vor dem Shutdown (ist das vorbei, geht es sofort weiter)
vorher() { local s=$(( ZIEL - $1 - $(date +%s) )); [ $s -gt 0 ] && sleep $s; }

meldung() {
  rcon "tellraw @a [{\"text\":\"[Server] \",\"color\":\"gold\"},{\"text\":\"$1\",\"color\":\"yellow\"}]" \
       "title @a actionbar {\"text\":\"$1\",\"color\":\"gold\"}"
}

vorher 1800; meldung "Der Server f\u00e4hrt in 30 Minuten herunter."
vorher 900;  meldung "Der Server f\u00e4hrt in 15 Minuten herunter."

# Backup ueber EssentialsX (/backup speichert die Welt selbst und fuehrt backup.sh aus)
vorher 600;  rcon "backup"

vorher 300;  meldung "Der Server f\u00e4hrt in 5 Minuten herunter."
vorher 60;   meldung "Der Server f\u00e4hrt in 1 Minute herunter. Bis morgen!"
rcon "save-all flush"

# Countdown der letzten 10 Sekunden im Chat, ab 5 zusaetzlich gross auf dem Bildschirm
vorher 10
rcon "title @a times 0 25 5"
for i in 10 9 8 7 6 5 4 3 2 1; do
  rcon "tellraw @a [{\"text\":\"[Server] \",\"color\":\"gold\"},{\"text\":\"Herunterfahren in $i\",\"color\":\"red\"}]"
  if [ $i -le 5 ]; then
    rcon "title @a subtitle {\"text\":\"Server f\u00e4hrt herunter\",\"color\":\"yellow\"}" \
         "title @a title {\"text\":\"$i\",\"color\":\"gold\",\"bold\":true}"
  fi
  sleep 1
done
rcon "title @a subtitle {\"text\":\"Bis morgen!\",\"color\":\"yellow\"}" \
     "title @a title {\"text\":\"Gute Nacht\",\"color\":\"gold\"}"
