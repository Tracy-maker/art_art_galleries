"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect,useState } from "react";
import ThemeButton from "./ThemeButton";
import MusicButton from "./MusicButton";
export default function Navbar(){
 const path=usePathname() || "/";
 const [lang,setLang]=useState("en");
 useEffect(()=>{const l=localStorage.getItem("gallery-language")==="zh"?"zh":"en";setLang(l);document.documentElement.dataset.lang=l;document.documentElement.lang=l==="zh"?"zh-CN":"en";},[]);
 function change(){const l=lang==="en"?"zh":"en";setLang(l);document.documentElement.dataset.lang=l;document.documentElement.lang=l==="zh"?"zh-CN":"en";localStorage.setItem("gallery-language",l);}
 return <nav className="gallery-nav"><Link href="/" className="brand"><Image src="https://i.ibb.co/tcTYJh0/Wechat-IMG6490.png" width={350} height={210} alt="Gallery logo" className="brand-logo"/><span><span className="en">August Gao</span><span className="zh">高航</span><small>ART GALLERY</small></span></Link><div className="nav-links"><Link href="/" aria-current={path==="/"?"page":undefined}><span className="en">Artist</span><span className="zh">艺术家</span></Link><Link href="/galleries" aria-current={path.startsWith("/galleries")?"page":undefined}><span className="en">Gallery</span><span className="zh">展厅</span></Link></div><div className="nav-controls"><button className="control" onClick={change} aria-label="Switch language">{lang==="en"?"中文":"EN"}</button><ThemeButton/><MusicButton/></div></nav>
}