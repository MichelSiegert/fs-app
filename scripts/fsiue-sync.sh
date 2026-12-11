#!/bin/bash
# Synchronisiert die Daten fuer das Datapack fsiue:
#  - /tode:   Reihenfolge der Spieler nach Anzahl der Tode
#  - /sgtode: Tode pro Studiengang
#  - Gesamtzahl der Tode fuer die Server-Meilensteine
#  - Fake-Profs aus profs.txt
# und schreibt tode.json fuer das Dashboard.
# RCON-Passwort und -Port werden aus server.properties gelesen.
# profs.txt liegt in /home/fsie/minecraft/fsiue/ (nicht im Repo), tode.json landet neben diesem Skript.

export SKRIPT_DIR="$(dirname "$(readlink -f "$0")")"

python3 - <<'EOF'
import json, os, re, subprocess, datetime

SERVER   = "/home/fsie/minecraft"
MCRCON   = "/home/fsie/mcrcon/mcrcon"
PROFS    = f"{SERVER}/fsiue/profs.txt"   # bewusst ausserhalb des Git-Repos
JSON_OUT = os.path.join(os.environ["SKRIPT_DIR"], "..", "public", "death.json")

STUDIENGAENGE = [  # Team, Kuerzel, Farbe
    ("sg_e",    "E",    "gold"),
    ("sg_inf",  "INF",  "green"),
    ("sg_me",   "ME",   "red"),
    ("sg_ming", "MING", "aqua"),
    ("sg_wing", "WING", "yellow"),
    ("sg_cs",   "CS",   "light_purple"),
    ("sg_met",  "MET",  "blue"),
    ("sg_mcs",  "MCS",  "dark_purple"),
    ("sg_mbt",  "MBT",  "dark_green"),
    ("sg_jura", "JURA", "dark_aqua"),
    ("sg_gast", "Gast", "gray"),
]

props = {}
for zeile in open(f"{SERVER}/server.properties", encoding="utf-8"):
    if "=" in zeile and not zeile.startswith("#"):
        k, v = zeile.split("=", 1)
        props[k.strip()] = v.strip()
PW, PORT = props.get("rcon.password", ""), props.get("rcon.port", "25575")

def rcon(cmd):
    r = subprocess.run([MCRCON, "-c", "-P", PORT, "-p", PW, cmd],
                       capture_output=True, text=True)
    return r.stdout.strip()

def snbt(s):
    # Anfuehrungszeichen und Backslashes entfernen, Umlaute als \u-Escape
    s = s.replace("\\", "").replace('"', "'")
    return "".join(c if ord(c) < 128 else f"\\u{ord(c):04x}" for c in s)

def liste_schreiben(storage, eintraege):
    rcon(f"data remove storage {storage} neu")
    if not eintraege:
        rcon(f"data modify storage {storage} liste set value []")
        return
    for e in eintraege:
        rcon(f"data modify storage {storage} neu append value {e}")
    rcon(f"data modify storage {storage} liste set from storage {storage} neu")

def tode_von(name):
    m = re.search(r"has (-?\d+)", rcon(f"scoreboard players get {name} tode"))
    if m:
        return int(m.group(1))
    rcon(f"scoreboard players add {name} tode 0")
    return 0

# --- /tode ---
namen = sorted({u["name"] for u in json.load(open(f"{SERVER}/usercache.json", encoding="utf-8"))},
               key=str.lower)
tode = {n: tode_von(n) for n in namen}
spieler = sorted(tode.items(), key=lambda x: (-x[1], x[0].lower()))
liste_schreiben("fsiue:tode", [f'{{n:"{n}"}}' for n, _ in spieler])

# --- Gesamtzahl der Tode fuer die Server-Meilensteine (je 100) ---
# Das Datapack zaehlt jeden Tod sofort mit; hier wird der Zaehler korrigiert.
# Beim allerersten Lauf werden bereits erreichte Hunderter als gemeldet markiert.
gesamt = sum(tode.values())
rcon(f"scoreboard players set #gesamt fsiue {gesamt}")
if "has" not in rcon("scoreboard players get #init fsiue"):
    rcon(f"scoreboard players set #ms_letzter fsiue {gesamt // 100}")
    rcon("scoreboard players set #init fsiue 1")

# --- /sgtode ---
sg = []
for team, kurz, farbe in STUDIENGAENGE:
    m = re.search(r"has \d+ member.*?:\s*(.+)$", rcon(f"team list {team}"))
    mitglieder = [x.strip() for x in m.group(1).split(",")] if m else []
    if not mitglieder:
        continue
    summe = sum(tode[n] if n in tode else tode_von(n) for n in mitglieder)
    sg.append({"kurz": kurz, "farbe": farbe, "tode": summe, "anzahl": len(mitglieder),
               "schnitt": f"{summe / len(mitglieder):.1f}".replace(".", ",")})
sg.sort(key=lambda x: (-x["tode"], -x["anzahl"]))
liste_schreiben("fsiue:sg", [
    f'{{platz:{i},kurz:"{s["kurz"]}",farbe:"{s["farbe"]}",tode:{s["tode"]},'
    f'anzahl:{s["anzahl"]},schnitt:"{s["schnitt"]}"}}'
    for i, s in enumerate(sg, 1)])
rcon(f'data modify storage fsiue:sg stand set value "{datetime.datetime.now():%H:%M}"')

# --- Fake-Profs ---
if os.path.exists(PROFS):
    profs = []
    for zeile in open(PROFS, encoding="utf-8"):
        zeile = zeile.strip()
        if not zeile or zeile.startswith("#") or ":" not in zeile:
            continue
        name, text = (t.strip() for t in zeile.split(":", 1))
        if name and text:
            profs.append(f'{{name:"{snbt(name)}",text:"{snbt(text)}"}}')
    liste_schreiben("fsiue:prof", profs)

# --- Dashboard ---
json.dump({
    "aktualisiert": datetime.datetime.now().isoformat(timespec="seconds"),
    "spieler": [{"name": n, "tode": t} for n, t in spieler],
    "studiengaenge": [{"kuerzel": s["kurz"], "tode": s["tode"],
                       "spieler": s["anzahl"], "schnitt": s["schnitt"]} for s in sg],
}, open(JSON_OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

print(f"{len(spieler)} Spieler, {len(sg)} Studiengaenge synchronisiert")
EOF
