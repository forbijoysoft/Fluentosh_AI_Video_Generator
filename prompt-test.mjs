import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {plan} from './video/prompt.mjs'
const names=['Heart · US','Michael · US']
assert.equal(plan('B1 past simple and past continuous',names).correct,1)
assert.equal(plan('a restaurant conversation',names).lines[1].side,1)
assert.equal(plan('Script:\nSue: Hello!\nJay: Hi!',names).lines[1].text,'Hi!')
assert.throws(()=>plan('unrecognised topic',names))
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await Promise.all([page.waitForResponse(r=>r.url().endsWith('/api/voices')),page.goto('http://127.0.0.1:3000',{waitUntil:'domcontentloaded'})])
 await page.getByLabel('Video prompt').fill(process.argv[2]||'Create a 15-second B1 grammar quiz about Past Simple and Past Continuous.')
 await page.getByRole('button',{name:'Generate Video',exact:true}).click()
 await page.locator('.composer video,.composer [role=alert]').waitFor({timeout:420000})
 if(await page.locator('.composer [role=alert]').count())throw Error(await page.locator('.composer [role=alert]').innerText())
 const video=page.locator('.composer video')
 await video.evaluate(v=>{v.muted=true;return v.play()})
 await page.waitForFunction(()=>document.querySelector('.composer video').currentTime>1)
 console.log(await video.evaluate(v=>[v.src,v.videoWidth,v.videoHeight,v.duration]))
 await page.setViewportSize({width:390,height:844})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=390))
 assert.deepEqual(errors,[])
 console.log('PASS')
}finally{await browser.close()}
