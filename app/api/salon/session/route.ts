import { cookies } from 'next/headers';
import { body,error,json,newSession,sameOrigin,SESSION,SESSION_MS,string } from '../../../lib/salon/server';
export const runtime='nodejs';
export async function POST(request:Request){
 try{
  sameOrigin(request);
  const {idToken}=await body(request,11000);
  const value=await newSession(string(idToken,9000));
  (await cookies()).set(SESSION,value,{httpOnly:true,secure:true,sameSite:'strict',path:'/',maxAge:SESSION_MS/1000});
  return json({ok:true});
 }catch(err){return error(err);}
}
export async function DELETE(request:Request){
 try{sameOrigin(request);(await cookies()).set(SESSION,'',{httpOnly:true,secure:true,sameSite:'strict',path:'/',maxAge:0});return json({ok:true});}
 catch(err){return error(err);}
}
