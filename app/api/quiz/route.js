import {spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {plan} from '../../../video/prompt.mjs'
import {GET as getVoices} from '../voices/route'
import {valid,sample} from '../../../video/model.mjs'

let busy=false
function checked(input){
 const q=Object.fromEntries(Object.keys(sample).map(k=>[k,input[k]]))
 const limits={title:55,brand:16,question:74,reason:92}
 if(typeof q.narrator!=='string'||q.narrator.length>200||q.narrator.includes('\0')||
 !Number.isInteger(q.rate)||Math.abs(q.rate)>4||!Number.isInteger(q.volume)||q.volume<5||q.volume>100)throw Error()
 if(Object.entries(limits).some(([k,n])=>typeof q[k]!=='string'||q[k].length>n)||
 !Array.isArray(q.options)||q.options.some(a=>typeof a!=='string'||a.length>20)||
 !valid(q)||![0,1,2,3].includes(q.correct)||!Number.isInteger(q.seconds)||q.seconds<12||q.seconds>45||
 !Number.isInteger(q.count)||q.count<2||q.count>6||!Number.isFinite(q.speed)||q.speed<.5||q.speed>2||
 ![q.shirt,q.accent].every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c))||
 typeof q.level!=='string'||!/^([ABC][12])$/.test(q.level))throw Error()
 return {...q,scene:!!q.scene,teacher:!!input.teacher,hd:!!input.hd}
}
export async function POST(req){
 if(req.headers.get('origin')!=='http://'+req.headers.get('host')||!/^(127\.0\.0\.1|localhost):\d+$/.test(req.headers.get('host'))||req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length'))>8192)return new Response('Invalid local request',{status:403})
 if(busy)return new Response('Another job is running.',{status:409})
 let q,render
 try{
  const data=await req.json()
  render=data.render===true
  if(typeof data.prompt==='string'&&render){
   const voices=await (await getVoices(req)).json()
   try{q=plan(data.prompt,voices.map(v=>v.name),false,typeof data.settings==='string'?data.settings.slice(0,900):'')}catch(e){return new Response(e.message,{status:400})}
  }else q=checked(data.q)
  q.audition=!render&&data.audition===true
 }catch{return new Response('Check the quiz fields.',{status:400})}
 if(busy)return new Response('Another job is running.',{status:409})
 busy=true
 const id=randomUUID()
 const child=spawn(process.execPath,['services/render.mjs',id,render?'render':'voice'],{windowsHide:true})
 child.stdin.on('error',()=>{})
 child.stdin.end(JSON.stringify(q))
 child.stderr.on('data',d=>console.error(d.toString()))
 const stream=new ReadableStream({
 start(controller){
 let closed=false
 const send=s=>{if(!closed)controller.enqueue(Buffer.from(s))}
 child.stdout.on('data',d=>send(d))
 function finish(code){
 busy=false
 if(closed)return
 send(code?'ERROR\n':render?'DONE '+id+'.mp4\n':'')
 closed=true
 controller.close()
 }
 child.once('error',()=>finish(1))
 child.once('close',finish)
 this.stop=()=>{closed=true;child.kill()}
 },
 cancel(){this.stop()}
 })
 return new Response(stream,{headers:{'Content-Type':'text/plain','Cache-Control':'no-store'}})
}
