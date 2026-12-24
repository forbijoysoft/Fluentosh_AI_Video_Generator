export const sample={
 narrator:'',rate:0,volume:90,teacher:false,
 title:'Past Simple vs Past Continuous',level:'B1',
 question:'I _____ dinner when he called me.',
 options:['cooked','was cooking','cook','have cooked'],correct:1,
 reason:'Use the past continuous for an action in progress when another event happened.',
 brand:'Fluentosh',accent:'#235bef',shirt:'#ffad37',speed:1,seconds:15,count:5,scene:true
}
export const fps=30
export function withSpeech(q,intro,answer){
 const tail=Math.max(5,Math.ceil(answer.length+1))
 return {...q,intro,answer,tail,seconds:Math.max(q.seconds,Math.ceil(intro.length)+q.count+tail)}
}
export function timing(q){
 const reveal=q.seconds-(q.tail||5)
 return {start:reveal-q.count,reveal,end:q.seconds-2}
}
export function valid(q){
 return q && [q.title,q.question,q.reason,q.brand,...q.options].every(s=>s.trim()) && q.options.length===4 && new Set(q.options.map(s=>s.trim().toLowerCase())).size===4
}
