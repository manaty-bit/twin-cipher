const assert=require('node:assert/strict');
const {createSession}=require('../teacher-session.js');
const keys=['twinCompleted','twinStageWins','twinRecognition','twinTimedBest','twinComboBest','twinComboScope','twinRapidBest','twinRapidInputBest','twinRapidScope','twinRapidScopeV2','twinV2Report','twinLang','twinMode','twinV2NoSave','twinAppearance'];
const shared=new Map(keys.map(k=>[k,'original:'+k]));shared.set('other-app','untouched');
let calls=0;const provider=()=>{calls++;return {getItem:k=>shared.get(k)??null,setItem:(k,v)=>shared.set(k,String(v)),removeItem:k=>shared.delete(k)}};
const expected=[...shared];
const t=createSession('?teacher=1',provider);
assert.equal(t.active,true);assert.equal(t.storage.getItem('twinLang'),'ja');assert.equal(t.storage.getItem('twinMode'),'simple');
for(const k of keys){
 if(!['twinLang','twinMode'].includes(k))assert.equal(t.storage.getItem(k),null);
 t.storage.setItem(k,123);assert.equal(t.storage.getItem(k),'123');t.storage.removeItem(k);assert.equal(t.storage.getItem(k),null);
}
assert.equal(calls,0);assert.deepEqual([...shared],expected);
const restart=createSession('?teacher=1',()=>{throw Error('shared unavailable')});
assert.equal(restart.storage.getItem('twinMode'),'simple');assert.equal(restart.storage.getItem('twinCompleted'),null);
const regular=createSession('?teacher=0',provider);
assert.equal(regular.active,false);assert.equal(regular.storage.getItem('twinCompleted'),'original:twinCompleted');
regular.storage.setItem('twinCompleted',42);assert.equal(shared.get('twinCompleted'),'42');
regular.storage.removeItem('twinCompleted');assert.equal(shared.has('twinCompleted'),false);
assert.equal(shared.get('other-app'),'untouched');
const blocked=createSession('',()=>{throw Error('storage denied')});
assert.throws(()=>blocked.storage.getItem('twinMode'),/denied/);
console.log('PASS teacher session: all 15 keys, zero shared access, reset and normal mode');
