import {execFileSync} from 'node:child_process'
import {readFileSync,mkdirSync} from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {existsSync,renameSync} from 'node:fs'
import {withSpeech} from '../video/model.mjs'
import {voices} from './neural.mjs'
export async function narrate(q){
 let tts
 const folder=path.resolve('exports','speech')
 mkdirSync(folder,{recursive:true})
 async function clip(text,n,narrator=q.narrator){
 const neural=voices.find(v=>v.name===narrator)
 const key=createHash('sha256').update(JSON.stringify([text,narrator,q.rate])).digest('hex')
 const file=path.join(folder,n+'-'+key+'.wav')
 if(!existsSync(file)||!q.narrator){
 const temp=file+'.'+process.pid+'.wav'
 if(neural){
  if(!tts){
   const {env}=await import('@huggingface/transformers')
   env.allowRemoteModels=false
   env.localModelPath=path.resolve('models')+path.sep
   const {KokoroTTS}=await import('kokoro-js')
   tts=await KokoroTTS.from_pretrained('kokoro',{dtype:'q8',device:'cpu'})
  }
  const audio=await tts.generate(text,{voice:neural.id,speed:0.96+q.rate*0.06})
  await audio.save(temp)
 }else{
 execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',`
 $ErrorActionPreference='Stop'
 $voice=New-Object -ComObject SAPI.SpVoice
 $choices=@($voice.GetVoices() | Where-Object {
  $_.GetAttribute('Language') -match '^(409|809)$' -and (!$env:QUIZ_NAME -or $_.GetDescription() -eq $env:QUIZ_NAME)
 })
 if(!$choices.Count){throw 'Selected desktop voice unavailable'}
 $voice.Voice=$choices[0]
 $voice.Rate=[int]$env:QUIZ_RATE
 $stream=New-Object -ComObject SAPI.SpFileStream
 $stream.Format.Type=22
 $stream.Open($env:QUIZ_FILE,3,$false)
 $voice.AudioOutputStream=$stream
 [void]$voice.Speak($env:QUIZ_TEXT,16)
 $stream.Close()`],{env:{...process.env,QUIZ_NAME:narrator,QUIZ_RATE:String(q.rate),QUIZ_FILE:temp,QUIZ_TEXT:text},windowsHide:true,timeout:30000})
 }
 renameSync(temp,file)
 }
 const data=readFileSync(file)
 const length=Number(execFileSync('node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file],{windowsHide:true}))
 if(!length)throw Error('Empty speech')
 return {src:'data:audio/wav;base64,'+data.toString('base64'),length}
 }
 if(q.lines){
  let frame=9
  for(const [i,line] of q.lines.entries()){
   if(process.argv[3]==='render')console.log('VOICE '+(i+1)+'/'+q.lines.length)
   const audio=await clip(line.text,'line',line.side?q.other:q.narrator)
   line.src=audio.src
   line.from=frame
   line.frames=Math.ceil(audio.length*30)
   frame+=line.frames+10
  }
  q.seconds=Math.max(q.seconds,Math.ceil((frame+38)/30))
  return q
 }
 const gap=voices.some(v=>v.name===q.narrator)&&q.question.includes('_')
 const prompt=gap?'Which answer fits? '+q.question.replace(/_+/g,'…'):q.question.replace(/_+/g,' blank ')
 const intro=await clip(prompt,'question')
 if(q.audition)return {intro}
 const answer=await clip('The answer is '+q.options[q.correct].replace(/[.!?]+$/,'')+'. '+q.reason,'answer')
 return withSpeech(q,intro,answer)
}
