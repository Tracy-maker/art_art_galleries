"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";
import ThemeButton from "./ThemeButton";
import MusicButton from "./MusicButton";
export default function Navbar(){
 const path=usePathname()||"/";
 const [lang,setLang]=useState<"en"|"zh">("en");
 const zh=lang==="zh";
 useEffect(()=>{const l=localStorage.getItem("gallery-language")==="zh"?"zh":"en";setLang(l);document.documentElement.dataset.lang=l;document.documentElement.lang=l==="zh"?"zh-CN":"en";},[]);
 function change(){const l=zh?"en":"zh";document.documentElement.dataset.lang=l;document.documentElement.lang=l==="zh"?"zh-CN":"en";setLang(l);localStorage.setItem("gallery-language",l);}
 return <nav className="gallery-nav" aria-label={zh?"主导航":"Main navigation"}>
 <Link href="/" className="brand"><svg className="salon-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 46 Q16 12 37 8 Q49 7 53 19 Q58 31 42 37 Q29 43 18 38" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M12 49 L30 16 L45 49 M19 37 L38 37 M35 23 Q54 19 54 39 Q54 55 38 55 Q28 55 25 48 M43 39 L56 39" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><circle cx="54" cy="12" r="2" fill="currentColor"/></svg><span>{zh?"高航":"August Gao"}<small>{zh?"油画沙龙":"ART SALON"}</small></span></Link>
 <div className="nav-links"><Link href="/" aria-current={path==="/"?"page":undefined}>{zh?"首页":"Home"}</Link><Link href="/galleries" aria-current={path.startsWith("/galleries")?"page":undefined}>{zh?"作品":"Works"}</Link><Link href="/#artist">{zh?"画家":"Artist"}</Link></div>
 <div className="nav-controls"><ThemeButton zh={zh}/><MusicButton zh={zh}/><button className="control language-control" onClick={change} aria-label={zh?"切换至英文":"Switch to Chinese"}>{zh?"EN":"中文"}</button></div></nav>
}