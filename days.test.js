import {apply,rank,dayRule} from './engine.js'
import assert from 'node:assert/strict'
let db=[]
const run=(q,user='@')=>apply(db,{id:0,...q},user)
run({action:'new',mode:'Liga',name:'Monatsliga',game:'501',target:3,approval:true,players:['A','B','C','D']})
const day={action:'day',r:1,month:'2027-01',points:170,start:'Single',out:'Master',legs:5,sets:3}
assert.throws(()=>run(day,'A'))
run(day)
run({...day,i:1,points:701,sets:0,legs:21})
const m=db[0].m[0]
const data=[0,0].map(legs=>({legs,avg:null,darts:0,hits:0,tries:0,short:[],fin:[],scores:[]}))
const save={action:'save',i:0,data,lines:[[3,2],[0,3],[3,2]]}
assert.throws(()=>run({...save,lines:[[3,0],[3,0],[0,3]]}))
run(save,m.p[0])
run({...day,points:301})
assert.equal(dayRule(db[0],m).points,170)
run({action:'confirm',i:0},m.p[1])
assert.equal(rank(db[0])[0].name,m.p[0])
assert.equal(rank(db[0])[0].sf,2)
assert.equal(dayRule(db[0],db[0].m[1]).points,701)
run({action:'rules',rounds:2,draws:false,win:3,draw:1,loss:0})
assert.equal(dayRule(db[0],db[0].m[1]).points,701)
run({...day,r:2,legs:3,sets:5,draws:true})
run({...save,i:2,lines:[[2,1],[1,2],[1,2],[2,0]]})
assert.equal(rank(db[0]).reduce((a,b)=>a+b.u,0),2)
for(let n=3;n<=21;n+=2){
 run({...day,r:3,legs:n,sets:n})
 run({...save,i:4,lines:Array((n+1)/2).fill([(n+1)/2,0])})
 run({action:'reset'})
}
console.log('Spieltag OK')
for(const n of [2,3,4,5,8,11,32,64]){
 db=[]
 run({action:'new',mode:'Liga',name:'Liga',players:Array.from({length:n},(_,i)=>'P'+i),game:'501',target:3,rounds:2})
 const initial=structuredClone(db[0].m)
 const r=n+1-(n===2?1:0)
 const opts={...day,r,allPlay:true,sets:0}
 run(opts);run(opts)
 const fixtures=()=>db[0].m.filter(x=>x.r===r)
 const count=n*(n-1)/2
 assert.equal(fixtures().length,count)
 assert.equal(new Set(fixtures().map(x=>x.p.slice().sort().join(','))).size,count)
 for(const round of new Set(fixtures().map(x=>x.extra||1))){
 const names=fixtures().filter(x=>(x.extra||1)===round).flatMap(x=>x.p)
 assert.equal(new Set(names).size,n-n%2)
 }
 assert.deepEqual(db[0].m.filter(x=>!x.extra),initial)
 run({...opts,allPlay:false})
 assert.deepEqual(db[0].m,initial)
 run(opts)
 if(n>2){
 const i=db[0].m.findIndex(x=>x.extra)
 run({action:'save',i,data:[{...data[0],legs:3},data[1]]})
 assert.throws(()=>run({...opts,allPlay:false}))
 run({action:'rules',rounds:3,win:4,loss:0})
 assert.equal(fixtures().length,count)
 assert.equal(rank(db[0])[0].pts,4)
 }
}
console.log('Round robin days OK')
