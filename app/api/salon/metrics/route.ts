import {body,db,error,json,publishedArtwork,requireOwner,sameOrigin,validId} from '../../../lib/salon/server';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(){
 try{
  await requireOwner();const snap=await (await db()).collection('salonMetrics').limit(100).get();
  return json({artworks:snap.docs.map(d=>({id:d.id,views:Number(d.get('views')??0),seconds:Number(d.get('seconds')??0),inquiries:Number(d.get('inquiries')??0)}))});
 }catch(e){return error(e);}
}
export async function POST(request:Request){
 try{
  sameOrigin(request);
  if(process.env.GAO_ANON_METRICS_ENABLED!=='true')return json({ok:true},202);
  const v=await body(request,1000), id=validId(v.artworkId);
  if(!await publishedArtwork(id))return json({ok:true},202);
  const seconds=typeof v.seconds==='number'&&Number.isFinite(v.seconds)?Math.max(0,Math.min(300,Math.round(v.seconds))):0;
  if(v.event==='view'||(v.event==='engagement'&&seconds>0)){
   const {FieldValue}=await import('firebase-admin/firestore');
   const values=v.event==='view'?{views:FieldValue.increment(1)}:{seconds:FieldValue.increment(seconds)};
   await (await db()).collection('salonMetrics').doc(id).set(values,{merge:true});
  }
  return json({ok:true},202);
 }catch(e){return error(e);}
}
