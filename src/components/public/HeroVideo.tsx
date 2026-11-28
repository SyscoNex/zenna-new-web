"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

const reducedMotion = "(prefers-reduced-motion: reduce)";
type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };

function connection() {
  return (navigator as Navigator & { connection?: Connection }).connection;
}

function subscribe(update: () => void) {
  const motion = window.matchMedia(reducedMotion);
  const network = connection();
  motion.addEventListener("change", update);
  network?.addEventListener("change", update);
  return () => {
    motion.removeEventListener("change", update);
    network?.removeEventListener("change", update);
  };
}

function canAutoplay() {
  const network = connection();
  return !window.matchMedia(reducedMotion).matches && !network?.saveData && !["slow-2g", "2g"].includes(network?.effectiveType ?? "");
}

export default function HeroVideo({ src }: { src: string }) {
  const preferAutoplay = useSyncExternalStore(subscribe, canAutoplay, () => false);
  const video = useRef<HTMLVideoElement>(null);
  const [preference, setPreference] = useState<"play" | "pause" | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const load = !failed && (preferAutoplay || preference !== null);
  const isPlaying = load && playing;
  const play = preference === "play" || (preference === null && preferAutoplay);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (!play) {
      element.pause();
      return;
    }
    element.muted = true;
    void element.play().catch(() => {});
  }, [load, play]);

  function toggle() {
    if (isPlaying) {
      video.current?.pause();
      setPreference("pause");
      return;
    }
    setPreference("play");
    if (video.current) {
      video.current.muted = true;
      void video.current.play().catch(() => {});
    }
  }

  if (failed) return null;
  return <>
    {load && <video ref={video} src={src} muted loop playsInline preload="none" aria-hidden="true"
      className={isPlaying ? "hero-clip is-playing" : "hero-clip"}
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />}
    <button type="button" className="hero-video-control" onClick={toggle} aria-label={isPlaying ? "Pause background video" : "Play background video"}>
      {isPlaying ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
    </button>
  </>;
}
