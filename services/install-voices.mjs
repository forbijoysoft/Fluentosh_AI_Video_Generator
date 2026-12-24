import {mkdir,rename,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
const repo='onnx-community/Kokoro-82M-v1.0-ONNX'
await mkdir('models/kokoro/onnx',{recursive:true})
for(const name of ['config.json','tokenizer.json','tokenizer_config.json','onnx/model_quantized.onnx']){
 const target='models/kokoro/'+name
 if(existsSync(target))continue
 const res=await fetch('https://huggingface.co/'+repo+'/resolve/main/'+name)
 if(!res.ok)throw Error(name+' download failed '+res.status)
 const data=Buffer.from(await res.arrayBuffer())
 if(name.endsWith('.json'))JSON.parse(data.toString())
 else if(data.length<70000000)throw Error('Incomplete neural voice model')
 await writeFile(target+'.part',data)
 await rename(target+'.part',target)
 console.log(name,data.length)
}
