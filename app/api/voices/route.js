import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {installed} from '../../../services/neural.mjs'

export async function GET(req){
 if(!/^(127\.0\.0\.1|localhost):\d+$/.test(req.headers.get('host')))return new Response(null,{status:403})
 try{
  const {stdout}=await promisify(execFile)('powershell.exe',['-NoProfile','-NonInteractive','-Command',`
   $ErrorActionPreference='Stop'
   [Console]::OutputEncoding=[Text.Encoding]::UTF8
   $s=New-Object -ComObject SAPI.SpVoice
   $items=@(foreach($v in $s.GetVoices()){
    if($v.GetAttribute('Language') -match '^(409|809)$'){
     @{name=$v.GetDescription();gender=$v.GetAttribute('Gender')}
    }
   })
   ConvertTo-Json -InputObject $items -Compress
  `],{windowsHide:true,timeout:10000})
  return Response.json([...installed(),...JSON.parse(stdout.trim())],{headers:{'Cache-Control':'no-store'}})
 }catch{return Response.json(installed())}
}
