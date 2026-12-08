import Image from "next/image";
import Link from "next/link";
import {client} from "./lib/sanity";
import {gallery} from "./lib/interface";
async function selectedWorks(){
 try{return (await client.fetch(`*[_type == "gallery"] | order(_createdAt desc)[0...3] {title,overview,_id,"imageUrl":image.asset->url,slug,_createdAt}`)) as gallery[];}catch{return [] as gallery[];}
}
export default async function Home(){
 const works=await selectedWorks();
 return <div className="home-exhibition">
 <section className="artist-hero"><div className="artist-intro">
 <p className="eyebrow"><span className="en">MELBOURNE · OIL PAINTING & ART EDUCATION</span><span className="zh">墨尔本 · 油画创作与艺术教育</span></p>
 <h1 className="salon-headline"><span className="en">A quieter<br/><em>way to see.</em></span><span className="zh">在画里，<br/>慢慢看。</span></h1>
 <p className="artist-quote"><span className="en">The art of August Gao</span><span className="zh">高航的艺术世界</span></p>
 <p className="intro-copy"><span className="en">Welcome to my studio. Explore original oil paintings, discover the stories behind them, and share in the joy of creating. Take your time — art is an invitation to see the familiar in a different light.</span><span className="zh">欢迎来到我的艺术空间。这里收藏着我的原创油画、作品背后的故事，以及创作过程中的思考与乐趣。慢慢欣赏，让艺术带你从不同的光影中重新发现日常。</span></p>
 <Link className="gallery-cta" href="/galleries"><span className="en">Explore the collection</span><span className="zh">走进油画展厅</span><span aria-hidden="true"> →</span></Link>
 </div><div className="portrait-stage"><div className="salon-arch" aria-hidden="true"/><div className="portrait-frame"><Image src="https://i.ibb.co/pLtDPwp/image.png" alt="August Gao" width={500} height={700} priority className="artist-portrait"/></div><div className="portrait-label"><span className="en">August Gao · Artist & educator</span><span className="zh">高航 · 艺术家与教育者</span></div></div></section>
 {works.length>0&&<section className="salon-selection"><header className="selection-heading"><div><p className="eyebrow"><span className="en">FROM THE GALLERY</span><span className="zh">展厅一隅</span></p><h2><span className="en">A moment with art.</span><span className="zh">与艺术相遇。</span></h2></div><Link href="/galleries" className="view-art"><span className="en">View the collection</span><span className="zh">浏览全部作品</span> →</Link></header><div className="salon-selection-grid">{works.filter(g=>g.slug?.current&&g.imageUrl).map(g=><Link className="selection-work" key={g._id} href={`/galleries/${g.slug.current}`}><div className="selection-image"><Image fill src={g.imageUrl} alt={g.title} sizes="(max-width: 680px) 90vw, 30vw" className="painting"/></div><h3>{g.title}</h3><span className="view-art"><span className="en">View artwork</span><span className="zh">欣赏作品</span> →</span></Link>)}</div></section>}
 <section className="artist-story"><div><p className="eyebrow"><span className="en">MEET THE ARTIST</span><span className="zh">关于艺术家</span></p><h2><span className="en">Life through a painter’s eyes.</span><span className="zh">以画家的眼睛，<br/>看世界。</span></h2></div><div className="story-copy">
 <p><span className="en">I’m August Gao, an artist and educator. I graduated from Lu Xun Academy of Fine Arts in 2015 and completed my Master of Fine Art at RMIT in 2021. Since 2016, I have been teaching art and helping aspiring artists find their own creative voices.</span><span className="zh">我是高航，一名艺术家与艺术教育者。2015年毕业于鲁迅美术学院，2021年获得皇家墨尔本理工大学（RMIT）纯艺术硕士学位。自2016年起，我从事艺术教育，陪伴热爱艺术的人找到属于自己的表达方式。</span></p>
 <p><span className="en">I believe art can change the way we see, stir our emotions and bring new meaning to everyday life. Whether you are looking for a painting to live with or guidance on your own creative journey, I would love to hear from you.</span><span className="zh">我相信艺术能改变我们观察世界的方式，触动情感，也为平凡的生活赋予新的意义。无论你正在寻找一幅想要珍藏的画，还是希望在自己的创作旅程中获得指导，都欢迎与我交流。</span></p>
 <div className="contact-links"><a href="mailto:augustehang@gmail.com"><span className="en">Get in touch</span><span className="zh">联系艺术家</span></a><a href="https://instagram.com/ha.ng2512?igshid=MzRlODBiNWFlZA==" target="_blank" rel="noopener noreferrer">Instagram</a></div></div></section></div>
}