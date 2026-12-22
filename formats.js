import {apply,rank,targetFor} from './engine.js'
import assert from 'node:assert/strict'
const players=Array.from({length:64},(_,i)=>'P'+i)
const start=(mode,n,opts={})=>{
 const d=[];apply(d,{action:'new',mode,players:players.slice(0,n),target:3,name:'Cup',game:'501',...opts},'@');return d
}
function score(db,i,a,b){
 apply(db,{action:'save',id:0,i,data:[a,b].map(legs=>({legs,avg:null,darts:0,hits:0,tries:0,short:[],scores:[],fin:[]}))},'@')
}
for(let n=2;n<=64;n++)for(const mode of ['K.o.','Doppel-K.o.','Gruppen + K.o.','Gruppen + Doppel-K.o.']){
 const groups=mode.startsWith('G'),double=mode.includes('Doppel')
 if(groups&&n<4)continue
 const third=!double&&n>=4
 const db=start(mode,n,{third,lower:2,semi:4,final:5}),c=db[0]
 for(let i=0;i<c.m.length;i++){
 const m=c.m[i],t=targetFor(c,m)
 assert(m.p[0]&&m.p[1]&&m.p[0]!==m.p[1])
 const right=m.stage==='Grand Final'?n%2===0:i%3===0
 score(db,i,right?0:t,right?t:0)
 }
 const ko=c.m.filter(m=>m.g==='KO'),count=groups?4:n
 assert.equal(ko.length,double?count*2-2+Number(n%2===0):count-1+Number(third))
 if(double){
 const losses={}
 for(const m of ko){const loser=m.p[+(m.result[1].legs===0)];losses[loser]=(losses[loser]||0)+1}
 assert.equal(Object.values(losses).filter(x=>x===2).length,count-1)
 }
}
for(let n of [4,5]){
 const db=start('Liga',n,{rounds:3,draws:true,draw:2,win:4})
 assert.equal(db[0].m.length,n*(n-1)*1.5)
 score(db,0,2,2)
 assert.equal(rank(db[0])[0].pts,2)
 assert.throws(()=>score(db,1,3,2))
 score(db,1,3,1)
 apply(db,{action:'rules',id:0,rounds:4,draws:true,draw:1,win:3,loss:0},'@')
 assert.equal(db[0].m.length,n*(n-1)*2)
 assert.equal(rank(db[0]).reduce((s,x)=>s+x.pts,0),5)
 assert.throws(()=>apply(db,{action:'rules',id:0,rounds:4,draws:false},'@'))
}
console.log('248 tournaments + league changes OK')
const cup=start('Gruppen + Doppel-K.o.',16,{groups:4,qualify:2,draws:true,rounds:2})
for(let i=0;i<48;i++)score(cup,i,2,2)
assert.equal(cup[0].m.length,52)
assert.throws(()=>score(cup,48,2,2))
const bronze=start('K.o.',4,{third:true,bronze:2})
score(bronze,0,3,1);score(bronze,1,3,2)
assert.deepEqual(bronze[0].m[2].p,['P1','P3'])
score(bronze,2,2,0)
assert.throws(()=>score(structuredClone(bronze),0,1,3))
apply(bronze,{action:'reset',id:0},'@')
assert.equal(bronze[0].m.length,2)
