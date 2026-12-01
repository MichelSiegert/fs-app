'use client';
/* eslint-disable @next/next/no-img-element */

export function ChristmasEventComponent() {
    const postId = 'DfivSoiiA2F';
    const slideTwoUrl = `https://www.instagram.com/fs_ing_cau/p/${postId}/?img_index=2`;

    return (
        <div className="relative w-full overflow-hidden bg-[#892779]">
            <section className="flex flex-col items-center justify-evenly gap-6 p-10">
                <h2 className="font-black tracking-tight text-white text-5xl">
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