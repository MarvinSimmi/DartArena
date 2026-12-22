export function apply(db,q,user){
 const admin=user==='@',check=v=>{if(!v)throw Error('Eingaben, Berechtigung oder Spielstand prüfen.')}
 if(['delete','archive','rename','player','remove','reset','duplicate'].includes(q.action)){
 check(admin)
 let c=db[q.id]
 if(q.action==='player'||q.action==='remove'){
 let n=q.name
 check(typeof n==='string'&&n.trim()===n&&n.length&&n.length<=40&&n!=='@')
 if(q.action==='player'){
 if(db.roster.some(x=>x.toLowerCase()===n.toLowerCase()))throw Error('Spieler existiert bereits.')
 db.roster.push(n)
 }else{
 if(db.some(x=>x.players.includes(n)))throw Error('Spieler nimmt an einem Wettbewerb teil.')
 db.roster=db.roster.filter(x=>x!==n)
 }
 return
 }
 check(c&&Number.isInteger(q.id)&&q.id>=0)
 if(q.action==='delete'){check(q.name===c.name);db.splice(q.id,1)}
 if(q.action==='archive')c.archived=!c.archived
 if(q.action==='rename'){check(typeof q.name==='string'&&q.name.trim()&&q.name.length<=90);c.name=q.name}
 if(['duplicate','reset'].includes(q.action)){
 let copy=structuredClone(c);copy.archived=false
 if(copy.version===3&&!isLeague(copy)){copy.m=[];schedule(copy);advance(copy)}else copy.m=copy.m.filter(m=>m.g!=='KO'||(copy.mode==='K.o.'&&m.r===1))
 for(let m of copy.m){delete m.result;delete m.pending;delete m.by}
 if(q.action==='reset')db[q.id]=copy
 else{copy.name+=' · Kopie';db.push(copy)}
 }
 return
 }
 if(q.action==='day'){
 const c=db[q.id]
 check(admin&&c&&!c.archived&&isLeague(c))
 configureDay(c,q);return
 }
 if(q.action==='rules'){
 const c=db[q.id]
 check(admin&&c&&!c.archived&&isLeague(c))
 const next={...c,mode:'Liga',m:[]}
 rules(next,q)
 schedule(next)
 for(const [day,setting] of Object.entries(next.days||{}))if(setting.allPlay&&next.m.some(x=>x.r===+day))expandDay(next,+day)
 const key=x=>JSON.stringify([x.r,...x.p])
 const lookup=new Map(next.m.map(x=>[key(x),x]))
 for(const x of c.m)if(x.custom&&lookup.has(key(x)))lookup.get(key(x)).custom=x.custom
 if(next.days)next.days=Object.fromEntries(Object.entries(next.days).filter(([r])=>next.m.some(x=>x.r===+r)))
 for(const x of c.m.filter(x=>x.result||x.pending)){
 const y=lookup.get(key(x))
 if(!y)throw Error('Diese Verkürzung würde Ergebnisse entfernen.')
 const [a,b]=x.result||x.pending
 if(!a.line&&!validScore(next,y,a.legs,b.legs))throw Error('Diese Regel widerspricht einem vorhandenen Ergebnis.')
 Object.assign(y,x)
 }
 db[q.id]=next;return
 }
 if(q.action==='new'){
 const {name,players,mode,game,target,approval}=q
 check(admin&&typeof name==='string'&&name.trim()&&name.length<=90&&Array.isArray(players)&&players.length>=2&&players.length<=64&&new Set(players.map(x=>x.toLowerCase())).size===players.length&&players.every(x=>typeof x==='string'&&x.trim()&&x.length<=40&&x!=='@')&&['Liga','Hin & Rück','K.o.','Gruppen + K.o.','Doppel-K.o.','Gruppen + Doppel-K.o.'].includes(mode)&&typeof game==='string'&&game.length<=60&&Number.isInteger(target)&&target>=1&&target<=30)
 let c={name,players,mode,game,target,approval:!!approval,m:[],final:q.final||target,win:q.win??3,loss:q.loss??0,boards:q.boards||1,season:String(q.season||'').slice(0,40)}
 check([c.final,c.win,c.loss,c.boards].every(x=>Number.isInteger(x)&&x>=0&&x<=30)&&c.final>0&&c.win>c.loss&&c.boards>0)
 rules(c,q)
 schedule(c);advance(c)
 db.push(c);return
 }
 const c=db[q.id],m=c.m[q.i]
 check(!c.archived&&m&&(admin||m.p.includes(user)))
 if(q.action==='confirm'){
 check(m.pending&&(admin||m.by!==user))
 m.result=m.pending;delete m.pending
 }else if(q.action==='reject'){
 check(m.pending);delete m.pending;return
 }else{
 check(q.action==='save'&&(admin||(!m.result&&(!m.pending||m.by===user))))
 const goal=targetFor(c,m),rule=dayRule(c,m)
 const totals=rule?.sets?setTotals(rule,q.lines):null
 let d=q.data
 check(Array.isArray(d)&&d.length===2)
 const int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
 d=d.map(({legs,avg,darts,hits,tries,short,scores,fin},j)=>{
 if(totals)legs=totals.legs[j]
 check(int(legs,totals?231:goal)&&(avg===null||Number.isFinite(avg)&&avg>=0&&avg<=180)&&[darts,hits,tries].every(x=>int(x,100000))&&hits<=tries)
 for(let [arr,max] of [[short,100],[scores,180],[fin,170]])check(Array.isArray(arr)&&arr.length<=200&&arr.every(x=>int(x,max)&&x>0))
 check(short.length<=legs&&fin.length<=legs)
 return {legs,avg,darts,hits,tries,short,scores,fin,...(totals?{sets:totals.tally[j],line:q.lines.map(x=>x[j])}:{})}
 })
 if(!totals&&!validScore(c,m,d[0].legs,d[1].legs))throw Error('Ergebnis passt nicht zum Legmodus.')
 if(c.approval&&!admin){m.pending=d;m.by=user;return}
 m.result=d;delete m.pending
 }
 if(c.version===3){advance(c);return}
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
 let s={name,n:0,w:0,u:0,sf:0,sa:0,pts:0,a:0,b:0,sum:0,d:0,h:0,t:0,short:[],scores:[],fin:[]}
 for(let m of ms){
 let i=m.p.indexOf(name)
 if(i<0||!m.result)continue
 let x=m.result[i],y=m.result[1-i]
 const a=x.sets??x.legs,b=y.sets??y.legs
 s.sf+=x.sets||0;s.sa+=y.sets||0;s.n++;s.u+=+(a===b);s.pts+=a===b?(c.draw??1):a>b?(c.win??3):(c.loss??0);s.w+=+(a>b);s.a+=x.legs;s.b+=y.legs
 if(x.avg!==null){s.sum+=x.avg*x.darts;s.d+=x.darts}
 s.h+=x.hits;s.t+=x.tries
 for(let k of ['short','scores','fin'])s[k].push(...x[k])
 }
 return s
 }).sort((a,b)=>b.pts-a.pts||(b.a-b.b)-(a.a-a.b)||b.a-a.a||c.players.indexOf(a.name)-c.players.indexOf(b.name))
}

export function isLeague(c){return ['Liga','Hin & Rück'].includes(c.mode)}
export function drawAt(c){return c.draws?c.target-1:0}
export function targetFor(c,m){
 const rule=dayRule(c,m)
 if(rule?.legs)return (rule.legs+1)/2
 if(m.stage)return m.goal
 return m.g==='KO'&&c.m.filter(x=>x.g==='KO'&&x.r===m.r).length===1?c.final||c.target:c.target
}
function schedule(c){
 const groups=c.mode.startsWith('Gruppen')
 if(!groups&&!isLeague(c))return
 const count=groups?c.groups:1
 for(let j=0;j<count;j++){
 let a=c.players.filter((_,i)=>i%count===j)
 if(a.length%2)a.push(null)
 for(let pass=0;pass<c.rounds;pass++){
 for(let r=1;r<a.length;r++){
 for(let k=0;k<a.length/2;k++){
 const x=a[k],y=a[a.length-1-k]
 if(x&&y)c.m.push({p:(r+pass)%2?[x,y]:[y,x],g:groups?String.fromCharCode(65+j):'Liga',r:r+pass*(a.length-1)})
 }
 a.splice(1,0,a.pop())
 }
 }
 }
}
function advance(c){
 if(isLeague(c))return
 const old=c.m.filter(m=>m.g==='KO'), base=c.m.filter(m=>m.g!=='KO')
 if(base.some(m=>!m.result))return
 const double=c.mode.includes('Doppel'),next=[]
 let entrants=c.players
 if(base.length){
 const tables=Array.from({length:c.groups},(_,i)=>rank(c,String.fromCharCode(65+i)).map(x=>x.name))
 entrants=[]
 for(let k=0;k<c.qualify;k+=2)for(let j=0;j<c.groups;j++){
 entrants.push(tables[j][k])
 if(c.qualify>1)entrants.push(tables[(j+1)%c.groups][k+1])
 }
 }
 let size=2**Math.ceil(Math.log2(entrants.length)),upper=entrants.slice(),lower=[],round=0,lr=0
 for(let i=0;i<size-entrants.length;i++)upper.splice(2*i+1,0,null)
 function play(list,stage,r,goal){
 const winners=[],losers=[]
 let ready=true
 for(let i=0;i<list.length;i+=2){
 const p=list.slice(i,i+2)
 if(!p[0]||!p[1]){winners.push(p[0]||p[1]||null);losers.push(null);continue}
 const key=stage+'-'+r+'-'+i
 const match=old.find(x=>x.key===key&&x.p.every((n,j)=>n===p[j]))||{p,key,stage,r,g:'KO',goal}
 next.push(match)
 if(!match.result){ready=false;continue}
 const w=+(match.result[0].legs<match.result[1].legs)
 winners.push(p[w]);losers.push(p[1-w])
 }
 return {winners,losers,ready}
 }
 function build(){
 while(upper.length>1){
 const n=upper.length
 const stage=double?'Gewinnerrunde':n===2?'Finale':n===4?'Halbfinale':n===8?'Viertelfinale':'K.-o.-Runde'
 const a=play(upper,stage,++round,!double&&n===2?c.final:n===4?c.semi:c.target)
 if(!a.ready)return
 upper=a.winners
 if(!double){
 if(n===4&&c.third)play(a.losers,'Platz 3',round+1,c.bronze)
 continue
 }
 if(round===1)lower=a.losers
 else{
 const drop=a.losers.reverse()
 const b=play(lower.flatMap((x,i)=>[x,drop[i]]),'Verliererrunde',++lr,c.lower)
 if(!b.ready)return
 lower=b.winners
 }
 if(lower.length>1){
 const b=play(lower,'Verliererrunde',++lr,c.lower)
 if(!b.ready)return
 lower=b.winners
 }
 }
 if(double){
 const a=play([upper[0],lower[0]],'Grand Final',1,c.final)
 if(a.ready&&a.winners[0]===lower[0])play([upper[0],lower[0]],'Entscheidungsfinale',2,c.final)
 }
 }
 build()
 if(old.some(x=>(x.pending||x.result)&&!next.includes(x)))throw Error('Korrektur würde ein bereits gespieltes oder eingereichtes Folgespiel ändern.')
 c.m=base.concat(next)
}

function validScore(c,m,a,b){
 const goal=targetFor(c,m)
 if(m.g!=='KO'&&(dayRule(c,m)?.draws??c.draws))return (a===goal-1&&b===a)||(Math.max(a,b)===goal&&Math.min(a,b)<goal-1)
 return Math.max(a,b)===goal&&a!==b
}
function rules(c,q){
 c.version=3
 const groups=c.mode.startsWith('Gruppen')
 c.rounds=isLeague(c)||groups?q.rounds??(c.mode==='Hin & Rück'?2:1):1
 c.groups=groups?q.groups??2:1
 c.qualify=groups?q.qualify??2:1
 c.draws=!!q.draws&&(groups||isLeague(c))
 c.third=!!q.third&&!c.mode.includes('Doppel')&&!isLeague(c)
 for(const k of ['win','draw','loss','semi','lower','bronze']){
 c[k]=q[k]??({win:3,draw:1,loss:0}[k]??c.target)
 if(!Number.isInteger(c[k])||c[k]>30||c[k]<(['draw','loss'].includes(k)?0:1))throw Error('Punkte oder Gewinnlegs prüfen.')
 }
 if(!Number.isInteger(c.rounds)||c.rounds<1||c.rounds>12)throw Error('1 bis 12 Durchgänge möglich.')
 if(c.draws&&c.target<2)throw Error('Remis benötigt mindestens zwei Gewinnlegs.')
 if(c.win<=c.loss)throw Error('Sieg muss mehr als Niederlage zählen.')
 if(groups&&(![2,4,8].includes(c.groups)||![1,2,4].includes(c.qualify)||c.players.length<c.groups*Math.max(2,c.qualify)))throw Error('Zu wenige Teilnehmer für diese Gruppen oder Qualifikationsplätze.')
 if(c.third&&(groups?c.groups*c.qualify:c.players.length)<4)throw Error('Platz 3 benötigt mindestens vier Teilnehmer im K.-o.-Feld.')
}
export function dayRule(c,m){
 return m?.custom||c.days?.[m?.r]?.rule
}
function expandDay(c,r){
 const cycle={...c,m:[],rounds:1}
 schedule(cycle)
 const n=c.players.length-1+c.players.length%2
 const added=cycle.m.filter(x=>x.r!==1+(r-1)%n).map(x=>({
   p:x.p,g:'Liga',r,extra:1+(x.r-r%n+n)%n
 })).sort((a,b)=>a.extra-b.extra)
 const last=c.m.findLastIndex(x=>x.r===r)
 c.m.splice(last+1,0,...added)
}
function configureDay(c,q){
 const m=q.i==null?null:c.m[q.i]
 if(!Number.isInteger(q.r)||!c.m.some(x=>x.r===q.r)||q.i!=null&&(!Number.isInteger(q.i)||m?.r!==q.r))throw Error('Spieltag prüfen.')
 if(m&&(m.result||m.pending))throw Error('Eingereichte Begegnungen behalten ihren Modus.')
 const {points,start,out,legs,sets,month}=q
 const best=n=>Number.isInteger(n)&&n>=3&&n<=21&&n%2===1
 if(m&&q.clear){delete m.custom;return}
 if(![170,301,501,701].includes(points)||!['Single','Double','Master'].includes(start)||!['Single','Double','Master'].includes(out)||!best(legs)||!(sets===0||best(sets))||typeof month!=='string'||month&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw Error('Spielregeln oder Monat prüfen.')
 const rule={points,start,out,legs,sets,draws:!!q.draws}
 if(m){m.custom=rule;return}
 const prev=!!c.days?.[q.r]?.allPlay,allPlay=q.allPlay??prev
 if(typeof allPlay!=='boolean')throw Error('Spieltag-Modus prüfen.')
 if(allPlay&&!prev)expandDay(c,q.r)
 if(!allPlay&&prev){
 const extra=x=>x.r===q.r&&x.extra
 if(c.m.some(x=>extra(x)&&(x.result||x.pending||x.custom)))throw Error('Zusatzspiele mit Ergebnissen oder eigenen Regeln können nicht entfernt werden.')
 c.m=c.m.filter(x=>!extra(x))
 }
 c.days??={}
 for(const x of c.m.filter(x=>x.r===q.r&&!x.custom&&(x.result||x.pending))){
 x.custom=dayRule(c,x)||{legacy:true,draws:!!c.draws}
 }
 c.days[q.r]={month,rule,allPlay}
}
function setTotals(rule,lines){
 const tally=[0,0],legs=[0,0],target=(rule.sets+1)/2,goal=(rule.legs+1)/2
 const over=()=>Math.max(...tally)===target||rule.draws&&tally.every(n=>n===target-1)
 if(!Array.isArray(lines)||lines.length>rule.sets)throw Error('Satzstände prüfen.')
 for(const pair of lines){
 if(over()||!Array.isArray(pair)||pair.length!==2||!pair.every(n=>Number.isInteger(n)&&n>=0)||Math.max(...pair)!==goal||pair[0]===pair[1])throw Error('Jeden gespielten Satz bis zum Gewinnleg eintragen. Keine weiteren Sätze nach Spielende.')
 tally[+(pair[1]>pair[0])]++
 legs[0]+=pair[0];legs[1]+=pair[1]
 }
 if(!over())throw Error('Es fehlen noch Sätze.')
 return {tally,legs}
}
