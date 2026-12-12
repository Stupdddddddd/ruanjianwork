const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const url=pathToFileURL(path.resolve(__dirname,'../HarmonyOS/entry/src/main/resources/rawfile/index.html')).href
async function test(b,width,height){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 p.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url())})
 p.setDefaultTimeout(3500)
 const tap=k=>p.locator('button[data-a="'+k+'"]').last().tap()
 const check=async (str,sel='body')=>{
   assert.ok((await p.locator(sel).innerText()).includes(str),str)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.goto(url)
 await check('9 处 · 36 道')
 assert.equal(await p.locator('.point').count(),9)
 const occluded=await p.locator('.point button').evaluateAll(items=>items.filter(el=>{
   const r=el.getBoundingClientRect()
   return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)!==el
 }).map(el=>el.textContent))
 assert.deepEqual(occluded,[])
 await tap('hall:jin');await check('驴打滚')
 await p.locator('.zoom button').last().tap()
 await tap('reset')
 await p.fill('#term','韵酒 甜辣');await check('黑鸭饭')
 await tap('detail:duck');await tap('save:duck');await tap('compare:duck');await tap('edit:duck')
 await tap('submit:duck');await check('请先选','#toast')
 await tap('rate:4')
 await p.fill('textarea','<b>测试 & 保留</b>')
 await tap('submit:duck');await check('我的评价','#layer')
 await p.reload()
 await tap('page:mine');await check('黑鸭饭')
 await tap('shelf:stars');await check('<b>测试 & 保留</b>')
 await tap('detail:duck');await tap('edit:duck');await tap('ask:duck');await tap('delete:duck')
 await check('还没有记录')
 await tap('page:list');await tap('filters')
 await p.selectOption('#type','限时活动');await p.selectOption('#origin','field');await tap('apply')
 await check('2 处 · 7 道')
 await tap('detail:ribs');await check('2026-06-09','#layer')
 await tap('compare:ribs');await tap('showcompare');await check('直线约')
 await p.selectOption('#base','east')
 await tap('remove:duck');await tap('detail:ribs');await tap('locate:dong')
 await check('东一食堂')
 await tap('reset');await p.fill('#term','没有这道菜');await check('没有符合条件')
 await tap('reset');await tap('random');await check('菜品详情','#layer')
 await p.keyboard.press('Escape')
 assert.deepEqual(issues,[])
 await p.close()
 console.log('PASS',width,height)
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{for(const [w,h] of [[320,640],[390,844],[768,1024]])await test(b,w,h)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


