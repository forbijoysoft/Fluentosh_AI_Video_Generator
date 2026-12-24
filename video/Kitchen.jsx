export default function Kitchen({time=0,shirt='#ffad37'}){
 const wave=Math.sin(time*5)
 return <svg viewBox="0 0 640 340" width="100%" aria-label="Cooking dinner while taking a phone call">
 <rect width="640" height="340" rx="32" fill="#cbeaff"/>
 <path d="M0 220H640V310Q640 340 610 340H30Q0 340 0 310" fill="#8bbaf0"/>
 <rect x="34" y="24" width="158" height="134" rx="9" stroke="white" strokeWidth="12" fill="#84c7ff"/>
 <circle cx="74" cy="65" r="22" fill="#fff49e"/>
 <path d="M40 118Q73 80 114 122Q150 92 186 112V152H40" fill="#6cccae"/>
 <path d="M113 28V154M40 89H188" stroke="white" strokeWidth="9"/>
 <path d="M450 103H640" stroke="#698dd2" strokeWidth="14"/>
 {[470,526,582].map((x,i)=><g key={x}><rect x={x} y={47-i*6} width="38" height={49+i*6} rx="9" fill={['#ff8470','#fff','#ffc053'][i]}/><rect x={x+3} y={40-i*6} width="32" height="12" rx="5" fill="#34416e"/></g>)}
 <g transform={'translate(0 '+wave*2+')'}>
 <path d="M221 303L232 223Q238 176 311 175Q388 175 391 230L401 303" fill={shirt}/>
 <path d="M268 184L264 287H357L350 184L334 180V222H284V181" fill="#fff"/>
 <path d="M296 150V185Q313 210 329 185V150" fill="#ec855a"/>
 <rect x="248" y="33" width="126" height="141" rx="58" fill="#ffb584"/>
 <circle cx="249" cy="112" r="14" fill="#ffa470"/>
 <path d="M244 105Q214 57 253 38Q258 6 308 17Q355 -2 372 30Q408 48 373 101L358 70Q317 93 278 63L258 105" fill="#172749"/>
 {[289,344].map(x=><g key={x}><ellipse cx={x} cy="112" rx="6" ry={time%3>2.87?1:9} fill="#172749"/><path d={'M'+(x-10)+' 94q10 -6 19 0'} stroke="#36243b" strokeWidth="6" fill="none" strokeLinecap="round"/></g>)}
 <path d="M301 137Q318 145 336 135Q320 166 301 137" fill="#a83445"/>
 <path d="M238 220L201 252L155 206M382 220L426 232L392 140" stroke="#ffaf7c" strokeWidth="33" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
 <rect x="364" y="86" width="37" height="81" rx="10" transform="rotate(-12 383 126)" fill="#1e3261"/>
 <circle cx="373" cy="99" r="5" fill="white"/>
 <circle cx="399" cy="145" r="16" fill="#ffb584"/>
 <path d="M410 83l14 -17M417 98l23 -3" stroke="#2862df" strokeWidth={7+wave*3} strokeLinecap="round"/>
 </g>
 <g transform={'rotate('+wave*13+' 155 206)'}><path d="M142 166L180 290" stroke="#a75439" strokeWidth="12" strokeLinecap="round"/></g>
 <circle cx="155" cy="206" r="18" fill="#ffbb89"/>
 <rect x="22" y="284" width="596" height="46" rx="18" fill="#fff4e1"/>
 <path d="M56 263H256" stroke="#162b55" strokeWidth="16" strokeLinecap="round"/>
 <path d="M79 245H232Q232 310 204 310H107Q79 310 79 245" fill="#f35d50"/>
 {[85,112].map(x=><path key={x} d={'M'+x+' 231q-12 -14 0 -29t0 -27'} stroke="white" strokeWidth="8" opacity={0.65+wave*.3} transform={'translate(0 '+wave*6+')'} fill="none"/>)}
 <path d="M480 276q25 -56 57 0" fill="#39b782"/><circle cx="555" cy="266" r="23" fill="#ff6850"/>
 <path d="M455 270H598Q590 314 528 314T455 270" fill="#3873ee"/>
 </svg>
}
