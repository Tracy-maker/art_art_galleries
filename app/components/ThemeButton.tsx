"use client";
import {useTheme} from "next-themes";
import {useEffect,useState} from "react";
export default function ThemeButton(){
 const {setTheme,resolvedTheme,theme}=useTheme();
 const [mounted,setMounted]=useState(false);
 useEffect(()=>setMounted(true),[]);
 return <label className="light-control"><span aria-hidden="true">✧</span><select aria-label="Gallery lighting" className="control" value={mounted?(theme==="warm"?"warm":resolvedTheme==="dark"?"dark":"light"):"light"} onChange={e=>setTheme(e.target.value)}><option value="light">Day / 日光</option><option value="warm">Warm / 暖光</option><option value="dark">Stars / 星空</option></select></label>
}