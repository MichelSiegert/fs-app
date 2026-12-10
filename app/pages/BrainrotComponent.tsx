'use client';

import { useEffect, useRef, useState } from 'react';

const VIDEOS = ['surfer.mp4', 'parkour.mp4', 'duel.mp4'];
const END_BUFFER_SECONDS = 30;

export default function BrainrotComponent() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>(VIDEOS[0]);

  
  useEffect(() => {
    const randomVideo = VIDEOS[Math.floor(Math.random() * VIDEOS.length)];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSrc(randomVideo);
  }, []);

  const seekToRandomStart = () => {
    const video = videoRef.current;
    if (!video) return;

    const maxStart = video.duration - END_BUFFER_SECONDS;
    video.currentTime = maxStart > 0 ? Math.random() * maxStart : 0;
    video.play().catch(() => {});
  };

  return (
    <section className="relative flex items-center justify-center w-screen h-screen bg-black overflow-hidden group select-none">
      
        <video
          ref={videoRef}
          src={src}
          autoPlay
          muted
          playsInline
          onLoadedMetadata={seekToRandomStart}
          className="w-full h-full cursor-pointer object-contain"
        />
      
    </section>
  );
}