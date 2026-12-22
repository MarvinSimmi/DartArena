import {DatabaseSync} from 'node:sqlite'
import {onRequest} from './functions/api.js'
import assert from 'node:assert/strict'
const sql=new DatabaseSync(':memory:')
const env={ACCOUNTS:JSON.stringify({'@':'a'}),DB:{prepare(s){let stmt=sql.prepare(s),args=[];return {bind(...x){args=x;return this},all(){return {results:stmt.all()}},run(){return {meta:stmt.run(...args)}}}}}}
let v=0
async function call(q,key='a',status=200){
let r=await onRequest({env,request:new Request('https://test.local/api',{headers:{authorization:'Bearer '+key},method:q?'POST':'GET',body:q?JSON.stringify({...q,v}):undefined})})
let d=await r.json();assert.equal(r.status,status,JSON.stringify(d));v=d.v??v;return d}
await call()
await call({action:'player',name:'Max'})
await call({action:'code',name:'Max',code:'x'})
assert.equal((await call(null,'x')).user,'Max')
await call({action:'new',name:'Cup',players:['Max','Lea'],mode:'K.o.',game:'501',target:3,final:5})
await call({action:'delete',id:0,name:'Cup'},'x',400)
await call({action:'duplicate',id:0})
await call({action:'archive',id:0})
await call({action:'delete',id:0,name:'Cup'})
assert.equal((await call()).db.length,1)
await call({action:'code',name:'Max',code:''})
await call(null,'x',401)
console.log('SQLite and access OK')
