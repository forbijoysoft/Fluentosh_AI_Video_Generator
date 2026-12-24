import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {existsSync} from 'node:fs'
import {cleanScript} from '../../../video/prompt.mjs'

let busy=false
export async function POST(req){
 const host=req.headers.get('host')
 if(!/^(localhost|127\.0\.0\.1):\d+$/.test(host)||req.headers.get('origin')!=='http://'+host||
 req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length'))>8192)
  return new Response('Invalid local request.',{status:403})
 const data=await req.json().catch(()=>null)
 if(typeof data?.instruction!=='string'||!data.instruction.trim()||data.instruction.length>900||
 typeof data.level!=='string'||!/^([ABC][12])$/.test(data.level))return new Response('Enter a short lesson prompt.',{status:400})
 if(!existsSync('models/writer/onnx/model_q4.onnx'))
  return new Response('The offline writer is missing. Run node services/install-writer.mjs once or choose a prepared topic.',{status:422})
 if(busy)return new Response('A lesson is already being written.',{status:409})
 busy=true
 try{
  const lesson={instruction:data.instruction,dialogue:!!data.dialogue,level:data.level}
  const {stdout}=await promisify(execFile)(process.execPath,['services/write-script.mjs'],{
   env:{...process.env,FLUENTOSH_LESSON:JSON.stringify(lesson)},windowsHide:true,signal:req.signal,timeout:180000
  })
  const {text}=JSON.parse(stdout.trim().split('\n').at(-1))
  const script=cleanScript(text,lesson.dialogue)
  return Response.json({script})
 }catch(e){
  console.error('Script preparation failed',e.message)
  return new Response('The local writer could not create a short script. Try a more specific topic or paste your own lines.',{status:422})
 }finally{busy=false}
}
