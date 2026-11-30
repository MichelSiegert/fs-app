
'use client';

import { useEffect } from 'react';

/* eslint-disable @next/next/no-img-element */

declare global {
    interface Window {
        instgrm?: {
            Embeds?: {
                process: () => void;
            };
        };
    }
}

function getFullUrl(postId: string){
    return "https://www.instagram.com/p/" + postId + "/?utm_source=ig_embed&utm_campaign=loading"
}

export function ChristmasEventComponent() {
    const postId ='DgDQxBtuyQZ'
    const postUrl = getFullUrl(postId);
     const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=384x384&color=041a10&bgcolor=ffffff&margin=0&data=${encodeURIComponent(postUrl)}`;

    useEffect(() => {
        if (window.instgrm?.Embeds) {
            window.instgrm.Embeds.process();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://www.instagram.com/embed.js';
        script.async = true;
        script.onload = () => {
            window.instgrm?.Embeds?.process();
        };

        document.body.appendChild(script);
    }, []);

    return (
        <div className="bg-[#892779] w-full">
            <section className="justify-items-center ">
                <div className="flex pointer-events-none absolute -top-28 -left-28 h-96 " />
                    <div className="pointer-events-none absolute -right-28 -bottom-28 h-96  max-w-6xl bg-green-50" />
                        <div className="relative z-10 flex h-full 
                        w-full flex-col items-center 
                        justify-evenly gap-8 rounded-4xl
                        p-6 sm:p-12">

                            <header className="space-y-4">
                                <h2 className="text-4xl  font-black tracking-tight text-white sm:text-6xl">
                                    Anstehende <span className=""> CAU </span> Events:
                                </h2>
                            </header>



                            <div className="rounded-3xl bg-white p-4 shadow-2xl max-w-6xl max-h-2xl">
                                {/* Instagram */}
                                <div className="w-full max-h-600 justify-center rounded-2xl justify-items-center">
                                    <blockquote
                                        className="instagram-media w-5xl"
                                        data-instgrm-version="14"
                                        data-instgrm-permalink= {postUrl}
                                    >
                                    </blockquote>
                                </div>
                            </div>
                    
                            <div className="text-3xl text-white">
                                Interessiert? Mehr Infos auf Instagram!
                            </div>
                            
                </div>
            </section>
        </div>
    );
}
