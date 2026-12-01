'use client';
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

function getEmbedUrl(postId: string) {
    return `https://www.instagram.com/p/${postId}/?utm_source=ig_embed&utm_campaign=loading`;
}

function getSlideUrl(postId: string, index?: number) {
    const base = `https://www.instagram.com/fs_ing_cau/p/${postId}/`;
    return typeof index === 'number' ? `${base}?img_index=${index}` : base;
}
export function ChristmasEventComponent() {
    const postId = 'DfivSoiiA2F';
    const slideTwoUrl = `https://www.instagram.com/fs_ing_cau/p/${postId}/?img_index=2`;

    return (
        <div className="relative w-full overflow-hidden bg-[#892779]">
            <section className="flex flex-col items-center justify-evenly gap-6 p-6 sm:p-10">
                <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
                    Anstehende Weihnachtsfeier der CAU:
                </h2>

                <a
                    href={slideTwoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full max-w-3xl rounded-3xl bg-white p-3 shadow-2xl"
                >
                    <img
                        src="/punsch.jpg"
                        alt="Weihnachtsfeier der CAU, Infos"
                        className="w-full rounded-2xl"
                    />
                </a>

                <a
                    href={slideTwoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-3xl font-semibold text-white underline-offset-4 hover:underline"
                >
                    Interessiert? Mehr Infos auf Instagram
                </a>
            </section>
        </div>
    );
}