import assert from 'node:assert/strict';
import {after,before,test} from 'node:test';
import {randomUUID} from 'node:crypto';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';

const projectId='demo-gao-salon-local';
const base=process.env.GAO_TEST_URL??'http://127.0.0.1:3986';
assert.equal(new URL(base).hostname,'127.0.0.1','Run this against the local studio only.');
for(const host of [process.env.FIREBASE_AUTH_EMULATOR_HOST,process.env.FIRESTORE_EMULATOR_HOST]){
 assert.match(host??'',/^127\.0\.0\.1:\d+$/,'No real Firebase credentials or services may be used.');
}
const config=initializeApp({projectId},'salon-tests');
const users=getAuth(config);
const database=getFirestore(config);
const password='local-fixture-'+randomUUID();
const known={uid:'gao-emulator-owner',email:'studio-fixture@example.invalid',emailVerified:true,password};
const stranger={uid:'gao-emulator-stranger',email:'visitor-fixture@example.invalid',emailVerified:true,password};
const inquiryId='fixture-'+randomUUID();
const post=(url,value,cookie)=>fetch(base+'/api/salon/'+url,{method:'POST',headers:{origin:base,'content-type':'application/json',...(cookie?{cookie}:{})},body:JSON.stringify(value)});
const read=(url,cookie)=>fetch(base+'/api/salon/'+url,{headers:cookie?{cookie}:{}});
async function token(email){
 const r=await fetch('http://'+process.env.FIREBASE_AUTH_EMULATOR_HOST+'/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=emulator-fixture',{
  method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true}),
 });
 assert.equal(r.status,200);
 return (await r.json()).idToken;
}
before(async()=>{
 for(const user of [known,stranger])await users.createUser(user);
 await database.collection('salonInquiries').doc(inquiryId).set({title:'Synthetic artwork',name:'Fixture',email:'fixture@example.invalid',message:'Not a real inquiry.',status:'new',receivedAt:new Date()});
});
after(async()=>{
 for(const user of [known,stranger])await users.deleteUser(user.uid).catch(()=>{});
 await database.collection('salonInquiries').doc(inquiryId).delete().catch(()=>{});
 await deleteApp(config);
});
test('verified owner alone can access the inbox and persist a private draft',async()=>{
 const strangerState=await post('session',{idToken:await token(stranger.email)});
 assert.equal(strangerState.status,403);
 assert.equal(strangerState.headers.get('set-cookie'),null);
 const owner=await post('session',{idToken:await token(known.email)});
 const ownerBody=await owner.json();
 assert.equal(owner.status,200,JSON.stringify(ownerBody));
 const cookie=owner.headers.get('set-cookie');
 assert.match(cookie,/HttpOnly/i);
 assert.match(cookie,/Secure/i);
 const session=cookie.split(';')[0];
 assert.equal((await read('inquiries')).status,401);
 const received=await read('inquiries',session);
 assert.equal(received.status,200);
 const records=(await received.json()).inquiries;
 assert.equal(records.some(x=>x.id===inquiryId&&x.message==='Not a real inquiry.'),true);
 const save=await post('works',{action:'save',title:'Synthetic private draft',overview:'Fixture only',priceAud:'50.00',availability:'available',featured:false},session);
 const created=await save.json();
 assert.equal(save.status,200,JSON.stringify(created));
 try{
  const ref=database.collection('salonDrafts').doc(created.id);
  assert.equal((await ref.get()).get('title'),'Synthetic private draft');
  assert.equal((await read('works')).status,401);
  const stale=await post('works',{action:'discard',id:created.id,confirm:true,draftRevision:'old'},session);
  assert.equal(stale.status,409);
  const discard=await post('works',{action:'discard',id:created.id,confirm:true,draftRevision:created.revision},session);
  assert.equal(discard.status,200);
  assert.equal((await ref.get()).exists,false);
 }finally{await database.collection('salonDrafts').doc(created.id).delete();}
});
