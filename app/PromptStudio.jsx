import {useState} from 'react'
import {Sparkles,Download} from 'lucide-react'
import {plan} from '../video/prompt.mjs'

const examples=[
 ['Grammar quiz','Create a 15-second B1 English grammar quiz about Past Simple and Past Continuous.'],
 ['Restaurant','Create an animated English conversation between a customer and a waiter at a restaurant.'],
 ['At the airport','Make an A2 British English conversation at the airport. Speak slowly.'],
 ['AI dialogue','Create a conversation between two people asking for directions to the library.'],
 ['My own script','Script:\nMia: Do you fancy a walk?\nSam: I’d love to! Where shall we go?\nMia: Let’s go to the park.']
]

export default function PromptStudio({voices,job,setJob,edit}){
 const [prompt,write]=useState('')
 const [status,report]=useState('')
 const [file,save]=useState('')
 const [error,warn]=useState('')
 const [settings,remember]=useState('')
 const [script,showScript]=useState('')
 const [duration,measure]=useState(null)
 function update(value,context=''){write(value);remember(context);showScript('');warn('');report('');save('')}
 function draft(){
  try{return plan(prompt,voices.map(v=>v.name),true,settings)}catch(e){warn(e.message)}
 }
 async function create(review=false){
  const project=draft()
  if(!project)return
  const controller=new AbortController()
  setJob(controller);warn('');save('');measure(null)
  try{
   const send=(url,data)=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal})
   let input=prompt,context=settings
   if(project.instruction){
    report('Writing your lesson on this laptop…')
    const response=await send('/api/script',{instruction:prompt,dialogue:project.dialogue,level:project.level})
    if(!response.ok)throw Error(response.status===422?await response.text():'Could not prepare your lesson.')
    input=(await response.json()).script
    context=prompt
    showScript(input)
   }
   if(review){
    if(project.instruction)update(input,context)
    else if(project.lines)update('Script:\n'+project.lines.map(l=>l.label+': '+l.text).join('\n'),settings||prompt)
    else edit(project)
    return
   }
   report(project.title+' · Preparing narration…')
   let res
   do{
    res=await send('/api/quiz',{prompt:input,settings:context,render:true})
    if(res.status===409){
     report('Waiting for the current video to finish…')
     await new Promise(resolve=>setTimeout(resolve,3000))
    }
   }while(res.status===409)
   if(!res.ok)throw Error(res.status<500?await res.text():'Studio unavailable. Check the server terminal.')
   let log=''
   for await(const part of res.body.pipeThrough(new TextDecoderStream())){
    log+=part
    const last=log.trim().split('\n').at(-1)
    if(/^\d+$/.test(last))report(project.title+' · Rendering '+last+'%')
    if(last.startsWith('VOICE '))report(project.title+' · Recording line '+last.slice(6))
   }
   const name=log.match(/DONE ([a-f0-9-]+\.mp4)/)?.[1]
   if(!name)throw Error('Could not render the video. Check the server terminal and try again.')
   report(project.title+' · Saved in exports')
   save(name)
  }catch(e){report('');warn(controller.signal.aborted?'Generation cancelled.':e.message)}
  finally{setJob(null)}
 }
 const url='/api/movie?file='+file
 return <section className="composer">
 <p>FLUENTOSH　 /　 LEARN • PRACTICE • SPEAK</p>
 <h2>What would you like to teach?</h2>
 <textarea aria-label="Video prompt" maxLength={900} disabled={!!job} rows={4} value={prompt} onChange={e=>update(e.target.value,/^script\s*:/i.test(e.target.value)?settings:'')} placeholder={examples[1][1]}/>
 <div className="flex flex-wrap gap-2 my-3">{examples.map(([label,value])=><button key={label} disabled={!!job} onClick={()=>update(value)}>{label}</button>)}</div>
 <div className="flex items-center flex-wrap gap-3">
 {job?<button onClick={()=>job.abort()}>Cancel generation</button>:<>
 <button className="primary" disabled={!voices?.length||!prompt.trim()} onClick={()=>create()}><Sparkles/>Generate Video</button>
 {prompt.trim()&&voices?.length>0&&<button onClick={()=>create(true)}>Edit before rendering</button>}</>}
 </div>
 <small>Offline script writer + animated templates · Portrait MP4 · Duration expands to fit speech</small>
 {!voices?.length&&<small>{voices?'No installed voices found. Check Voice Library.':'Checking voices…'}</small>}
 <details><summary>Supported prompts</summary>
 <div>New dialogue and lesson topics use a small local AI writer. It can make mistakes. Choose Edit before rendering to check the script. Visuals use reusable characters and backgrounds.</div>
 <div>One quiz on simple, continuous or perfect tenses (past or present), articles, prepositions, comparatives or first conditional. Conversations at restaurants, cafés, airports, supermarkets, interviews, school, hospitals or work, plus greetings. Each topic has a prepared example. Add a level, British English, slow, 12–45 seconds or 1080p. Level changes the badge. For your own words, choose My own script and write up to eight lines for one or two speakers.</div></details>
 {error&&<div role="alert">{error}</div>}
 {status&&<div className="mt-4 font-bold" role="status">{status}</div>}
 {script&&<details><summary>AI script · check before publishing</summary><div className="whitespace-pre-wrap">{script}</div>{!job&&<button onClick={()=>update(script,prompt)}>Revise script</button>}</details>}
 {file&&<div className="mt-4 flex flex-wrap items-center gap-6"><video src={url} controls playsInline onLoadedMetadata={e=>measure(Math.round(e.currentTarget.duration))} style={{width:270,maxWidth:'100%',borderRadius:18}}/><a className="flex gap-2 font-bold" href={url} download={'Fluentosh-'+file}><Download/> Download MP4 {duration&&'· '+duration+' seconds'}</a></div>}
 </section>
}
