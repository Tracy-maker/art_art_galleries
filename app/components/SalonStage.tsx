"use client";
import {useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {gallery} from "../lib/interface";
export default function SalonStage({works}:{works:gallery[]}){
 const [index,setIndex]=useState(0);
 const work=works[index];
 const prev=works.length>1?works[(index+works.length-1)%works.length]:null;
 const next=works.length>2?works[(index+1)%works.length]:null;
 function move(n:number){if(works.length)setIndex(i=>(i+n+works.length)%works.length)}
 return <section className="salon-hero">
 <div className="salon-room" aria-hidden="true"><div className="salon-ceiling"/><div className="salon-column left"/><div className="salon-column right"/><div className="salon-floor"/><div className="salon-light-pool"/><div className="salon-wall-moulding"/></div>
 <div className="salon-hero-copy"><p className="eyebrow"><span className="en">AUGUST GAO · MELBOURNE</span><span className="zh">高航 · 墨尔本</span></p><h1><span className="en">Art<br/><em>Gallery</em></span><span className="zh">艺术画廊</span></h1><div className="salon-rule"/><p className="salon-tagline"><span className="en">A quiet encounter<br/>with light and colour.</span><span className="zh">在光影与色彩中，<br/>遇见生活的诗意。</span></p><Link href="/galleries" className="gallery-cta"><span className="en">Explore the gallery</span><span className="zh">走进展厅</span> →</Link></div>
 <div className="salon-display"><div className="salon-visitors" aria-hidden="true"/><div className="salon-floral salon-floral-left" aria-hidden="true"/><div className="salon-floral salon-floral-right" aria-hidden="true"/>{prev&&<div className="side-art side-left ornate-frame"><div className="side-canvas"><Image src={prev.imageUrl} fill sizes="150px" alt="" className="painting"/></div></div>}
 {work?<Link className="salon-master-frame ornate-frame" href={`/galleries/${work.slug.current}`}><div className="master-canvas"><Image key={work._id} src={work.imageUrl} alt={work.title} fill priority sizes="(max-width:720px) 85vw, 48vw" className="master-art"/></div></Link>:<div className="salon-no-works"><span className="en">Explore the collection</span><span className="zh">欣赏艺术收藏</span></div>}
 {next&&<div className="side-art side-right ornate-frame"><div className="side-canvas"><Image src={next.imageUrl} fill sizes="150px" alt="" className="painting"/></div></div>}
 {works.length>1&&<div className="salon-pagination"><button onClick={()=>move(-1)} aria-label="Previous artwork">‹</button>{works.map((g,i)=><button key={g._id} className="salon-dot" onClick={()=>setIndex(i)} aria-label={`Artwork ${i+1}`} aria-pressed={i===index}/>)}<button onClick={()=>move(1)} aria-label="Next artwork">›</button></div>}</div>
 <aside className="salon-hero-info"><p className="eyebrow"><span className="en">ON DISPLAY</span><span className="zh">展出作品</span></p>{work&&<><h2>{work.title}</h2><p className="salon-overview">{work.overview}</p><Link href={`/galleries/${work.slug.current}`} className="view-art"><span className="en">Discover the work</span><span className="zh">欣赏作品</span> →</Link></>}<a className="salon-contact" href="mailto:augustehang@gmail.com"><span className="en">Artwork enquiries</span><span className="zh">作品咨询</span> →</a><a className="salon-social" href="https://instagram.com/ha.ng2512?igshid=MzRlODBiNWFlZA==" target="_blank" rel="noopener noreferrer">Instagram</a></aside>
 </section>
}