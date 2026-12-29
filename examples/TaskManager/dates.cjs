const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const {spawn} = require('node:child_process')
const {once} = require('node:events')
const fs = require('node:fs')
const {resolve} = require('node:path')
const {createHash} = require('node:crypto')

async function dates(browser,width,timezoneId,instant) {
  const page = await browser.newPage({timezoneId,viewport:{width,height:820},isMobile:width<600,hasTouch:width<600})
  page.setDefaultTimeout(4000)
  const midnight = Date.parse(instant)
  await page.clock.install({time:new Date(midnight-120000)})
  await page.clock.pauseAt(new Date(midnight-60000))
  const dir = fs.mkdtempSync('./check-')
  let server,url
  const click = name => page.getByRole('button',{name,exact:true}).click()
  const see = text => page.getByText(text,{exact:true}).waitFor()
  const titles = () => page.locator('article b,article del').allTextContents()
  const read = async () => (await page.request.get(url+'/tasks')).json()
  async function shot(stage) {
    const path = resolve(`evidence/${width}-${stage}.png`)
    const bytes = await page.screenshot({path,fullPage:true})
    console.log(createHash('sha256').update(bytes).digest('hex'),path)
  }
  async function start(app='app.py') {
    server = spawn('python3',[app,'--db',dir+'/db','--port',url ? new URL(url).port : '0'])
    const [chunk] = await Promise.race([once(server.stdout,'data'),once(server,'exit')])
    if (url) assert.equal(chunk.toString().trim(),url)
    url = chunk.toString().trim()
    assert.match(url,/^http:\/\/127\.0\.0\.1:\d+$/)
    await page.goto(url)
    assert.equal(await page.title(),'拾光｜我的任務')
    console.log(width,timezoneId,url,app,dir+'/db')
  }
  async function stop() {
    if (server && server.exitCode === null && !server.signalCode) {
      const exited = once(server,'exit')
      server.kill()
      await exited
    }
  }
  async function check(label,expected) {
    await page.selectOption('#due',{label})
    assert.deepEqual(await titles(),expected)
    console.log(width,label,expected)
  }
  try {
    await start(process.argv[2])
    await see('尚無任務，新增第一件吧！')
    assert.deepEqual(await read(),[])
    if (process.argv[2]) assert.equal(await page.locator('#due').count(),0)
    for (const [title,date] of [['修剪','2028-02-28'],['買香草','2028-02-29'],['澆水','2028-03-01'],['整理','']]) {
      await click('＋ 新增任務')
      await page.fill('[name=title]',title)
      await page.fill('[name=due_date]',date)
      if (title==='買香草') {
        await page.fill('[name=category]','花園')
        await page.fill('[name=tags]','種子，盆栽')
        await page.selectOption('[name=priority]','高')
      }
      await click('儲存')
      await see(title)
    }
    await page.locator('article').filter({hasText:'修剪'}).getByText('完成').click()
    await see('復原')
    const snapshot = await read()
    assert.equal(snapshot.length,4)
    await shot('before')
    await stop()
    await start()
    await see('顯示 4 / 4 件')
    assert.deepEqual(await read(),snapshot)
    console.log('unchanged',snapshot.map(t=>[t.id,t.title,t.done,t.due_date]))
    await check('無日期',['整理'])
    await check('未來',['澆水'])
    await check('逾期',[])
    await page.selectOption('#state','true')
    await check('全部',['修剪'])
    await click('復原')
    await see('沒有符合的任務，試試清除篩選。')
    await page.selectOption('#state','false')
    await check('逾期',['修剪'])
    await check('今天',['買香草'])
    for (const [selector,value] of Object.entries({'#group':'花園','#tag':'種子','#rank':'高'})) await page.selectOption(selector,value)
    await page.fill('#query','買')
    await see('顯示 1 / 4 件')
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await shot('today')
    await check('未來',[])
    await click('清除篩選')
    await page.clock.runFor(50)
    await see('顯示 4 / 4 件')
    await check('今天',['買香草'])
    await page.clock.fastForward(60000)
    assert.deepEqual(await titles(),['澆水'])
    await check('逾期',['買香草','修剪'])
    await check('未來',[])
  } finally {
    await stop()
    await page.close()
    fs.rmSync(dir,{recursive:true})
  }
}
;(async()=>{
  const browser = await chromium.launch()
  try {
    await dates(browser,1280,'Asia/Taipei','2028-03-01T00:00:00+08:00')
    await dates(browser,375,'America/Los_Angeles','2028-03-01T00:00:00-08:00')
  } finally { await browser.close() }
})()
