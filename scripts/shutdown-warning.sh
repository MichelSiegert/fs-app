#!/bin/bash
# Warnungen, Backup und Countdown vor dem Herunterfahren auf dem MC-Server.
# Uhrzeiten stehen in shutdown.conf. Das Herunterfahren macht shutdown.sh.

source "$(dirname "$(readlink -f "$0")")/shutdown.conf"

cd /home/fsie/minecraft
PW=$(grep '^rcon.password=' server.properties | cut -d= -f2-)
PORT=$(grep '^rcon.port=' server.properties | cut -d= -f2-)

rcon() { /home/fsie/mcrcon/mcrcon -P "${PORT:-25575}" -p "$PW" "$@"; }

# Zeitpunkt des nächsten Shutdowns (liegt die Uhrzeit heute schon zurueck: morgen)
ZIEL=$(date -d "$SHUTDOWN" +%s)
[ "$ZIEL" -le "$(date +%s)" ] && ZIEL=$((ZIEL + 86400))

# wartet bis <Sekunden> vor dem Shutdown (ist das vorbei, geht es sofort weiter)
vorher() { local s=$(( ZIEL - $1 - $(date +%s) )); [ $s -gt 0 ] && sleep $s; }

meldung() {
  rcon "tellraw @a [{\"text\":\"[Server] \",\"color\":\"#85C3DF\"},{\"text\":\"$1\",\"color\":\"#EAB814\"}]" \
       "title @a actionbar {\"text\":\"$1\",\"color\":\"#85C3DF\"}" \
       "execute as @a at @s run playsound minecraft:block.bell.use master @s ~ ~ ~ 1 1"
}

# Ton für alle Spieler: ton <sound> <tonhoehe>
ton() { rcon "execute as @a at @s run playsound minecraft:$1 master @s ~ ~ ~ 1 $2"; }

vorher 1800; meldung "Der Server f\u00e4hrt in 30 Minuten herunter."
vorher 900;  meldung "Der Server f\u00e4hrt in 15 Minuten herunter."

# Backup ueber EssentialsX (/backup speichert die Welt selbst und führt backup.sh aus)
vorher 600;  rcon "backup"

vorher 300;  meldung "Der Server f\u00e4hrt in 5 Minuten herunter."
vorher 60;   meldung "Der Server f\u00e4hrt in 1 Minute herunter. Ab ${WECKZEIT#0} Uhr ist er wieder online."
rcon "save-all flush"

# Countdown der letzten 10 Sekunden im Chat, ab 5 zusaetzlich gross auf dem Bildschirm.
# Startet 2 Sekunden früher, damit "Gute Nacht" vor dem Shutdown noch ankommt.
# Töne: bei 5, 4, 3, 2, 1 Bit-Ton von hell nach dunkel, bei 0 Beacon aus.
vorher 12
rcon "title @a times 0 25 5"
for i in 10 9 8 7 6 5 4 3 2 1; do
  rcon "tellraw @a [{\"text\":\"[Server] \",\"color\":\"#85C3DF\"},{\"text\":\"Herunterfahren in $i\",\"color\":\"#D67B19\"}]"
  if [ $i -le 5 ]; then
    rcon "title @a subtitle {\"text\":\"Server f\u00e4hrt herunter\",\"color\":\"#EAB814\"}" \
         "title @a title {\"text\":\"$i\",\"color\":\"#85C3DF\",\"bold\":true}"
  fi
  case $i in
    5) ton block.note_block.bit 1.75 ;;
    4) ton block.note_block.bit 1.5 ;;
    3) ton block.note_block.bit 1.25 ;;
    2) ton block.note_block.bit 1.0 ;;
    1) ton block.note_block.bit 0.75 ;;
  esac
  sleep 1
done
rcon "title @a subtitle {\"text\":\"Bis morgen!\",\"color\":\"#EAB814\"}" \
     "title @a title {\"text\":\"Gute Nacht\",\"color\":\"#85C3DF\"}"
ton block.beacon.deactivate 1

# Läuft der Server 30 Sekunden nach dem Shutdown noch, kommt folgedne Meldung:
sleep 30
rcon "tellraw @a [{\"text\":\"[Server] \",\"color\":\"#85C3DF\"},{\"text\":\"Ups, Herunterfahren hat wohl doch nicht geklappt... naja, egal\",\"color\":\"#EAB814\"}]" 2>/dev/null
