import { client } from "@/app/lib/sanity";
import { gallery } from "../../lib/interface";
import { PortableText } from "@portabletext/react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { urlFor } from "@/app/lib/sanityImageUrl";

async function getData(slug: string) {
  const query = `*[_type == "gallery" && slug.current == $slug][0]`;

  const data = await client.fetch(query, { slug });

  return data;
}

export default async function SlugPage({
  params,
}: {
  params: { slug: string };
}) {
  const data = (await getData(params.slug)) as gallery;
  if (!data) notFound();

  const PortableTextComponent = {
    types: {
      image: ({ value }: { value: any }) => (
        <div className="detail-frame">
          <Image
            src={urlFor(value).url()}
            alt={value.alt || data.title}
            className="artwork-image shadow-xl"
            width={800}
            height={800}
            style={{ width: "auto", height: "auto", maxWidth: "100%", objectFit: "contain" }}
          />
        </div>
      ),
    },
  };

  return (
    <div className="artwork-detail container mx-auto px-4 sm:px-6 lg:px-8">
      <header className="pt-10 pb-8 text-center">
        <div className="space-y-1">
          <p className="eyebrow">
            {new Date(data._createdAt).toISOString().split("T")[0]}
          </p>
          <h1 className="detail-title">
            {data.title}
          </h1>
        </div>
      </header>

      <p className="zh original-note text-center">以下为艺术家原始作品介绍</p><div className="detail-content">
        <article className="artwork-text">
          <PortableText
            value={data.content}
            components={PortableTextComponent}
          />
        </article>
      </div>
      <aside className="artwork-inquiry my-10 border-t border-current/20 py-8 text-center">
        <a className="inline-flex rounded-full border border-current px-7 py-3 font-medium transition hover:opacity-70" href="mailto:augustehang@gmail.com"><span className="en">Inquire about this artwork</span><span className="zh">作品咨询</span></a>
        <a className="inline-flex rounded-full border border-current px-7 py-3 font-medium transition hover:opacity-70 mt-3 sm:mt-0 sm:ml-3" href="https://instagram.com/ha.ng2512?igshid=MzRlODBiNWFlZA==" target="_blank" rel="noopener noreferrer">Instagram</a>
        <div className="mt-6"><Link href="/galleries" className="underline underline-offset-4"><span className="en">Back to galleries</span><span className="zh">返回展厅</span></Link></div>
      </aside>
    </div>
  );
}
