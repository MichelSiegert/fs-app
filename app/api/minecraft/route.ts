import { NextResponse } from 'next/server';
import { status } from 'minecraft-server-util';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

export interface PlayerDeathEntry {
    name: string;
    tode: number;
}

export interface DeathData {
    aktualisiert?: string;
    spieler: PlayerDeathEntry[];
    studiengaenge?: unknown[];
}

function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const netInterface of interfaces[name]!) {
            if (netInterface.family === 'IPv4' && !netInterface.internal) {
                return netInterface.address;
            }
        }
    }
    return 'localhost';
}

async function loadDeaths(): Promise<DeathData> {
    try {
        const filePath = path.join(process.cwd(), 'public', 'death.json');
        const raw = await fs.readFile(filePath, 'utf-8');
        const parsed = JSON.parse(raw) as DeathData;
        return {
            ...parsed,
            spieler: Array.isArray(parsed.spieler) ? parsed.spieler : [],
        };
    } catch (err) {
        console.error('Failed to read /public/death.json:', err);
        return { spieler: [] };
    }
}

export async function GET() {
    const host = 'minecraft.fsie-kiel.de';
    const port = 25565;

    let online = false;
    let players = { online: 0, max: 0, playerList: [] as string[] };
    let version: string | null = null;

    const javaOptions = {
        timeout: 1000 * 5,
        enableSRV: true,
    };

    try {
        const response = await status(host, port, javaOptions);

        online = true;
        players = {
            online: response.players.online,
            max: response.players.max,
            playerList: response.players.sample?.map<string>((e) => e.name) ?? [],
        };
        version = response.version.name;
    } catch (error) {
        console.error('Failed to connect to local Minecraft server:', error);
    }

    const deathData = await loadDeaths();

    const deathsByPlayer: Record<string, number> = {};
    for (const entry of deathData.spieler) {
        if (entry?.name) {
            deathsByPlayer[entry.name.toLowerCase()] = entry.tode;
        }
    }

    return NextResponse.json({
        online,
        ip: getLocalIP(),
        port,
        players,
        version,
        deathsUpdatedAt: deathData.aktualisiert ?? null,
        deathsByPlayer,
    });
}