export function parseScolia(text){
 const sides=[{},{}],lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
 for(const [i,line] of lines.entries()){
 const s=line.replace(/(\d),(\d)/g,'$1.$2').replace(/\s*\/\s*/g,'/')
 const labels=[['legs',/legs?\s*(gewonnen|won)|won legs/i],['avg',/schnitt|3[- ]?dart (avg|average)|^\S+\s+average/i],['darts',/w[üuiir]+rfe|darts(?: thrown)?|throws/i],['short',/best(es)? leg/i],['fin',/finish|highest checkout/i],['ratio',/checkout/i],['scores',/\s180\s/]]
 const item=labels.find(([,re])=>re.test(s))
 if(!item||/first|erster|scoring|first.9/i.test(s))continue
 const [k]=item
 if(k==='legs'&&i){
 const names=lines[i-1].split(/\s+/)
 if(names.length===2)names.forEach((v,j)=>sides[j].name=v)
 }
 const nums=s.match(/\d+(?:\.\d+)?(?:\/\d+)?|(?:^|\s)[—–-](?=\s|$)/g)||[]
 if(k==='scores')nums.splice(1,1)
 if(k==='avg'&&/3[- ]?dart/i.test(s))nums.splice(1,1)
 if(nums.length<2)continue
 sides.forEach((p,j)=>{
 const str=nums[j],n=Number(str)
 if(k==='ratio'){
 if(/^\d+\/\d+$/.test(str)){const [h,t]=str.split('/').map(Number);if(h<=t){p.hits=h;p.tries=t}}
 }else if(k==='avg'&&n>=0&&n<=180)p.avg=n
 else if(Number.isInteger(n)&&n>=0){
 if(k==='legs'&&n<=30)p.legs=n
 if(k==='darts'&&n>0&&n<10000)p.darts=n
 if(k==='short'&&n>0&&n<=100)p.short=[n]
 if(k==='fin'&&n>=100&&n<=170)p.fin=[n]
 if(k==='scores'&&n>0&&n<=100)p.scores=Array(n).fill(180)
 }
 })
 }
 return sides
}
export function recognize(file,status){
 return new Promise((resolve,reject)=>{
 const frame=document.createElement('iframe')
 frame.hidden=true;frame.setAttribute('sandbox','allow-scripts')
 const timeout=setTimeout(()=>end(null),120000)
 function end(text){
 clearTimeout(timeout);window.removeEventListener('message',receive);frame.remove()
 if(text)resolve(text);else reject(Error('Erkennung fehlgeschlagen. Verbindung prüfen oder den Text des Screenshots unten einfügen.'))
 }
 function receive(e){
 if(e.source!==frame.contentWindow)return
 if(e.data.ready)frame.contentWindow.postMessage(file,'*')
 else if(e.data.status)status(e.data.status)
 else end(e.data.text)
 }
 window.addEventListener('message',receive)
 frame.srcdoc=`<script src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js"></script>
 <script>
 onmessage=async e=>{
 try{
 const w=await Tesseract.createWorker('eng',1,{cacheMethod:'none',workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5',langPath:'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int',logger:m=>{if(m.status==='recognizing text')parent.postMessage({status:'Bild lesen · '+Math.round(m.progress*100)+' %'},'*')},errorHandler:()=>parent.postMessage({text:null},'*')})
 await w.setParameters({tessedit_pageseg_mode:'6'})
 const img=new Image();img.src=URL.createObjectURL(e.data);await img.decode()
 const scale=Math.min(1,2400/Math.max(img.width,img.height)),canvas=document.createElement("canvas")
 canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale)
 canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(img.src)
 const {data}=await w.recognize(canvas)
 await w.terminate()
 parent.postMessage({text:data.text},'*')
 }catch{parent.postMessage({text:null},'*')}
 }
 parent.postMessage({ready:true},'*')
 </script>`
 document.body.append(frame)
 })
}
