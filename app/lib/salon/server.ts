import 'server-only';
import { cookies } from 'next/headers';
import type { ServiceAccount } from 'firebase-admin/app';
import { createHmac } from 'node:crypto';
import { client } from '../sanity';

export const SESSION = '__Host-gao-studio';
export const SESSION_MS = 8 * 60 * 60 * 1000;
export const publishFilter = '&& !(_id in path("drafts.**")) && !(_id in path("versions.**")) && coalesce(salonVisibility,"published") == "published"';
export class StudioError extends Error {
 constructor(message:string, readonly status:number) { super(message); }
}
const disabled=()=>new StudioError('This studio is not configured yet.',503);
async function admin() {
 const projectId=process.env.GAO_FIREBASE_PROJECT_ID;
 if(!projectId||projectId==='weather-auth-development'||process.env.GAO_STUDIO_ENABLED!=='true')throw disabled();
 // Do not initialize or import private services for the public-only release.
 const {applicationDefault,cert,getApps,initializeApp}=await import('firebase-admin/app');
 const existing=getApps().find(a=>a.name==='gao-studio');
 if(existing)return existing;
 const privateConfig=process.env.GAO_FIREBASE_SERVICE_ACCOUNT;
 if(!privateConfig&&!process.env.FIRESTORE_EMULATOR_HOST)throw disabled();
 const account=privateConfig?JSON.parse(privateConfig) as ServiceAccount & {project_id?:string}:null;
 if(account&&(account.projectId??account.project_id)!==projectId)throw disabled();
 return initializeApp({projectId,credential:account?cert(account):applicationDefault()},'gao-studio');
}
export async function db(){
 const app=await admin();
 return (await import('firebase-admin/firestore')).getFirestore(app);
}
const verified=(u:{uid:string;email?:string;email_verified?:boolean})=>Boolean(process.env.GAO_OWNER_UID&&process.env.GAO_OWNER_EMAIL&&u.uid===process.env.GAO_OWNER_UID&&u.email_verified===true&&u.email?.trim().toLowerCase()===process.env.GAO_OWNER_EMAIL.trim().toLowerCase());
export async function newSession(idToken:string) {
 const app=await admin();
 const auth=(await import('firebase-admin/auth')).getAuth(app);
 const user=await auth.verifyIdToken(idToken,true).catch(()=>null);
 if(!user||!verified(user)||Date.now()/1000-user.auth_time>300)throw new StudioError('This account has no studio access.',403);
 return auth.createSessionCookie(idToken,{expiresIn:SESSION_MS});
}
export async function requireOwner(){
 const value=(await cookies()).get(SESSION)?.value;
 if(!value)throw new StudioError('Studio sign-in required.',401);
 const app=await admin();
 const user=await (await import('firebase-admin/auth')).getAuth(app).verifySessionCookie(value,true).catch(()=>null);
 if(!user||!verified(user))throw new StudioError('Studio sign-in required.',401);
 return user;
}
export function sameOrigin(request:Request){
 const src=request.headers.get('origin');
 const allowed=process.env.GAO_SALON_ORIGIN??(process.env.NODE_ENV==='development'?new URL(request.url).origin:'');
 if(!allowed||src!==allowed)throw new StudioError('This request was not accepted.',403);
}
export async function body(request:Request,max=12000){
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw new StudioError('Expected JSON.',415);
 const reader=request.body?.getReader();
 if(!reader)throw new StudioError('No request body.',400);
 const decoder=new TextDecoder();let total=0, raw='';
 try{while(true){const {value,done}=await reader.read();if(done)break;
  total+=value.byteLength;if(total>max){await reader.cancel();throw new StudioError('This request is too large.',413);}
  raw+=decoder.decode(value,{stream:true});
 }}finally{reader.releaseLock();}
 try{const value=JSON.parse(raw+decoder.decode());if(value===null||typeof value!=='object'||Array.isArray(value))throw Error();return value as Record<string,unknown>;}
 catch{throw new StudioError('Invalid request.',400);}
}
export function json(value:unknown,status=200){return Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}});}
export function error(err:unknown){return err instanceof StudioError?json({error:err.message},err.status):json({error:'Could not finish the request. No details were shared.'},503);}
export function string(value:unknown,max:number,min=1){if(typeof value!=='string'||value.trim().length<min||value.length>max)throw new StudioError('Check the highlighted information and try again.',400);return value.trim();}
export function validId(value:unknown){const id=string(value,100);if(!/^[a-zA-Z0-9_-]+$/.test(id))throw new StudioError('Invalid artwork ID.',400);return id;}
export async function publishedArtwork(id:string){
 return client.withConfig({useCdn:false}).fetch<{_id:string,title:string,availability?:string}|null>(`*[_type=="gallery" && _id==$id ${publishFilter}][0]{_id,title,availability}`,{id});
}
export function writeClient(){
 const token=process.env.GAO_SANITY_WRITE_TOKEN;
 if(!token)throw new StudioError('Publishing is not configured.',503);
 return client.withConfig({token,useCdn:false});
}
// A rolling daily limit, keyed by a one-way email digest. No IP, tracking ID,
// raw request, location, or analytics profile is stored.
export async function createInquiry(input:{artworkId:string;title:string;name:string;email:string;message:string}){
 const store=await db(), {FieldValue}=await import('firebase-admin/firestore'), day=new Date().toISOString().slice(0,10);
 const salt=process.env.GAO_INQUIRY_DIGEST_KEY;
 if(!salt||salt.length<32)throw disabled();
 const key=createHmac('sha256',salt).update(day+':'+input.email.toLowerCase()).digest('hex');
 const counter=store.collection('salonInquiryLimits').doc(key);
 const global=store.collection('salonInquiryLimits').doc('daily-'+day);
 const item=store.collection('salonInquiries').doc();
 await store.runTransaction(async t=>{
  const [snap,total]=await Promise.all([t.get(counter),t.get(global)]); const count=Number(snap.data()?.count??0), all=Number(total.data()?.count??0);
  if(count>=5||all>=60)throw new StudioError('Too many recent messages. Please try again tomorrow.',429);
  t.set(counter,{count:count+1,day});
  t.set(global,{count:all+1,day});
  t.create(item,{...input,status:'new',receivedAt:FieldValue.serverTimestamp()});
  t.set(store.collection('salonMetrics').doc(input.artworkId),{inquiries:FieldValue.increment(1)},{merge:true});
 });
}
