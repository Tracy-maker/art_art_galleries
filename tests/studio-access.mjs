import assert from 'node:assert/strict';
import {test} from 'node:test';

const base=process.env.GAO_TEST_URL??'http://127.0.0.1:3981';
assert.equal(new URL(base).hostname,'127.0.0.1','Never run tests against live data.');
const api=(route,opts={})=>fetch(base+'/api/salon/'+route,opts);
const post=(data={},origin=base)=>({method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)});
test('a visitor cannot read private sections or mutate a work',async()=>{
 for(const name of ['works','inquiries','metrics']){
  const r=await api(name);
  assert.equal(r.status,401,name);
  assert.match(r.headers.get('cache-control'),/no-store/);
  assert.deepEqual(await r.json(),{error:'Studio sign-in required.'});
 }
 const foreign=await api('works',post({action:'publish',id:'fixture'},'https://unrelated.invalid'));
 assert.equal(foreign.status,403);
 const edit=await api('works',post({action:'publish',id:'fixture'}));
 assert.equal(edit.status,401);
});
test('the studio is closed by default; metrics and messages fail safely',async()=>{
 const page=await fetch(base+'/studio');
 assert.equal(page.status,200);
 const markup=await page.text();
 assert.match(markup,/Studio access has not been set up/);
 assert.match(markup,/noindex/);
 const session=await api('session',post({idToken:'synthetic-token'}));
 assert.equal(session.status,503);
 assert.equal(session.headers.get('set-cookie'),null);
 const trapped=await api('inquiries',post({website:'bot fixture'}));
 assert.equal(trapped.status,503);
 const flawed=await api('inquiries',post({artworkId:'synthetic',email:'not-an-email',name:'Fixture',message:'Fixture only'}));
 assert.equal(flawed.status,503);
 const disabled=await api('metrics',post({event:'view',artworkId:'fixture'}));
 assert.equal(disabled.status,202);
});
