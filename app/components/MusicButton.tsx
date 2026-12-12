"use client";

import { useRef,useState } from "react";

export default function MusicButton() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing,setPlaying] = useState(false);
  const [track,setTrack] = useState("/music1.mp3");
  const [blocked,setBlocked] = useState(false);
  async function toggle() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) { player.pause(); return; }
    try { setBlocked(false); await player.play(); }
    catch { setBlocked(true); }
  }
  function select(value: string) {
    const player = audio.current;
    if (!player) return;
    const wasPlaying = !player.paused;
    setTrack(value);
    player.src = value;
    if (wasPlaying) player.play().catch(() => setBlocked(true));
  }
  return <div className="salon-music">
    <audio ref={audio} src={track} loop preload="none"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setPlaying(false)} />
    <button type="button" className="salon-icon-button" onClick={toggle} aria-label={playing ? "Pause music" : "Play music"} aria-pressed={playing}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        {playing ? <path d="M9 5v14M15 5v14" strokeWidth="2.5"/> : <><path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="17" rx="3" ry="2"/><ellipse cx="17" cy="15" rx="3" ry="2"/></>}
      </svg>
    </button>
    {playing && <select aria-label="Select music" value={track} onChange={event => select(event.target.value)}>
      <option value="/music1.mp3">Track 1</option><option value="/music2.mp3">Track 2</option>
    </select>}
    {blocked && <span role="status" className="salon-music-note">Music couldn’t start.</span>}
  </div>;
}
