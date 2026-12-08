import Link from "next/link";
import { client } from "../lib/sanity";
import Image from "next/image";
import { gallery } from "../lib/interface";

async function getData() {
  const query = `*[_type == "gallery"] {
    title,
    overview,
    _id,
    "imageUrl": image.asset->url,
    slug,
    _createdAt
  }`;
  
  const data = await client.fetch(query);
  return data;
}

export default async function galleries(){
 const data=(await getData()) as gallery[];
 return <section className="exhibition"><header className="exhibition-intro"><p className="eyebrow"><span className="en">THE SALON OF AUGUST GAO</span><span className="zh">高航的油画沙龙</span></p><h1><span className="en">The Gallery</span><span className="zh">艺术展厅</span></h1><p><span className="en">Take a moment with each painting. If a piece speaks to you, get in touch to discuss its availability or learn more about the work.</span><span className="zh">不妨在每一幅画前多停留片刻。若有心仪的作品，欢迎联系我，了解作品详情、收藏与价格。</span></p><a href="mailto:augustehang@gmail.com" className="gallery-cta"><span className="en">Contact the artist</span><span className="zh">联系艺术家</span></a></header><p className="zh original-note text-center mb-8">作品名称及简介保留艺术家原文。</p><div className="exhibition-grid">{data.map((g,i)=><article key={g._id} className="exhibit"><Link href={`/galleries/${g.slug.current}`} className="exhibit-link"><div className="painting-wall"><div className="painting-frame">{g.imageUrl&&<Image fill src={g.imageUrl} alt={g.title} sizes="(max-width: 680px) 92vw, (max-width: 1100px) 45vw, 33vw" className="painting"/>}</div></div><div className="exhibit-label"><span className="eyebrow">{String(i+1).padStart(2,"0")} · {new Date(g._createdAt).toISOString().split("T")[0]}</span><h2>{g.title}</h2><p>{g.overview}</p><span className="view-art"><span className="en">View artwork</span><span className="zh">欣赏作品</span> →</span></div></Link></article>)}</div></section>
}