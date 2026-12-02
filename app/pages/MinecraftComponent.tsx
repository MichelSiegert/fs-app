/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { MinecraftData } from '../types/minecraft';

function getSkinHeadFromUsername(playerName: string) {
    return 'https://mineskin.eu/avatar/' + encodeURIComponent(playerName) + '/128.png';
}

function getPlayerDeaths(
    playerName: string,
    deathsByPlayer?: Record<string, number>
): number {
    if (!deathsByPlayer) return 0;
    return  +deathsByPlayer[playerName.toLowerCase()] || 0;
}

function getSkinImageFromUsername(playerName: string) {
    if (playerName !== '";') {
        return (
            <img
                src={getSkinHeadFromUsername(playerName)}
                alt={`Skin von ${playerName}`}
                className="h-15 w-15 object-contain"
            />
        );
    }
    return null;
}

function getPlayerRowEntry(
    playerName: string,
    deathsByPlayer?: Record<string, number>
) {
    if (!playerName || playerName.trim() === '' || playerName.includes(';')) {
        return null;
    }

    return (
        <tr
            key={playerName}
            className="align-middle bg-[#565656] text-white text-m border-[#7C7C7C] border-4"
        >
            <td>{getSkinImageFromUsername(playerName)}</td>
            <td>{playerName}</td>
            <td>{getPlayerDeaths(playerName, deathsByPlayer)}</td>
        </tr>
    );
}

export default function MinecraftComponent() {
    const [status, setStatus] = useState<MinecraftData>({
        online: false,
        ip: '149.222.157.250',
        port: 25565,
        version: '26.3',
        deathsByPlayer: {},
    });
    const [loading, setLoading] = useState(true);

    const serverAddress = 'minecraft.fsie-kiel.de';

    useEffect(() => {
        const fetchServerStatus = async () => {
            try {
                const res = await fetch('/api/minecraft');
                const data = await res.json();
                setStatus({
                    online: data.online ?? false,
                    ip: data.ip || serverAddress,
                    port: data.port ?? 25565,
                    players: data.players,
                    version: data.version || '26.3',
                    deathsUpdatedAt: data.deathsUpdatedAt ?? null,
                    deathsByPlayer: data.deathsByPlayer ?? {},
                });
            } catch (err) {
                console.error('Failed to fetch Minecraft status', err);
                setStatus((prev) => ({ ...prev, online: false }));
            } finally {
                setLoading(false);
            }
        };

        fetchServerStatus();
        const interval = setInterval(fetchServerStatus, 15000);
        return () => clearInterval(interval);
    }, [serverAddress]);

    const playerList = [...(status.players?.playerList ?? [])]
    .sort((a, b) => getPlayerDeaths(a, status.deathsByPlayer)-getPlayerDeaths(b, status.deathsByPlayer));

    return (
        <div className="bg-[url(/dirt_bg.png)] bg-repeat w-full content-center justify-items-center">
            <div className='w-full max-w-6xl justify-items-center px-5 grid gap-5 content-around animate-spin [animation-duration:4000s]'>
                <div
                    className={`bg-white max-w-6xl w-full font-mc  border-2 p-8 flex self-center items-center justify-between transition-all ${
                        status.online
                            ? 'text-green-500 border-green-600'
                            : 'text-rose-500 border-rose-600'
                    }`}
                >
                    <div className="flex items-center gap-6 w-full">
                        <div className="p-4 bg-white/20 ">
                            {status.online ? (
                                <Wifi className="w-14 h-14" />
                            ) : (
                                <WifiOff className="w-14 h-14" />
                            )}
                        </div>
                        <div>
                            <div className="text-2xl font-semibold opacity-90 uppercase tracking-wider">
                                Minecraft Server
                            </div>
                            <div className="text-6xl font-black">
                                {loading
                                    ? 'Prüfe...'
                                    : status.online
                                      ? 'ONLINE'
                                      : 'OFFLINE'}
                            </div>
                        </div>
                    </div>

                    <div className="text-right w-full">
                        <span className="text-5xl w-full font-extrabold bg-white/20 py-3 -2xl">
                            Java {status.version}
                        </span>
                    </div>
                </div>

                <div className=" justify-items-center text-center bg-white border-2 border-zinc-200 -3xl p-8 space-y-6 max-w-6xl">
                    <div className="flex flex-row items-center justify-between gap-4 border-b-2 border-zinc-100 pb-6">
                        <span className="text-3xl font-bold text-zinc-600">
                            Server Adresse:
                        </span>
                        <span className="text-6xl text-black tracking-tight">
                            minecraft.fsie-kiel.de
                            {status.port && status.port !== 25565
                                ? `:${status.port}`
                                : ''}
                        </span>
                    </div>

                    <div className="flex items-start justify-between gap-6 pt-2">
                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center justify-center gap-3">
                                <span className="text-3xl font-bold text-zinc-800">
                                    Schwierigkeit: Hard
                                </span>
                                <span className="text-zinc-300 text-2xl">•</span>
                                <span className="text-3xl font-bold text-rose-600 font-mono">
                                    keepInventory: false
                                </span>
                            </div>

                            <div className='text-2xl'>
                                Der Server nutzt eine Whitelist. Frag bei den
                                Fachschaftlern um da reinzukommen, wir leiten das an
                                den Server Admin weiter.
                            </div>

                            <p className="text-2xl text-zinc-600 leading-relaxed">
                                &quot;Don&apos;t worry, I&apos;ll save your progress,
                                always. Even your mistakes.&quot; Bennett Foddy
                            </p>
                        </div>
                    </div>
                </div>

                <div className="justify-between max-w-6xl w-full justify-items-center">
                    <div className="bg-white border-2 border-gray-200  p-6 flex items-center justify-between font-mc w-full">
                        <div className="w-full">
                            <div className="text-5xl font-bold text-gray-900">
                                <div>
                                    <span className="text-s text-gray-900 tracking-tight font-mc">
                                        Es sind {status.players?.online ?? 0}/
                                        {status.players?.max ?? 0} Spieler online
                                    </span>
                                    <div>
                                        <table className="border-black border-2 w-full">
                                            <thead>
                                                <tr className="bg-[#3B3B3B] text-white text-6xl">
                                                    <th className="p-2 text-left"></th>
                                                    <th className="p-2 text-left">Name</th>
                                                    <th className="p-2 text-left">Tode</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {playerList.map((playerName) =>
                                                    getPlayerRowEntry(
                                                        playerName,
                                                        status.deathsByPlayer
                                                    )
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}