import {stat,readdir} from 'node:fs/promises'
import {createReadStream} from 'node:fs'
import {Readable} from 'node:stream'
import path from 'node:path'

export async function GET(req){
 if(!/^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.get('host')))return new Response(null,{status:403})
 const name=new URL(req.url).searchParams.get('file')||''
 const allowed=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.mp4$/
 if(!name){
  const files=(await readdir('exports').catch(()=>[])).filter(n=>allowed.test(n))
  const items=await Promise.all(files.map(async file=>{
   const info=await stat(path.resolve('exports',file))
   return {file,date:info.mtimeMs,bytes:info.size}
  }))
  return Response.json(items.sort((a,b)=>b.date-a.date),{headers:{'Cache-Control':'no-store'}})
 }
 if(!allowed.test(name))return new Response(null,{status:404})
 const file=path.resolve('exports',name)
 const info=await stat(file).catch(()=>null)
 if(!info?.size)return new Response(null,{status:404})
 const range=req.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/)
 const start=range?Number(range[1]):0
 const end=Math.min(Number(range?.[2]||info.size-1),info.size-1)
 if(start>end)return new Response(null,{status:416})
 const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-start+1)}
 if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+info.size
 return new Response(Readable.toWeb(createReadStream(file,{start,end})),{status:range?206:200,headers})
}
