import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await browser.newPage()
 await page.goto(pathToFileURL('exports/sample.mp4').href)
 const result=await page.locator('video').evaluate(async v=>{
  v.muted=true
  await v.play()
  await new Promise(resolve=>setTimeout(resolve,1400))
  return [v.videoWidth,v.videoHeight,v.currentTime,v.error?.message]
 })
 console.log(result)
 assert(result[2]>0&&!result[3])
 await page.goto('http://127.0.0.1:3000')
 await page.getByRole('button',{name:/Animated Grammar Quiz/}).click()
 await page.getByLabel('Question ·').fill('আমি তখন রান্না করছিলাম।')
 await page.evaluate(()=>document.fonts.ready)
 await page.locator('.preview').screenshot({path:'exports/bengali.png'})
}finally{await browser.close()}
