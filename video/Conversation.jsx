import React from 'react'
import {AbsoluteFill,Sequence,Html5Audio,useCurrentFrame} from 'remotion'

export function Actor({x,side,frame,active,waiter}){
 const skin=side?'#ad603e':'#f6b483'
 const shirt=waiter?'#fff':side?'#1755b8':'#008679'
 const bob=Math.sin(frame/10)*(active?5:2)
 const mouth=active?4+Math.abs(Math.sin(frame*.51))*13:0
 return <g transform={`translate(${x} ${425+bob}) scale(${side?-1:1} 1)`}>
 <path d="M-112 200Q-110 48 0 48T112 200" fill={shirt}/>
 <path d="M-24 34V70Q0 100 24 70V34" fill={skin}/>
 <g transform={`rotate(${bob})`}>
 <ellipse cy="-43" rx="100" ry="115" fill="#192b4d"/>
 <rect x="-78" y="-122" width="172" height="186" rx="78" fill={skin}/>
 <path d="M-88 -10Q-150 -171 10 -173Q115 -171 103 -77Q52 -68 6 -106Q-20 -36 -88 -10" fill="#192b4d"/>
 <circle cx="-72" cy="-4" r="20" fill={skin}/>
 {[-5,62].map(cx=><g key={cx}><ellipse cx={cx} cy="-25" rx="7" ry={(frame+side*25)%104<4?1:11} fill="#122342"/><path d={`M${cx-13} -49q13 -8 26 0`} stroke="#192b4d" strokeWidth="7" strokeLinecap="round" fill="none"/></g>)}
 <path d={`M7 12Q30 24 55 12Q30 ${28+mouth*2} 7 12`} fill="#732e37"/>
 </g>
 {waiter&&<path d="M-32 75L30 101V75L-32 101Z" fill="#182747"/>}
 <g transform={`translate(80 127) rotate(${active?-24+bob*3:18})`}>
 <path d="M0 0L45 44L108 8" stroke={shirt} strokeWidth="47" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
 <circle cx="111" cy="5" r="23" fill={skin}/></g>
 </g>
}

export default function Conversation({q}){
 const f=useCurrentFrame()
 const line=q.lines.filter(l=>l.from<=f).at(-1)||q.lines[0]
 const elapsed=f-line.from
 const talking=elapsed>=0&&elapsed<line.frames
 const pair=q.lines.some(l=>l.side)
 const food=/restaurant|café/.test(q.setting)
 const done=f>=q.lines.at(-1).from+q.lines.at(-1).frames+6
 return <AbsoluteFill style={{background:'#f4f8ff',color:'#112449',fontFamily:'Arial, sans-serif',padding:'85px 60px',fontWeight:700}}>
 {q.lines.map(l=><Sequence key={l.from} from={l.from} durationInFrames={l.frames}><Html5Audio volume={.9} src={l.src}/></Sequence>)}
 <div style={{display:'flex',justifyContent:'space-between',fontSize:52,color:'#245be0'}}><span>▶ Fluentosh</span>{q.level}</div>
 <div style={{fontSize:q.title.length>20?59:76,textAlign:'center',margin:'82px 0 58px'}}>{q.title}</div>
 <svg viewBox="0 0 960 720" style={{width:960,height:720,borderRadius:55}}>
 <rect width="960" height="720" fill={food?'#ffdfae':'#b9e3ff'}/>
 <rect x="310" y="52" width="340" height="287" rx="21" fill="#87cafa" stroke="#fff" strokeWidth="18"/>
 <circle cx="399" cy="132" r="47" fill="#fff1a1"/>
 <path d="M320 260Q385 159 480 260Q580 149 640 224V330H320" fill="#59b6a4"/>
 <path d="M480 55V330M310 193H650" stroke="white" strokeWidth="13"/>
 <Props setting={q.setting} f={f}/>
 {food&&[150,810].map(x=><g key={x} transform={`translate(${x} 0)`}><path d="M0 0V104" stroke="#374969" strokeWidth="9"/><circle cy="125" r="38" fill="#fff9ca"/><path d="M-80 124Q0 -12 80 124Z" fill="#b84934"/></g>)}
 {(pair?[0,1]:[0]).map(side=><Actor key={side} side={side} frame={f} active={talking&&line.side===side} x={pair?(side?731:229):480} waiter={food&&!side}/>)}
 <rect y="590" width="960" height="130" fill={food?'#aa5c39':'#467fbd'}/>
 {food&&<g><ellipse cx="510" cy="643" rx="126" ry="28" fill="#fff"/>
 {q.setting.includes('café')?<g><path d="M549 565Q641 600 541 620" fill="none" stroke="#fff" strokeWidth="20"/><path d="M451 550H566Q562 650 512 641T451 550" fill="#faf6ee"/><ellipse cx="508" cy="552" rx="54" ry="10" fill="#663921"/>
 {[490,520].map(x=><path key={x} d={`M${x} 517q-18 -16 0 -36t0 -32`} opacity={.55+.35*Math.sin(f/12)} stroke="#fff" fill="none" strokeWidth="9"/>)}</g>
 :<><path d="M458 629Q458 563 510 563T562 629" fill="#feb231"/><path d="M455 612H565" stroke="#459142" strokeWidth="13"/><path d="M339 560H399L390 647H348Z" fill="#e1faff"/></>}</g>}
 </svg>
 <div style={{marginTop:52,color:'#245be0',textAlign:line.side?'right':'left',fontSize:43}}>{done?'Fluentosh':line.label}</div>
 <div style={{marginTop:20,padding:48,borderRadius:45,background:line.side?'#163977':'#245be0',color:'white',fontSize:line.text.length>75?46:62,lineHeight:1.22,overflowWrap:'anywhere',transform:'translateY('+Math.max(0,8-elapsed)*2+'px)'}}>
 {done?'Your turn! Say it out loud.':line.text}</div>
 <div style={{marginTop:'auto',textAlign:'center',fontSize:39,color:'#245be0'}}>Learn • Practice • Speak　|　fluentosh.com</div>
 </AbsoluteFill>
}

function Props({setting,f}){
 if(setting.includes('airport'))return <g>
 <rect x="34" y="58" width="234" height="90" rx="9" fill="#10254c"/>
 <text x="64" y="118" fontSize="45" fill="#ffe584">Gate 6 →</text>
 <path transform={`translate(${330+(f%170)*1.3} ${170-(f%170)*.55}) scale(.7)`} d="M0 0L42 6L10 -50H36L94 5Q169 3 165 17L92 22L41 58H20L44 22L-7 18L-21 -12H-5Z" fill="#fff"/>
 </g>
 if(setting.includes('clinic'))return <g><rect x="395" y="82" width="170" height="180" rx="30" fill="#fff"/><path d="M480 115V229M424 172H536" stroke="#dc4f55" strokeWidth="37"/></g>
 if(setting.includes('supermarket'))return <g>
 {[75,190].map(y=><g key={y}>{Array.from({length:11},(_,i)=><rect key={i} x={48+i*80} y={y} width="58" height="86" rx="11" fill={['#feac47','#49ac87','#f46553','#fff'][i%4]}/>)}
 <rect x="20" y={y+85} width="920" height="21" fill="#254587"/></g>)}
 </g>
 if(setting.includes('classroom')||setting==='English practice')return <g>
 <rect x="109" y="34" width="742" height="285" rx="24" fill="#145458" stroke="#e6af6b" strokeWidth="15"/>
 <text x="480" y="150" fontSize="66" textAnchor="middle" fill="#fff">English</text>
 <path d={`M335 183h${Math.min(290,f*7)}`} stroke="#ffda71" strokeWidth="9" strokeLinecap="round"/>
 <text x="180" y="227" fontSize="42" fill="#9cdbbc">Aa</text>
 </g>
 if(/work|interview/.test(setting))return <g>
 <rect x="55" y="52" width="175" height="145" rx="11" fill="#fff"/>
 {[63,112,161].map((h,i)=><rect key={h} x={85+i*46} y={184-h*.7} width="30" height={h*.7} fill="#2161d5"/>)}
 <circle cx="820" cy="140" r="80" fill="#fff"/><path d="M820 87V140L862 158" stroke="#123468" strokeWidth="9" fill="none"/></g>
 return null
}
