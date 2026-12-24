import React from 'react'
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Html5Audio,Sequence} from 'remotion'
import Kitchen from './Kitchen'
import Conversation,{Actor} from './Conversation'
import {timing} from './model.mjs'
import '@fontsource/noto-sans-bengali/bengali-700.css'

export default function Quiz({q}){
 if(q.lines)return <Conversation q={q}/>
 return <Grammar q={q}/>
}
function Grammar({q}){
 const frame=useCurrentFrame(), t=frame/useVideoConfig().fps
 const {start,reveal,end}=timing(q)
 const shown=t>=reveal
 const enter=delay=>({transform:'translateY('+Math.max(0,1-(t-delay)*4)*24+'px)',opacity:Math.min(1,Math.max(0,(t-delay)*4))})
 const green='#057854'
 return <AbsoluteFill style={{fontFamily:'Arial, Noto Sans Bengali, sans-serif',color:'#112449',background:'#f1f6ff',fontWeight:700,padding:68,overflowWrap:'anywhere',lineHeight:1.2}}>
 {q.intro&&<><Html5Audio volume={q.volume/100} src={q.intro.src}/><Sequence from={reveal*30}><Html5Audio volume={q.volume/100} src={q.answer.src}/></Sequence></>}
 <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',fontSize:58,color:q.accent}}>
 <span>▶ {q.brand}</span><span style={{background:q.accent,color:'white',padding:'12px 32px',borderRadius:38}}>{q.level}</span></div>
 <div style={{fontSize:36,letterSpacing:6,textAlign:'center',margin:'48px 0 24px',color:q.accent}}>GRAMMAR QUIZ</div>
 <div style={{height:270,display:'grid',placeItems:'center',textAlign:'center',fontSize:q.question.length>48?54:76,lineHeight:1.16}}>{q.question}</div>
 {q.scene?<Kitchen time={t*q.speed} shirt={q.shirt}/>:q.teacher&&<svg viewBox="0 0 960 500" width="100%" height="492">
 <rect width="960" height="500" rx="38" fill="#175657"/>
 <g transform="translate(-60 -126)"><Actor side={0} x={270} frame={frame} active={t<q.intro?.length||shown}/></g>
 <text x="635" y="272" fontSize="105" textAnchor="middle" fill="#fff">{shown?'✓':'A B C D'}</text>
 <path d="M440 305H835" stroke="#ffce6b" strokeWidth="10"/>
 </svg>}
 <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:22,marginTop:40}}>
 {q.options.map((a,i)=>{
 const win=shown&&i===q.correct
 return <div key={i} style={{...enter(.1*i),display:'flex',alignItems:'center',padding:20,height:156,borderRadius:32,background:win?green:'white',color:win?'white':'inherit',fontSize:a.length>13?32:44,gap:16,boxShadow:'0 6px 0 #dce5fa'}}>
 <span style={{background:win?'white':q.accent,color:win?green:'white',borderRadius:'50%',width:66,lineHeight:'66px',textAlign:'center',flexShrink:0}}>{win?'✓':'ABCD'[i]}</span>{a}</div>
 })}
 </div>
 <div style={{textAlign:'center',fontSize:44,marginTop:48,height:235,lineHeight:1.3}} data-stage={shown?'answer':t>=start?'count':'question'}>
 {shown?<div style={{...enter(reveal),color:green}}>{q.reason}</div>:<>
 {t<start?'Choose the correct answer':Math.ceil(reveal-t)}
 <div style={{background:'#d9e3ff',borderRadius:20,marginTop:28}}><div style={{height:18,borderRadius:20,width:Math.min(100,(reveal-t)*100/q.count)+'%',background:q.accent}}/></div></>}
 </div>
 <div style={{marginTop:'auto',textAlign:'center',color:q.accent,fontSize:38}}>{t>=end?'Follow for more English quizzes!':'Learn • Practice • Speak'} · fluentosh.com</div>
 </AbsoluteFill>
}
