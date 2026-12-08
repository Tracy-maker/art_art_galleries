"use client";
import {useTheme} from "next-themes";
import {useEffect,useState} from "react";
export default function ThemeButton({zh=false}:{zh?:boolean}){
 const {setTheme,resolvedTheme,theme}=useTheme();const [mounted,setMounted]=useState(false);
 useEffect(()=>setMounted(true),[]);
 const selected=mounted?(theme==="warm"?"warm":resolvedTheme==="dark"?"dark":"light"):"light";
 return <div className="lighting-switch" role="group" aria-label={zh?"展厅灯光":"Gallery lighting"}>{[{id:"light",icon:"☀",en:"Daylight",zh:"日光"},{id:"warm",icon:"◐",en:"Warm light",zh:"暖光"},{id:"dark",icon:"☾",en:"Starlight",zh:"星空"}].map(m=><button key={m.id} type="button" className="light-choice" aria-pressed={selected===m.id} aria-label={zh?m.zh:m.en} title={zh?m.zh:m.en} onClick={()=>setTheme(m.id)}><span aria-hidden="true">{m.icon}</span><span className="light-name">{zh?m.zh:m.en}</span></button>)}</div>
}