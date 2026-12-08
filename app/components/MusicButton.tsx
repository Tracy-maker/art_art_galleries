"use client";
import {useRef,useState} from "react";
export default function MusicButton(){
 const audio=useRef<HTMLAudioElement>(null);
 const [playing,setPlaying]=useState(false);
 const [track,setTrack]=useState("/music1.mp3");
 async function toggle(){const a=audio.current;if(!a)return;if(!a.paused){a.pause();return;}try{await a.play();}catch{setPlaying(false);}}
 function select(v:string){const a=audio.current;if(!a)return;const wasPlaying=!a.paused;setTrack(v);a.src=v;if(wasPlaying)a.play().catch(()=>setPlaying(false));}
 return <div className="music-controls"><audio ref={audio} src={track} loop preload="none" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setPlaying(false)}/><select className="control" aria-label="Music track" value={track} onChange={e=>select(e.target.value)}><option value="/music1.mp3">Music 1</option><option value="/music2.mp3">Music 2</option></select><button className="control music-toggle" onClick={toggle} aria-label={playing?"Pause music":"Play music"}>{playing?"Ⅱ":"♫"}</button></div>
}