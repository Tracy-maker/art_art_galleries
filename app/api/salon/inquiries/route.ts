import {body,createInquiry,error,json,publishedArtwork,requireOwner,sameOrigin,string,StudioError,validId,db} from '../../../lib/salon/server';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(request:Request){
 try{
  sameOrigin(request);
  if(process.env.GAO_INQUIRIES_ENABLED!=='true'||process.env.GAO_STUDIO_ENABLED!=='true')throw new StudioError('Enquiries are not open yet.',503);
  const value=await body(request,7000);
  if(value.website)return json({ok:true},202);
  const artworkId=validId(value.artworkId), name=string(value.name,100), email=string(value.email,254);
  const message=string(value.message,2000,5);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new StudioError('Enter a valid email address.',400);
  const art=await publishedArtwork(artworkId);
  if(!art)throw new StudioError('That artwork is not listed.',404);
  if(art.availability==='sold')throw new StudioError('That artwork is already sold.',409);
  await createInquiry({artworkId,title:art.title,name,email,message});
  return json({ok:true},201);
 }catch(err){return error(err);}
}
export async function GET() {
 try{
  await requireOwner();
  const result=await (await db()).collection('salonInquiries').orderBy('receivedAt','desc').limit(60).get();
  return json({inquiries:result.docs.map(r=>({id:r.id,...r.data(),receivedAt:r.get('receivedAt')?.toDate().toISOString()}))});
 }catch(err){return error(err);}
}
export async function PATCH(request:Request){
 try{
  sameOrigin(request);await requireOwner();
  const {id,status}=await body(request);
  if(status!=='read'&&status!=='archived')throw new StudioError('Unknown inbox status.',400);
  await (await db()).collection('salonInquiries').doc(validId(id)).update({status});
  return json({ok:true});
 }catch(err){return error(err);}
}
