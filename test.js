import {apply,rank} from './engine.js'
import assert from 'node:assert/strict'
for(const mode of ['Liga','Hin & Rück','K.o.','Gruppen + K.o.']){
 let db=[]
 apply(db,{action:'new',name:'Test',mode,players:['A','B','C','D'],game:'501',target:3,approval:true},'@')
 let c=db[0]
 for(let i=0;i<c.m.length;i++){
 let m=c.m[i],q={action:'save',id:0,i,data:[3,1].map(legs=>({legs,avg:60,darts:50,hits:0,tries:0,short:[],fin:[],scores:[180,180]}))}
 assert.throws(()=>apply(db,q,'X'))
 apply(db,q,m.p[0])
 assert(!m.result)
 q.action='confirm'
 assert.throws(()=>apply(db,q,m.p[0]))
 apply(db,q,m.p[1])
 }
 assert.equal(c.m.length,{'Liga':6,'Hin & Rück':12,'K.o.':3,'Gruppen + K.o.':5}[mode])
 assert.equal(rank(c).reduce((a,s)=>a+s.w,0),c.m.length)
 console.log(mode,'OK')
}
