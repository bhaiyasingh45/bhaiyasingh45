import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
if (!process.env.TEST_PLAYWRIGHT_MODULE || !process.env.TEST_CHROME_EXECUTABLE) throw new Error('Set TEST_PLAYWRIGHT_MODULE and TEST_CHROME_EXECUTABLE to isolated local test tooling.');
const { chromium } = await import(pathToFileURL(process.env.TEST_PLAYWRIGHT_MODULE).href);
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const probe=net.createServer(); probe.listen(0,'127.0.0.1'); await once(probe,'listening'); const port=probe.address().port; await new Promise(r=>probe.close(r));
const base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,[`${root}/node_modules/next/dist/bin/next`,'start','--hostname','127.0.0.1','--port',String(port)],{cwd:root,stdio:'ignore',env:{...process.env,UPSTASH_REDIS_REST_URL:'',UPSTASH_REDIS_REST_TOKEN:'',KV_REST_API_URL:'',KV_REST_API_TOKEN:'',RESEND_API_KEY:'',CONTACT_TO_EMAIL:'',CONTACT_FROM_EMAIL:''}});
let browser;
// Below 1080px the links sit behind the menu button (ADR 0026); it must close after navigating.
async function go(page,href){
 const toggle=page.locator('.menu-toggle');
 if(await toggle.isVisible()){await toggle.click(); assert.equal(await toggle.getAttribute('aria-expanded'),'true');}
 await page.locator(`.main-nav a[href="${href}"]`).click(); await page.waitForURL(base+href);
 if(await toggle.isVisible()) assert.equal(await toggle.getAttribute('aria-expanded'),'false');
}
try {
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{} await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.TEST_CHROME_EXECUTABLE});
 for(const width of [1365,375]){
  const context=await browser.newContext({viewport:{width,height:900}});
  await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  const page=await context.newPage(); await page.goto(base);
  await go(page,'/projects');
  await go(page,'/');
  const sections=page.locator('main .reveal'); const total=await sections.count(); assert.ok(total>=6,`expected at least 6 home sections, found ${total}`);
  for(let i=0;i<total;i++){
   await sections.nth(i).evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
   try{await page.waitForFunction(i=>getComputedStyle(document.querySelectorAll('main .reveal')[i]).opacity==='1',i,{timeout:2500});}
   catch{console.log('FAIL returning Home:',await sections.nth(i).evaluate(e=>({classes:e.className,opacity:getComputedStyle(e).opacity,top:e.getBoundingClientRect().top})));throw new Error('Home section remains hidden after client navigation');}
  }
  await go(page,'/projects'); await page.goBack(); await page.waitForURL(base+'/');
  await sections.first().evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('main .reveal')).opacity==='1');
  await page.goto(base+'/writing/six-pillars-of-ai-engineering'); await page.evaluate(()=>window.scrollTo({top:220,behavior:'instant'}));
  const header=await page.locator('.header-bar').evaluate(e=>({background:getComputedStyle(e).backgroundColor,blur:getComputedStyle(e).backdropFilter,top:e.getBoundingClientRect().top,height:e.getBoundingClientRect().height}));
  // Opaque in every theme (ADR 0013): an rgb() colour has no alpha channel.
  assert.match(header.background,/^rgb\(\d+, \d+, \d+\)$/); assert.equal(header.blur,'none'); assert.equal(header.top,0);
  // The old wrapping mobile nav measured 181px (ADR 0026).
  if(width<=640) assert.ok(header.height<=80,`mobile header is ${header.height}px tall`);
  await mkdir('/tmp/bhaiya-engagement-qa/screenshots',{recursive:true}); await page.screenshot({path:`/tmp/bhaiya-engagement-qa/screenshots/opaque-header-${width}.png`,animations:'disabled'});
  await context.close(); console.log(`PASS ${width}px: navigation/back visibility, opaque sticky header`);
 }
 const nojs=await browser.newContext({javaScriptEnabled:false}); await nojs.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort()); const page=await nojs.newPage(); await page.goto(base);
 assert.ok(await page.locator('main .reveal').evaluateAll(es=>es.every(e=>getComputedStyle(e).opacity==='1'))); await nojs.close();
 console.log('PASS no JavaScript: all home sections visible');
 for (const mode of ['reduce', 'no-observer']) {
  const context=await browser.newContext({reducedMotion:mode==='reduce'?'reduce':'no-preference'});
  if(mode==='no-observer') await context.addInitScript(()=>{delete window.IntersectionObserver;});
  await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  const page=await context.newPage(); await page.goto(base);
  assert.ok(await page.locator('main .reveal').evaluateAll(es=>es.every(e=>getComputedStyle(e).opacity==='1')));
  await context.close(); console.log('PASS '+mode+': content visible without reveal animations');
 }
}finally{await browser?.close();server.kill('SIGTERM');if(server.exitCode===null)await once(server,'exit');}
