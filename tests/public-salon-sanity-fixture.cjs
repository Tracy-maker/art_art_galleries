// Test-process preload only. It never changes production data or the app’s data source.
if (process.env.NODE_ENV === "production" && process.env.GAO_PUBLIC_LOOPBACK_TEST !== "true") {
  throw new Error("The synthetic gallery fixture must not run in production.");
}
if (process.env.GAO_PUBLIC_LOOPBACK_TEST !== "true") {
  throw new Error("Enable this fixture explicitly for a loopback-only test process.");
}

const works = [
  ["fixture-rainy","the-rainy-season","The Rainy Season","available",null],
  ["fixture-neon","neon","Neon","reserved",85],
  ["fixture-sold","synthetic-sold-artwork","Synthetic sold artwork","sold",130],
  ["fixture-unlisted","synthetic-unlisted","Synthetic unlisted artwork","available",50,"unlisted"],
  ["drafts.synthetic","synthetic-draft","Synthetic draft","available",50],
  ["versions.fiction.synthetic","synthetic-version","Synthetic version","available",50],
].map(([_id,slug,title,availability,priceAud,salonVisibility]) => ({
  _id,slug,title,availability,priceAud,salonVisibility,
  imageUrl:"https://cdn.sanity.io/images/w3gmnen9/production/salon-synthetic-test-art.png",
  overview:"Synthetic work for a loopback test only.",
  content:[{_type:"block",_key:"fixture",style:"normal",markDefs:[],children:[{_type:"span",_key:"fixture-span",text:"原始作品介绍",marks:[]}]}],
}));

const originalFetch = globalThis.fetch;
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a4ZwAAAAASUVORK5CYII=", "base64");
globalThis.fetch = async function fixtureFetch(input, init) {
  const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  if (url.hostname === "cdn.sanity.io" && url.pathname.endsWith("/salon-synthetic-test-art.png"))
    return new Response(png,{status:200,headers:{"Content-Type":"image/png"}});
  if (url.hostname !== "w3gmnen9.api.sanity.io" || !url.pathname.endsWith("/data/query/production"))
    return originalFetch.call(globalThis,input,init);
  const query = String(url.searchParams.get("query"));
  if (!query.includes('!(_id in path("drafts.**"))') || !query.includes('!(_id in path("versions.**"))')
    || !query.includes('coalesce(salonVisibility,"published") == "published"'))
    return Response.json({error:{description:"Public query must filter private, unlisted and version documents."}},{status:400});
  const visible=works.filter(work=>!work._id.startsWith("drafts.")&&!work._id.startsWith("versions.")&&work.salonVisibility!=="unlisted");
  const slug=JSON.parse(url.searchParams.get("$slug")||"null");
  return Response.json({result: slug===null ? visible.map(({content,salonVisibility,...rest})=>rest) : visible.find(work=>work.slug===slug)||null});
};
