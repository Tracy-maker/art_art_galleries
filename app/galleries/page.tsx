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
 return <section className="exhibition"><header className="exhibition-intro"><p className="eyebrow"><span className="en">THE SALON OF AUGUST GAO</span><span className="zh">高航的油画沙龙</span></p><h1><span className="en">The Gallery</span><span className="zh">艺术展厅</span></h1><p><span className="en">Greetings to my art sanctuary! Should any piece stir your soul, a simple email will bridge our worlds. Let our artistic dialogue begin.</span><span className="zh">欢迎来到我的艺术天地！如果有作品触动了你的心灵，欢迎通过邮件与我交流，开启一段艺术对话。</span></p><a href="mailto:augustehang@gmail.com" className="gallery-cta"><span className="en">Contact the artist</span><span className="zh">联系艺术家</span></a></header><div className="exhibition-grid">{data.map((g,i)=><article key={g._id} className="exhibit"><Link href={`/galleries/${g.slug.current}`} className="exhibit-link"><div className="painting-wall"><div className="painting-frame">{g.imageUrl&&<Image fill src={g.imageUrl} alt={g.title} sizes="(max-width: 680px) 92vw, (max-width: 1100px) 45vw, 33vw" className="painting"/>}</div></div><div className="exhibit-label"><span className="eyebrow">{String(i+1).padStart(2,"0")} · {new Date(g._createdAt).toISOString().split("T")[0]}</span><h2>{g.title}</h2><p>{g.overview}</p><span className="zh original-note">作品名称与简介保留作者原文</span><span className="view-art"><span className="en">View artwork</span><span className="zh">欣赏作品</span> →</span></div></Link></article>)}</div></section>
}