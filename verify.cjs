const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const assert = require('assert');
(async () => {
 const server=http.createServer((req,res)=>{const file=req.url==='/'?'index.html':req.url.slice(1); try{res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));}catch{res.statusCode=404;res.end();}}).listen(8768,'127.0.0.1');
 const browser=await chromium.launch({headless:true});
 try {
  for(const embedded of [false,true]) {
   const context=await browser.newContext({viewport:{width:375,height:812}});
   const page=await context.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://telegram.org/js/telegram-web-app.js',route=>route.fulfill({contentType:'application/javascript',body:embedded?`window.Telegram={WebApp:{initData:'test',colorScheme:'dark',safeAreaInset:{top:10},contentSafeAreaInset:{top:20},isVersionAtLeast:()=>true,setHeaderColor:()=>{},setBackgroundColor:()=>{},ready:()=>{window.didReady=true},expand:()=>{window.didExpand=true},onEvent:()=>{}}}`:''}));
   await page.goto('http://127.0.0.1:8768/');
   await page.waitForFunction(()=>window.hiringResult);
   const original=await page.evaluate(()=>window.hiringResult.values.map(x=>x.total));
   assert.equal(original.length,4); assert(original.every(Number.isFinite));
   await page.locator('#h').fill('6');
   assert.equal((await page.evaluate(()=>window.hiringResult)).months,6);
   assert(await page.locator('#periodTitle').textContent()==='Стоимость за 6 мес.');
   await page.reload();await page.waitForFunction(()=>window.hiringResult?.months===6);
   await page.locator('#resetValues').click();assert.equal((await page.evaluate(()=>window.hiringResult)).months,12);
   await page.locator('#copyResult').click();assert((await page.locator('#copyStatus').textContent()).length>0);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
   if(embedded) {assert(await page.evaluate(()=>window.didReady&&window.didExpand));assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');}
   for(const width of [320,375,768,1280]) {await page.setViewportSize({width,height:900});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`overflow at ${width}`);}
   fs.mkdirSync('artifacts',{recursive:true});await page.setViewportSize({width:375,height:812});await page.screenshot({path:`artifacts/${embedded?'telegram':'browser'}-375.png`,fullPage:true});
   assert.deepEqual(errors,[]); console.log(embedded?'Telegram mock passed':'Browser passed',original);
   await context.close();
  }
 } finally {await browser.close();server.close();}
})();
