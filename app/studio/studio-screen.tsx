'use client';
import {useEffect,useState,type FormEvent} from 'react';
import Image from 'next/image';
import Link from 'next/link';

type Form={title:string;overview:string;priceAud:string;availability:string;featured:boolean;imageData?:string};
type Work={_id:string;_rev:string;title:string;overview?:string;priceAud?:number;availability?:string;featured?:boolean;imageUrl?:string;salonVisibility?:string;slug?:{current?:string}};
type Draft=Partial<Form>&{id:string;revision:string};
type Item={id:string;title:string;name:string;email:string;message:string;status:string;receivedAt?:string};
type Measure={id:string;views:number;seconds:number;inquiries:number};
type Choice='works'|'inbox'|'insights';
const blank=():Form=>({title:'',overview:'',priceAud:'50.00',availability:'available',featured:false});
const format=new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD',currencyDisplay:'code'});
const path='/api/salon/';
const modes={works:'Artworks',inbox:'Inbox',insights:'Insights'};
async function call<T>(url:string,method='GET',value?:object){
 const result=await fetch(path+url,{method,cache:'no-store',credentials:'same-origin',...(value?{headers:{'Content-Type':'application/json'},body:JSON.stringify(value)}:{})});
 const payload=await result.json();
 if(!result.ok)throw Error(payload.error??'The studio could not finish the request.');
 return payload as T;
}
function safeMessage(e:unknown){return e instanceof Error?e.message:'Could not finish. Please try again.';}
export default function StudioScreen({signedIn,publicKey}:{signedIn:boolean;publicKey:string}){
 const [mode,setMode]=useState<Choice>('works'),[works,setWorks]=useState<Work[]>([]),[drafts,setDrafts]=useState<Draft[]>([]),[inbox,setInbox]=useState<Item[]>([]),[insights,setInsights]=useState<Measure[]>([]);
 const [editing,setEditing]=useState<string|null>(null),[form,setForm]=useState<Form>(blank),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[preview,setPreview]=useState(false);
 const [question,setQuestion]=useState<'publish'|'discard'|'unlist'|'delete'|null>(null),[deletion,setDeletion]=useState('');
 const parent=works.find(w=>w._id===editing),draft=drafts.find(d=>d.id===editing);
 const run=async(task:()=>Promise<void>)=>{if(busy)return;setBusy(true);setNotice('');try{await task();}catch(e){setNotice(safeMessage(e));}finally{setBusy(false);}};
 const refresh=async (tab=mode)=>{
  if(tab==='works'){const result=await call<{works:Work[];drafts:Draft[]}>('works');setWorks(result.works);setDrafts(result.drafts);}
  else if(tab==='inbox'){const result=await call<{inquiries:Item[]}>('inquiries');setInbox(result.inquiries);}
  else{const result=await call<{artworks:Measure[]}>('metrics');setInsights(result.artworks);}
 };
 useEffect(()=>{if(signedIn){void refresh(mode).catch(e=>setNotice(safeMessage(e)));}},[signedIn,mode]); // eslint-disable-line react-hooks/exhaustive-deps
 const pick=(id:string,w?:Work,d?:Draft)=>{
  setEditing(id);setPreview(false);setQuestion(null);setNotice('');
  setForm({title:d?.title??w?.title??'',overview:d?.overview??w?.overview??'',priceAud:String(d?.priceAud??w?.priceAud??50),
   availability:d?.availability??w?.availability??'available',featured:d?.featured??w?.featured??false,imageData:d?.imageData});
 };
 async function signIn(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const data=new FormData(event.currentTarget);
  await run(async()=>{
   const result=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+encodeURIComponent(publicKey),{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:data.get('email'),password:data.get('password'),returnSecureToken:true}),
   });
   if(!result.ok)throw Error('Could not sign in. Check your authorised studio account.');
   const {idToken}=await result.json();
   await call('session','POST',{idToken});location.reload();
  });
 }
 if(!signedIn)return <main className="gao-studio"><div className="gao-signin"><p className="studio-kicker">AUGUST GAO</p><h1>Artist Studio</h1><p>Private access for the artist.</p>
 {publicKey?<form onSubmit={signIn}><label>Email<input name="email" type="email" autoComplete="username" required/></label><label>Password<input name="password" type="password" autoComplete="current-password" required/></label><button disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form>:<p>Studio access has not been set up.</p>}
 <p role="status">{notice}</p><Link href="/">Back to the salon</Link></div></main>;
 const pictures=form.imageData??parent?.imageUrl;
 return <main className="gao-studio"><header className="studio-top"><div><p className="studio-kicker">AUGUST GAO</p><h1>Artist Studio</h1></div><button disabled={busy} className="quiet" onClick={()=>void run(async()=>{await call('session','DELETE');location.reload();})}>Sign out</button></header>
 <nav className="studio-tabs" aria-label="Studio sections">{(Object.keys(modes) as Choice[]).map(t=><button key={t} aria-pressed={mode===t} disabled={busy} onClick={()=>{setEditing(null);setMode(t);setNotice('');}}>{modes[t]}</button>)}</nav>
 {notice&&<p className="studio-notice" role="status">{notice}</p>}
 {mode==='works'&&!editing&&<section><div className="studio-bar"><div><p className="studio-kicker">CATALOGUE</p><h2>Artworks</h2></div><button disabled={busy} onClick={()=>pick('new')}>Add artwork</button></div>
 {[...works.map(work=>({work,id:work._id,draft:drafts.find(d=>d.id===work._id)})),...drafts.filter(d=>!works.some(w=>w._id===d.id)).map(draft=>({id:draft.id,draft,work:undefined}))].map(({work,draft,id})=><article className="studio-row" key={id}>
 <span><strong>{draft?.title??work?.title}</strong><small>{draft?'Draft changes':work?.salonVisibility==='unlisted'?'Unlisted':work?.salonVisibility==='removed'?'Removed':work?.availability??'Published'} · {format.format(Number(draft?.priceAud??work?.priceAud??50))}</small></span>
 <button className="quiet" disabled={busy} onClick={()=>pick(id,work,draft)}>Edit</button></article>)}
 {!works.length&&!drafts.length&&<p>No artworks loaded.</p>}</section>}
 {mode==='works'&&editing&&<section><div className="studio-bar"><div><p className="studio-kicker">{draft?'PRIVATE DRAFT':'ARTWORK'}</p><h2>{editing==='new'?'Add artwork':parent?.title??draft?.title??'Edit artwork'}</h2></div><button className="quiet" disabled={busy} onClick={()=>{setEditing(null);setQuestion(null);}}>Back to artworks</button></div>
 <form className="studio-editor" onSubmit={e=>{e.preventDefault();void run(async()=>{
 const result=await call<{id:string}>('works','POST',{...form,action:'save',id:editing==='new'?undefined:editing,draftRevision:draft?.revision??null,publicRevision:parent?._rev??null});
 await refresh();setEditing(result.id);setNotice('Draft saved. Your public artwork has not changed.');});
 }}>
 <label>Artwork title<input maxLength={150} required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
 <label>Description<textarea maxLength={2600} value={form.overview} onChange={e=>setForm({...form,overview:e.target.value})}/></label>
 <div className="studio-grid"><label>Price (AUD)<input type="number" min="0" step="0.01" required value={form.priceAud} onChange={e=>setForm({...form,priceAud:e.target.value})}/></label>
 <label>Availability<select value={form.availability} onChange={e=>setForm({...form,availability:e.target.value})}><option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option></select></label></div>
 <label className="studio-check"><input type="checkbox" checked={form.featured} onChange={e=>setForm({...form,featured:e.target.checked})}/> Feature on the homepage</label>
 <label>Replacement image (optional, up to 580 KB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>580000){setNotice('That image is too large. Choose JPG, PNG or WebP under 580 KB.');return;}const reader=new FileReader();reader.onload=()=>setForm(f=>({...f,imageData:typeof reader.result==='string'?reader.result:undefined}));reader.readAsDataURL(file);}}/></label>
 <div className="studio-actions"><button disabled={busy}>Save draft</button><button className="quiet" type="button" disabled={busy} onClick={()=>setPreview(!preview)}>{preview?'Close preview':'Preview'}</button>
 {draft&&<><button type="button" disabled={busy} onClick={()=>setQuestion('publish')}>Review publication</button><button className="quiet" type="button" disabled={busy} onClick={()=>setQuestion('discard')}>Discard draft</button></>}
 {parent&&parent.salonVisibility!=='removed'&&<button className="quiet" type="button" disabled={busy} onClick={()=>{setDeletion('');setQuestion(parent.salonVisibility==='unlisted'?'delete':'unlist');}}>{parent.salonVisibility==='unlisted'?'Remove from catalogue':'Unlist artwork'}</button>}</div>
 </form>
 {preview&&<article className="studio-preview"><p className="studio-kicker">PRIVATE PREVIEW · NOT PUBLISHED</p>{pictures&&<Image unoptimized width={960} height={720} alt={form.title||'Artwork preview'} src={pictures}/>}<h3>{form.title||'Untitled artwork'}</h3><p>{form.overview}</p><p>{form.availability} · {format.format(Number(form.priceAud))}</p></article>}
 {question&&<form className="studio-confirm" aria-label="Confirm change" onSubmit={e=>{e.preventDefault();void run(async()=>{
 await call('works','POST',{action:question,id:editing,confirm:true,title:deletion,draftRevision:draft?.revision,publicRevision:parent?._rev});
 await refresh();setEditing(null);setQuestion(null);setNotice(question==='publish'?'Artwork published.':question==='discard'?'Private draft discarded.':question==='unlist'?'Artwork removed from public listings.':'Artwork removed from the catalogue. The original record was retained.');
 });}}>
 <p>{question==='publish'?'Publish the last saved draft? Unsaved edits in the form will not go public.':question==='discard'?'Discard the private draft? The public version is unchanged.':question==='unlist'?'Hide this artwork from all public listings and links?':'Remove this artwork from the catalogue? The original record and image are retained.'}</p>
 {question==='delete'&&<label>Enter the artwork’s exact title<input required value={deletion} onChange={e=>setDeletion(e.target.value)}/></label>}
 <div className="studio-actions"><button disabled={busy||(question==='delete'&&deletion!==parent?.title)}>Confirm {question}</button><button className="quiet" disabled={busy} type="button" onClick={()=>setQuestion(null)}>Cancel</button></div>
 </form>}</section>}
 {mode==='inbox'&&<section><p className="studio-kicker">PRIVATE</p><h2>Artwork inquiries</h2>{!inbox.length&&<p>No inquiries yet.</p>}
 {inbox.map(item=><article className="studio-inquiry" key={item.id}><p className="studio-kicker">{item.status} · {item.receivedAt?.slice(0,10)}</p><h3>{item.title}</h3><p>{item.name} · {item.email}</p><p>{item.message}</p>
 <div className="studio-actions">{(item.status==='new'?['read','archived']:item.status==='read'?['archived']:[]).map(status=><button className="quiet" disabled={busy} key={status} onClick={()=>void run(async()=>{await call('inquiries','PATCH',{id:item.id,status});await refresh();})}>{status==='read'?'Mark as read':'Archive'}</button>)}</div></article>)}</section>}
 {mode==='insights'&&<section><p className="studio-kicker">AGGREGATE ONLY</p><h2>Artwork insights</h2><p>Counts and foreground viewing time are approximate. No visitor profiles are collected.</p>{!insights.length&&<p>No measured activity yet.</p>}
 {insights.map(item=><article className="studio-row" key={item.id}><strong>{works.find(w=>w._id===item.id)?.title??item.id}</strong><small>{item.views} views · {Math.round(item.seconds/60)} min viewing time · {item.inquiries} inquiries</small></article>)}</section>}
 </main>;
}
