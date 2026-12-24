import {bundle} from '@remotion/bundler'
import {selectComposition,renderMedia} from '@remotion/renderer'
import path from 'node:path'
import {mkdirSync} from 'node:fs'
import {sample} from '../video/model.mjs'
import {narrate} from './voice.mjs'
if(process.argv[2]&&!/^[a-f0-9-]{36}$/.test(process.argv[2]))throw Error('Invalid job')
const q=await narrate(process.argv[2]?JSON.parse(await new Promise(resolve=>{let s='';process.stdin.setEncoding('utf8').on('data',c=>s+=c).on('end',()=>resolve(s))})):sample)
if(process.argv[3]==='voice'){
 await new Promise(resolve=>process.stdout.write(JSON.stringify(q),resolve))
 process.exit(0)
}
const serveUrl=await bundle({entryPoint:path.resolve('video/root.jsx')})
const settings={serveUrl,browserExecutable:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',inputProps:{q}}
const composition=await selectComposition({...settings,id:'Quiz'})
mkdirSync('exports',{recursive:true})
await renderMedia({...settings,composition,concurrency:2,scale:q.hd?1:2/3,codec:'h264',audioCodec:'aac',outputLocation:path.resolve('exports',(process.argv[2]||'sample')+'.mp4'),onProgress:({progress})=>console.log(Math.floor(progress*100))})
