import {randomUUID} from 'node:crypto';
import {client} from '../../../lib/sanity';
import {body,db,error,json,requireOwner,sameOrigin,string,StudioError,validId,writeClient} from '../../../lib/salon/server';
export const dynamic='force-dynamic';
export const runtime='nodejs';
type Work={_id:string;_rev:string;title:string;overview?:string;slug?:{current:string};image?:unknown;content?:unknown;priceAud?:number;availability?:string;featured?:boolean;salonVisibility?:string};
const defs='*[_type=="gallery" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]';
const select='{_id,_rev,title,overview,slug,image,content,priceAud,availability,featured,salonVisibility,"imageUrl":image.asset->url}';
const lookup=(id:string)=>client.withConfig({useCdn:false}).fetch<Work|null>(`${defs}[_id==$id][0]${select}`,{id});
const slugify=(title:string)=>title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90);
type Fields={title:string;overview:string;priceAud:number;availability:string;featured:boolean;imageData?:string};
function fields(v:Record<string,unknown>):Fields{
 const title=string(v.title,150),overview=string(v.overview??'',2600,0),priceAud=Number(v.priceAud);
 if((typeof v.priceAud!=='number'&&typeof v.priceAud!=='string')||v.priceAud===''||!Number.isFinite(priceAud)||priceAud<0||priceAud>1000000||Math.abs(priceAud*100-Math.round(priceAud*100))>0.00001)throw new StudioError('Enter a price in AUD with up to two decimal places.',400);
 if(v.availability!=='available'&&v.availability!=='reserved'&&v.availability!=='sold')throw new StudioError('Choose an availability status.',400);
 const imageData=typeof v.imageData==='string'&&v.imageData?v.imageData:undefined;
 if(imageData&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(imageData))throw new StudioError('Choose a JPG, PNG or WebP image.',400);
 return {title,overview,priceAud,availability:v.availability,featured:v.featured===true,...(imageData?{imageData}:{})};
}
export async function GET(){
 try{
  await requireOwner();
  const store=await db(),drafts=store.collection('salonDrafts');
  const [works,snap]=await Promise.all([client.withConfig({useCdn:false}).fetch<Work[]>(`${defs}|order(title asc)[0...100]${select}`),drafts.limit(100).get()]);
  return json({works,drafts:snap.docs.map(x=>({id:x.id,...x.data()}))});
 }catch(e){return error(e);}
}
export async function POST(request:Request) {
 try{
  sameOrigin(request);await requireOwner();
  const store=await db(),drafts=store.collection('salonDrafts');
  const v=await body(request,820000);
  const id=v.id?validId(v.id):randomUUID();
  if(v.action==='save'){
   const parent=await lookup(id);
   const current=drafts.doc(id), next=fields(v);
   const revision=randomUUID();
   await store.runTransaction(async tx=>{
    const prior=(await tx.get(current)).data();
    if((prior?.revision??null)!==(v.draftRevision??null)||(parent?._rev??null)!==(v.publicRevision??null))throw new StudioError('A newer version exists. Reload before saving.',409);
    if(!next.imageData&&typeof prior?.imageData==='string')next.imageData=prior.imageData;
    tx.set(current,{...next,revision,publicRevision:parent?._rev??null});
   });
   return json({id,revision});
  }
  if(v.action==='discard'){
   if(v.confirm!==true)throw new StudioError('Confirm discard first.',400);
   await store.runTransaction(async tx=>{
    const current=drafts.doc(id), snap=await tx.get(current);
    if(snap.data()?.revision!==v.draftRevision)throw new StudioError('The draft changed. Reload before discarding.',409);
    tx.delete(current);
   });return json({ok:true});
  }
  if(v.action==='publish'){
   if(v.confirm!==true)throw new StudioError('Confirm publication first.',400);
   const ref=drafts.doc(id), snap=await ref.get(), draft=snap.data();
   if(!draft||draft.revision!==v.draftRevision)throw new StudioError('The draft changed. Reload before publishing.',409);
   const parent=await lookup(id);
   if((parent?._rev??null)!==draft.publicRevision)throw new StudioError('The public version changed. Reload before publishing.',409);
   const clean=fields(draft), {imageData,...changes}=clean;
   const writer=writeClient();
   let image=parent?.image;
   if(imageData){
    const [meta,base64]=imageData.split(',');
    const raw=Buffer.from(base64,'base64');
    const type=meta.slice('data:'.length,-';base64'.length);
    const valid=type==='image/jpeg'?raw[0]===0xff&&raw[1]===0xd8:type==='image/png'?raw.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):raw.toString('ascii',0,4)==='RIFF'&&raw.toString('ascii',8,12)==='WEBP';
    if(!valid||raw.byteLength>580000)throw new StudioError('Choose a valid image under 580 KB.',400);
    const asset=await writer.assets.upload('image',raw,{contentType:type});
    image={_type:'image',asset:{_type:'reference',_ref:asset._id}};
   }
   if(!image)throw new StudioError('Add an image before publishing.',400);
   const next={...changes,image,salonVisibility:'published' as const};
   if(parent)await writer.patch(id).ifRevisionId(parent._rev).set(next).commit();
   else await writer.create({_id:id,_type:'gallery',...next,slug:{_type:'slug',current:(slugify(next.title)||'artwork')+'-'+id.slice(0,8)}});
   await store.runTransaction(async tx=>{const latest=await tx.get(ref);if(latest.get('revision')===v.draftRevision)tx.delete(ref);});
   return json({ok:true});
  }
  if(v.action==='unlist'||v.action==='delete'){
   const current=await lookup(id);
   if(!current||current._rev!==v.publicRevision)throw new StudioError('The public version changed. Reload before continuing.',409);
   if(v.confirm!==true)throw new StudioError('Confirm the change first.',400);
   const writer=writeClient();
   if(v.action==='unlist')await writer.patch(id).ifRevisionId(current._rev).set({salonVisibility:'unlisted',featured:false}).commit();
   else {
    // Remove from all public journeys without destroying the original catalog or media.
    if(current.salonVisibility!=='unlisted'||v.title!==current.title)throw new StudioError('Unlist the artwork first and enter its exact title.',400);
    await writer.patch(id).ifRevisionId(current._rev).set({salonVisibility:'removed',featured:false}).commit();
   }
   return json({ok:true});
  }
  throw new StudioError('Unknown studio action.',400);
 }catch(e){return error(e);}
}
