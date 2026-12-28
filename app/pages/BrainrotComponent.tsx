'use client';

import { useEffect, useRef, useState } from 'react';
import { useDashboardPaused } from '../context/DashboardPauseContext';

const VIDEOS = ['surfer.mp4', 'parkour.mp4', 'duel.mp4', 'ExMat.mp4'];
const END_BUFFER_SECONDS = 30;

export default function BrainrotComponent() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>(VIDEOS[0]);
  const paused = useDashboardPaused();
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
    const video = videoRef.current;
    if (!video) return;
    if (paused) video.pause();
    else video.play().catch(() => {});
  }, [paused]);

  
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
    if (pausedRef.current) video.pause();
    else video.play().catch(() => {});
  };

  return (
    <section className="relative flex items-center justify-center w-screen h-screen bg-black overflow-hidden group select-none">
      
        <video
          ref={videoRef}
          src={src}
          autoPlay={!paused}
          muted
          playsInline
          onLoadedMetadata={seekToRandomStart}
          className="w-full h-full cursor-pointer object-contain"
        />
      
    </section>
  );
}