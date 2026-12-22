export function apply(db,q,user){
 const admin=user==='@',check=v=>{if(!v)throw Error('Eingaben, Berechtigung oder Spielstand prüfen.')}
 if(q.action==='new'){
 const {name,players,mode,game,target,approval}=q
 check(admin&&typeof name==='string'&&name.trim()&&name.length<=90&&Array.isArray(players)&&players.length>=2&&players.length<=64&&new Set(players.map(x=>x.toLowerCase())).size===players.length&&players.every(x=>typeof x==='string'&&x.trim()&&x.length<=40&&x!=='@')&&['Liga','Hin & Rück','K.o.','Gruppen + K.o.'].includes(mode)&&typeof game==='string'&&game.length<=60&&Number.isInteger(target)&&target>=1&&target<=30)
 let c={name,players,mode,game,target,approval:!!approval,m:[]}
 function league(list,g){
 let a=list.slice();if(a.length%2)a.push(null)
 for(let r=1;r<a.length;r++){
 for(let j=0;j<a.length/2;j++){
 let x=a[j],y=a[a.length-1-j]
 if(x&&y)c.m.push({p:r%2?[x,y]:[y,x],g,r})
 }
 a.splice(1,0,a.pop())
 }}
 if(mode==='K.o.'){
 check(Number.isInteger(Math.log2(players.length)))
 for(let i=0;i<players.length;i+=2)c.m.push({p:players.slice(i,i+2),g:'KO',r:1})
 }else if(mode==='Gruppen + K.o.'){
 check(players.length>=4)
 league(players.filter((_,i)=>!(i%2)),'A');league(players.filter((_,i)=>i%2),'B')
 }else{
 league(players,'Liga')
 if(mode==='Hin & Rück')c.m.push(...c.m.map(x=>({...x,p:[...x.p].reverse(),r:x.r+players.length-1+players.length%2})))
 }
 db.push(c);return
 }
 const c=db[q.id],m=c.m[q.i]
 check(m&&(admin||m.p.includes(user)))
 if(q.action==='confirm'){
 check(m.pending&&(admin||m.by!==user))
 m.result=m.pending;delete m.pending
 }else if(q.action==='reject'){
 check(m.pending);delete m.pending;return
 }else{
 check(q.action==='save'&&(admin||(!m.result&&(!m.pending||m.by===user))))
 let d=q.data
 check(Array.isArray(d)&&d.length===2)
 const int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
 d=d.map(({legs,avg,darts,hits,tries,short,scores,fin})=>{
 check(int(legs,c.target)&&(avg===null||Number.isFinite(avg)&&avg>=0&&avg<=180)&&[darts,hits,tries].every(x=>int(x,100000))&&hits<=tries)
 for(let [arr,max] of [[short,100],[scores,180],[fin,170]])check(Array.isArray(arr)&&arr.length<=200&&arr.every(x=>int(x,max)&&x>0))
 check(short.length<=legs&&fin.length<=legs)
 return {legs,avg,darts,hits,tries,short,scores,fin}
 })
 check(Math.max(...d.map(x=>x.legs))===c.target&&d[0].legs!==d[1].legs)
 if(c.approval&&!admin){m.pending=d;m.by=user;return}
 m.result=d;delete m.pending
 }
 const later=c.m.filter(x=>x.g==='KO'&&(m.g!=='KO'||x.r>m.r))
 if(later.some(x=>x.result||x.pending))throw Error('Folgerunde bereits begonnen. Änderung gesperrt.')
 c.m=c.m.filter(x=>!later.includes(x))
 if(c.m.every(x=>x.result)){
 let p,r=1
 if(m.g==='KO'){
 p=c.m.filter(x=>x.r===m.r&&x.g==='KO').map(x=>x.p[+(x.result[0].legs<x.result[1].legs)])
 r=m.r+1
 }else if(c.mode==='Gruppen + K.o.'){
 let [a,b]=['A','B'].map(g=>rank(c,g).map(x=>x.name))
 p=[a[0],b[1],b[0],a[1]]
 }
 if(p?.length>1)for(let i=0;i<p.length;i+=2)c.m.push({p:p.slice(i,i+2),g:'KO',r})
 }
}
export function rank(c,g){
 const ms=c.m.filter(m=>!g||m.g===g)
 return c.players.filter(name=>ms.some(m=>m.p.includes(name))).map(name=>{
 let s={name,n:0,w:0,a:0,b:0,sum:0,d:0,h:0,t:0,short:[],scores:[],fin:[]}
 for(let m of ms){
 let i=m.p.indexOf(name)
 if(i<0||!m.result)continue
 let x=m.result[i],y=m.result[1-i]
 s.n++;s.w+=+(x.legs>y.legs);s.a+=x.legs;s.b+=y.legs
 if(x.avg!==null){s.sum+=x.avg*x.darts;s.d+=x.darts}
 s.h+=x.hits;s.t+=x.tries
 for(let k of ['short','scores','fin'])s[k].push(...x[k])
 }
 return s
 }).sort((a,b)=>b.w-a.w||(b.a-b.b)-(a.a-a.b)||b.a-a.a||c.players.indexOf(a.name)-c.players.indexOf(b.name))
}
