import {mkdir,rename,open} from 'node:fs/promises'
import {createReadStream,createWriteStream,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pipeline} from 'node:stream/promises'
const repo='onnx-community/Qwen2.5-0.5B-Instruct'
await mkdir('models/writer/onnx',{recursive:true})
for(const name of ['config.json','generation_config.json','tokenizer_config.json','tokenizer.json','onnx/model_q4.onnx']){
 const target='models/writer/'+name
 if(existsSync(target))continue
 const url='https://huggingface.co/'+repo+'/resolve/main/'+name
 if(name.endsWith('.onnx')){
  const size=786156820
  const file=await open(target+'.part',existsSync(target+'.part')?'r+':'w+')
  let offset=(await file.stat()).size
  const worker=async()=>{
   while(offset<size){
    const start=offset,end=Math.min(size,offset+8388608)-1
    offset=end+1
    for(let n=0;n<5;n++){
     try{
      const r=await fetch(url+'?download=true&piece='+start,{headers:{Range:'bytes='+start+'-'+end},signal:AbortSignal.timeout(90000)})
      if(r.status!==206||r.headers.get('content-range')!=='bytes '+start+'-'+end+'/'+size){
       await r.body?.cancel()
       throw Error('Range failed '+r.status)
      }
      const bytes=Buffer.from(await r.arrayBuffer())
      if(bytes.length!==end-start+1)throw Error('Short chunk')
      await file.write(bytes,0,bytes.length,start)
      console.log(end+1)
      break
     }catch(e){if(n===4)throw e;console.warn(e.message)}
    }
   }
  }
  await Promise.all(Array.from({length:5},worker))
  await file.close()
  const hash=createHash('sha256')
  for await(const b of createReadStream(target+'.part'))hash.update(b)
  if(hash.digest('hex')!=='09235a3b1c135cd04ef570e5053b5c079e028078a2cc5f76ba6a251e91bf3296')throw Error('Invalid model checksum')
  await rename(target+'.part',target)
  continue
 }
 const res=await fetch(url)
 if(!res.ok)throw Error(name+' download failed '+res.status)
 await pipeline(res.body,createWriteStream(target+'.part'))
 await rename(target+'.part',target)
 console.log(name)
}
