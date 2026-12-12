import type {Metadata} from 'next';
import { requireOwner } from '../lib/salon/server';
import StudioScreen from './studio-screen';
import './studio.css';

export const metadata:Metadata={title:'Artist Studio | August Gao',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function StudioPage(){
 const signedIn=await requireOwner().then(()=>true).catch(()=>false);
 const publicKey=process.env.GAO_STUDIO_ENABLED==='true'?(process.env.GAO_FIREBASE_WEB_API_KEY??''):'';
 return <StudioScreen signedIn={signedIn} publicKey={publicKey}/>;
}
