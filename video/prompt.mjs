import {sample} from './model.mjs'

const quizzes = [
 [/past continuous|past progressive|was cooking/i, sample.title,sample.question,sample.options,sample.correct,sample.reason],
 [/present perfect/i,'Present perfect','She _____ already finished her homework.',['is','has','did','have'],1,'Use has with she and the past participle to form the present perfect.'],
 [/past perfect/i,'Past perfect','By the time I arrived, the train _____ left.',['has','was','had','is'],2,'Use had and a past participle for the earlier of two past events.'],
 [/present continuous|present progressive/i,'Present continuous','Look! The children _____ outside.',['plays','are playing','is playing','played'],1,'Use are with a plural subject and an -ing verb for an action happening now.'],
 [/past simple|simple past/i,'Past simple','We _____ to the park yesterday.',['go','gone','went','going'],2,'Yesterday signals a finished past action. The past form of go is went.'],
 [/present simple|simple present|subject.verb/i,'Present simple','My sister _____ English every morning.',['study','studies','studying','have studied'],1,'For she, change the y in study to ies.'],
 [/article|a vs an/i,'Articles','I ate _____ apple after lunch.',['a','an','some','many'],1,'Use an before a singular countable noun that starts with a vowel sound.'],
 [/preposition/i,'Prepositions of time','Our lesson starts _____ nine o’clock.',['on','in','at','to'],2,'Use at for a specific time on the clock.'],
 [/first conditional/i,'First conditional','If it rains tomorrow, we _____ home.',['stayed','will stay','staying','would stayed'],1,'For a real future possibility, use if with the present simple, then will.'],
 [/comparative/i,'Comparatives','This bag is _____ than mine.',['heavy','heaviest','heavier','more heavy than'],2,'Change y to i and add er to compare two things with heavy.']
]

const scenes=[
 [/restaurant|waiter|ordering food|order food/i,'At the restaurant','Waiter','Customer','Are you ready to order?','Yes, could I have the grilled chicken, please?','Of course. Would you like anything to drink?','Just water, please. Thank you!'],
 [/coffee|café|cafe/i,'At the café','Barista','Customer','What can I get you?','Could I have a small latte, please?','For here or to go?','To go, please.'],
 [/airport|flight|boarding pass/i,'At the airport','Agent','Traveller','May I see your passport, please?','Here you are. Can I have a window seat?','Of course. Your flight leaves from gate six.','Thanks! Where is gate six?','Straight ahead, on your left.'],
 [/supermarket|grocery|shopping/i,'At the supermarket','Shopper','Assistant','Excuse me, where can I find the rice?','It’s in aisle four, next to the pasta.','Is that near the checkout?','Yes, just over there.'],
 [/job interview/i,'A job interview','Interviewer','Candidate','Why do you want this job?','I enjoy helping people solve problems.','Can you give me an example?','I helped a customer replace a lost order yesterday.'],
 [/classroom|at school/i,'In the classroom','Teacher','Student','Does anyone have a question?','Could you explain that last word again?','Of course. Which word do you mean?','The word “patient”, please.'],
 [/doctor|hospital/i,'At the clinic','Doctor','Patient','How are you feeling today?','I have a sore throat.','When did it start?','About two days ago.'],
 [/office|workplace/i,'At work','Maya','Leo','Are you free this afternoon?','I have a meeting at two.','How about three thirty?','That works for me.'],
 [/greeting|introduc|daily conversation/i,'Meeting someone','Maya','Leo','Hi, I’m Maya. What’s your name?','I’m Leo. Nice to meet you!','Where are you from?','I’m from London. How about you?']
]

export function cleanScript(text,dialogue){
 const raw=text.replace(/\*+/g,'').trim()
 const lines=raw.split(/\n+/).map(s=>s.trim()).filter(Boolean)
 const turns=lines.filter(s=>/^[^:]{1,24}:\s*\S/.test(s))
 const source=dialogue&&turns.length>=2?turns:lines
 const result=[]
 for(const line of source){
  const plain=line.replace(/^(?:[-•#]+|\d+[.)])\s*/,'').replace(/^(?:[AB]|Teacher|Narrator|Speaker \d|Line \d|Example \d):\s*/i,'').trim()
  const body=(dialogue?plain.replace(/^[^:]{1,24}:\s*/,''):plain).replace(/^["“](.+)["”]$/,'$1')
  if(!body||/^\[.*\]$|:$|^teach the phrase$/i.test(body))continue
  if(!dialogue&&result.some(l=>l==='Teacher: '+body))break
  const chunks=body.length>130?body.split(/(?<=[.!?])\s+/):[body]
  for(const sentence of chunks){
   if(!sentence||sentence.length>130)continue
   if(result.length>=6)break
   const label=dialogue?(result.length%2?'Leo':'Maya'):'Teacher'
   result.push(label+': '+sentence)
  }
 }
 if(result.length<(dialogue?2:1))throw Error('Empty lesson')
 return 'Script:\n'+result.join('\n')
}

export function plan(prompt,names,allowWriting=false,settings=''){
 const text=prompt.trim()
 if(!text||text.length>900)throw Error('Describe a lesson in up to 900 characters.')
 const style=/^script\s*:/i.test(text)?settings:text
 const seconds=Number(style.match(/\b(\d+)[ -]*(?:seconds?|secs?|s)\b/i)?.[1]||15)
 if(seconds<12||seconds>45)throw Error('Choose a target between 12 and 45 seconds.')
 const british=/british|\buk\b/i.test(style), male=/\bmale\b/i.test(style)
 const pair=british?['Emma · UK','George · UK']:['Heart · US','Michael · US']
 if(male)pair.reverse()
 const base={...sample,seconds,level:style.match(/\b[abc][12]\b/i)?.[0].toUpperCase()||'B1',
  hd:/1080p/i.test(style),rate:/slow/i.test(style)?-1:0,narrator:names.includes(pair[0])?pair[0]:names[0]}
 if(!base.narrator)throw Error('No local speech voice available.')
 const other=names.includes(pair[1])?pair[1]:names.find(n=>n!==base.narrator)
 const scene=scenes.find(([match])=>match.test(style))||scenes.find(([match])=>match.test(text))
 function lesson(title,lines){
  if(lines.length>8||!lines.length||lines.some(l=>!l.text||l.text.length>130))throw Error('Use 1–8 short lines of up to 130 characters each.')
  if(!other&&lines.some(l=>l.side))throw Error('A conversation needs two installed voices.')
  return {...base,title,setting:scene?.[1]||'English practice',other,lines}
 }
 if(/^script\s*:/i.test(text)){
  const speakers=[]
  const lines=text.replace(/^script\s*:/i,'').trim().split(/\n+/).map(line=>{
   const m=line.trim().match(/^([^:]{1,20}):\s*(.+)$/)
   const label=m?.[1]||'Teacher'
   if(!speakers.includes(label))speakers.push(label)
   if(speakers.length>2)throw Error('Use one or two speaker names.')
   return {label,side:speakers.indexOf(label),text:m?.[2]||line.trim()}
  })
  return lesson(scene?.[1]||'English practice',lines)
 }
 if(/ask(?:ing)? (?:someone )?for help/i.test(text)&&!/dialogue|conversation|quiz/i.test(text)){
  return lesson('Asking for help',[
   'Need a hand? Here’s a polite way to ask.',
   'Could you help me with this, please?',
   'Using “could you” makes the request sound polite.',
   'Now try asking for help with your homework.'
  ].map(text=>({text,side:0,label:'Teacher'})))
 }
 const quiz=quizzes.find(([match])=>match.test(text))
 if(quiz&&!/conversation|dialogue|story|explain|teach me/i.test(text)){
  const [,title,question,options,correct,reason]=quiz
  return {...base,title,question,options,correct,reason,scene:title===sample.title,teacher:title!==sample.title}
 }
 if(scene&&!/quiz|vocabulary|story|explain/i.test(text)){
  const [,title,a,b,...lines]=scene
  return lesson(title,lines.map((text,i)=>({text,label:i%2?b:a,side:i%2})))
 }
 if(allowWriting&&!/\bquiz\b/i.test(text)){
  const dialogue=/conversation|dialogue|dialog|between|role.play|talking/i.test(text)
  return {...base,instruction:text,dialogue,title:dialogue?'English conversation':'English practice'}
 }
 throw Error('For a quiz, try simple, continuous or perfect tenses, articles, prepositions or comparatives. You can also ask for a short lesson instead.')
}
