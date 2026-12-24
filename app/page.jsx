'use client'
import {useState,useEffect,useRef} from 'react'
import {LayoutDashboard,Clapperboard,PanelsTopLeft,Users,Blend,Mic,Music,Folder,Film,Settings,Plus,Menu,Play,ArrowRight,Monitor,Clock,Check} from 'lucide-react'
import {Player} from '@remotion/player'
import PromptStudio from './PromptStudio'
import Movies from './Movies'
import Quiz from '../video/Quiz'
import {sample,fps,timing,valid,withSpeech} from '../video/model.mjs'

const pages=['Dashboard','Create Video','Video Templates','Character Library','Animation Library','Voice Library','Music Library','My Projects','Exported Videos','Settings']
const icons=[LayoutDashboard,Clapperboard,PanelsTopLeft,Users,Blend,Mic,Music,Folder,Film,Settings]
const key='fluentosh-v1'
export default function Home(){
 const [tab,go]=useState(0),[open,toggle]=useState(false),[projects,list]=useState([]),[q,set]=useState(sample),[msg,say]=useState('')
 const player=useRef(null)
 const [spoken,voice]=useState(null),[job,setJob]=useState(null)
 const [voices,setVoices]=useState(null),[demo,setDemo]=useState(null)
 const [loading,setLoading]=useState('')
 useEffect(()=>{
  fetch('/api/voices').then(r=>r.json()).then(setVoices).catch(()=>setVoices([]))
 },[])
 const current=q.narrator||voices?.[0]?.name||''
 const available=voices?.some(v=>v.name===current)
 const view=spoken?withSpeech(q,spoken.intro,spoken.answer):q
 async function audition(name){
  setLoading(name);say('');setDemo(null)
  try{
   const res=await fetch('/api/quiz',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({audition:true,q:{...sample,narrator:name,question:'Hey there! Ready to practise? Let’s try a quick English quiz together.'}})})
   if(!res.ok)throw Error()
   const result=await res.json()
   setDemo({name,src:result.intro.src})
  }catch{say('Voice unavailable. Try another installed voice.')}
  finally{setLoading('')}
 }
 async function generate(render){
 if(!valid(q))return say('Complete the quiz with four different answers.')
 if(!available)return say('Choose an installed narrator first.')
 player.current?.pause()
 const controller=new AbortController()
 setJob(controller)
 say('Preparing narration…')
 try{
 const res=await fetch('/api/quiz',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:{...q,narrator:current},render}),signal:controller.signal})
 if(!res.ok)return say(await res.text())
 if(!render){
 const result=await res.json()
 voice(result)
 say('Narrated preview · '+result.seconds+' seconds')
 requestAnimationFrame(()=>{player.current?.unmute();player.current?.seekTo(0);player.current?.play()})
 return
 }
 let log=''
 for await(const part of res.body.pipeThrough(new TextDecoderStream())){
 log+=part
 const progress=log.match(/(\d+)\s*$/)
 if(progress)say('Rendering '+progress[1]+'%')
 }
 say(log.includes('DONE ')?'Saved to exports/'+log.split('DONE ')[1]:'Render failed. Check the server terminal.')
 }catch(e){say(controller.signal.aborted?'Cancelled':'Generation failed. Check the selected voice and the server terminal.')}
 finally{setJob(null)}
 }
 useEffect(()=>{try{list(JSON.parse(localStorage.getItem(key)||'[]').filter(valid))}catch{say('Could not read local drafts.')}},[])
 function change(data){
 if(Object.keys(data).some(k=>['question','reason','options','correct','narrator','rate'].includes(k))){
 player.current?.pause();voice(null)
 }
 set({...q,...data});say('')
 }
 function nav(i){go(i);toggle(false);say('');setDemo(null)}
 function edit(item){voice(null);set({...sample,...item});nav(10);player.current?.seekTo(24)}
 function save(){
 if(!valid(q))return say('Fill every field and use four different answers.')
 const item={...q,narrator:current,id:q.id||crypto.randomUUID(),date:new Date().toLocaleString()}
 const next=[item,...projects.filter(p=>p.id!==item.id)]
 try{localStorage.setItem(key,JSON.stringify(next));list(next);set(item);say('Saved on this browser.')}catch{say('Storage unavailable. Check browser permissions.')}
 }
 const field=(label,k,max)=><label>{label}<input maxLength={max} value={q[k]} onChange={e=>change({[k]:e.target.value})}/></label>
 const range=(label,k,min,max,step=1)=><label>{label} · {q[k]}<input type="range" min={min} max={max} step={step} value={q[k]} onChange={e=>change({[k]:+e.target.value})}/></label>
 const create=<button className="primary" onClick={()=>nav(1)}><Plus/>Create New Video</button>
 const cards=<><div className="flex items-center justify-between my-6"><h2>{tab===7?'Saved projects':'Recent projects'}</h2>{tab===0&&<button onClick={()=>nav(7)}>View all <ArrowRight/></button>}</div>
 <div className="cards">{projects.slice(0,tab===7?undefined:3).map(p=><button className="card" key={p.id} onClick={()=>edit(p)}><b>{p.level} · {p.title}</b><small>{p.date} · {p.seconds}s</small></button>)}
 {!projects.length&&<button className="empty" onClick={()=>edit(sample)}><Folder/>Your saved quizzes will appear here. Start a quiz <ArrowRight/></button>}</div></>
 return <div className="shell">
 <aside inert={!!job} className={open?'visible':''}><div className="logo"><i><Play fill="white"/></i><div>Fluentosh<small>AI VIDEO STUDIO</small></div></div>
 {pages.map((name,i)=>{const Icon=icons[i];return <div key={name}>{[0,2,7].includes(i)&&<h4>{i===0?'Workspace':i===2?'Libraries':'Manage'}</h4>}<button className={i===tab?'active':''} onClick={()=>nav(i)}><Icon/>{name}</button></div>})}
 <footer><Monitor/> Local workspace</footer></aside>
 <main><header><button className="mobile" onClick={()=>toggle(!open)}><Menu/></button><h1>{pages[tab]||'Grammar quiz editor'}</h1><span className="ml-auto text-sm text-slate-500">fluentosh.com</span><strong>F</strong></header>
 <article>{[0,1].includes(tab)&&<>
 <PromptStudio voices={voices} job={job} setJob={setJob} edit={edit}/>
 {tab===0&&<div className="mt-4" inert={!!job}>{create}</div>}
 </>}
 {!job&&[0,2,3,4].includes(tab)&&<><h2 className="my-6">{['Manual editor','','Available templates','Characters','Animations'][tab]}</h2>
 <button className="card featured" onClick={()=>edit(sample)}><span className="tile">{tab===3||tab===4?'☏':'A B'}</span><div><b>{tab===3?'Home cook':tab===4?'Cooking and taking a call':'Animated Grammar Quiz'}</b><small>Editable example · 9:16 · 15 seconds</small></div><ArrowRight className="ml-auto"/></button></>}
 {tab===7&&create}{!job&&[0,7].includes(tab)&&cards}
 {tab===9&&<section><h2>Studio defaults</h2>Portrait · 1080 × 1920 · 30 fps. Adjust colours and timing inside each quiz. Drafts are stored in this browser.</section>}
 {tab===5&&<><h2>Offline voices</h2>
 <p className="my-4 text-slate-600">{!voices?'Checking local voices…':voices.length?'Listen to a sample before you choose a narrator. Neural voices run locally and may take a few seconds.':'Install a US or UK English desktop speech voice in Windows Settings, then refresh.'}</p>
 <div className="cards">{voices?.map(v=><section key={v.name}>
 <h2>{v.name}</h2><small>{v.gender} · {v.engine||'Windows desktop'}</small>
 <div className="flex flex-wrap gap-2 my-3"><button disabled={!!loading} onClick={()=>audition(v.name)}><Play/>{loading===v.name?'Preparing…':'Listen'}</button>
 <button className="primary" disabled={!!loading} onClick={()=>edit({...sample,narrator:v.name})}>New quiz with this voice</button></div>
 {demo?.name===v.name&&<audio controls autoPlay className="max-w-full" src={demo.src}/>}
 </section>)}</div></>}
 {tab===8&&<Movies/>}
 {tab===6&&<section><h2>Music Library</h2>Planned for phase 5.</section>}
 {tab===10&&<>
 <div className="toolbar">{job?<button onClick={()=>job.abort()}>Cancel</button>:<><button onClick={save}><Check/>Save project</button><button disabled={!available} onClick={()=>generate(true)}>Export MP4</button><button disabled={!available} className="primary" onClick={()=>generate(false)}><Play/>Generate Video</button></>}</div>
 <div className="mb-4 flex flex-wrap items-center gap-2 text-sm" role="status">
 <Mic size={18}/>{job?'Preparing audio and video…':spoken?'Voice ready · The countdown is silent.':'Silent preview · Click Generate Video after editing to add narration.'}
 {spoken&&!job&&<button onClick={event=>{
 const p=player.current
 p.unmute()
 if(p.getVolume()===0)p.setVolume(1)
 p.seekTo(0)
 p.play(event)
 }}>Replay with voice</button>}
 </div>
 <div className="editor" inert={!!job}><section><h2>Quiz content</h2>
 {field('Video title','title',55)}
 <label>English level<select value={q.level} onChange={e=>change({level:e.target.value})}>{'A1 A2 B1 B2 C1 C2'.split(' ').map(l=><option key={l}>{l}</option>)}</select></label>
 {field('Question · use _____ for the gap','question',74)}
 <h4>Choose the correct answer</h4>
 {q.options.map((a,i)=><div className="flex items-center gap-2 mb-2" key={i}><button aria-label={'Correct '+'ABCD'[i]} className={q.correct===i?'correct':''} onClick={()=>change({correct:i})}>{'ABCD'[i]}</button><input aria-label={'Answer '+i} maxLength={20} value={a} onChange={e=>change({options:q.options.map((v,j)=>i===j?e.target.value:v)})}/></div>)}
 <label>Explanation<textarea rows={3} maxLength={92} value={q.reason} onChange={e=>change({reason:e.target.value})}/></label></section>
 <div className="preview"><Player initialFrame={24} ref={player} component={Quiz} inputProps={{q:view}} durationInFrames={view.seconds*fps} compositionWidth={1080} compositionHeight={1920} fps={fps} controls style={{width:'100%',maxWidth:320}}/>
 <div className="flex gap-2 mt-4">{[['Start',0],['Timer',timing(view).start],['Reveal',timing(view).reveal]].map(([name,s])=><button key={name} onClick={()=>{player.current.pause();player.current.seekTo(s*fps+9)}}>{name}</button>)}</div></div>
 <section><h2>Narration</h2>{voices?.find(v=>v.name===current)?.engine&&<small>Offline · Kokoro neural voice</small>}
 <label>Offline voice<select value={current} onChange={e=>change({narrator:e.target.value})}>
 {!available&&<option value={current}>{!voices?'Checking voices…':'Select a voice'}</option>}
 {voices?.map(v=><option key={v.name} value={v.name}>{v.name.replace('Microsoft ','').replace(' Desktop - English (United States)',' · US').replace(' Desktop - English (United Kingdom)',' · UK')} · {v.gender}</option>)}
 </select></label>
 {voices&&!available&&<small>Voice unavailable. Check Voice Library or select another voice.</small>}
 {range('Speech rate (0 is normal)','rate',-4,4)}
 {range('Voice volume (%)','volume',5,100,5)}
 {spoken&&<button className="mt-2" onClick={e=>{const p=player.current;p.unmute();p.seekTo(timing(view).reveal*fps);p.play(e)}}><Play/>Hear answer</button>}
 <h2 className="mt-5">Customise</h2>{field('Brand name','brand',16)}
 <label>Scene<select value={q.scene?1:q.teacher?2:0} onChange={e=>change({scene:e.target.value==='1',teacher:e.target.value==='2'})}><option value="1">Kitchen · phone call</option><option value="2">Teacher · classroom</option><option value="0">Text only</option></select></label>
 {['accent','shirt'].map(k=><label key={k} className="capitalize">{k} colour<input type="color" value={q[k]} onChange={e=>change({[k]:e.target.value})}/></label>)}
 {range('Movement speed','speed',.5,2,.25)}
 {range('Minimum duration (seconds)','seconds',12,45)}
 {range('Countdown (seconds)','count',2,6)}
 <label>Resolution<select value={+!!q.hd} onChange={e=>change({hd:!!+e.target.value})}><option value="0">720p</option><option value="1">1080p</option></select></label><small><Clock/> Answer at {timing(view).reveal}s · 30 fps</small>
 </section></div></>}
 {msg&&<output role="status">{msg}</output>}</article></main></div>
}
