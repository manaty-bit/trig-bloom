import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const browser=await chromium.launch();
try{
 for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
  const p=await browser.newPage({viewport:{width,height}}),errors=[],external=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
  await p.goto(pathToFileURL(resolve('index.html')).href);
  const count=await p.evaluate(()=>{
   const val=s=>{
    const [a,b='1']=s.split('/');
    const part=v=>v.includes('√')?(v.startsWith('-')?-1:1)*Math.sqrt(Number(v.split('√')[1])):Number(v);
    return part(a)/part(b);
   };
   for(const a of ANGLES){
    const match=a.rad.match(/^(\d*)π(?:\/(\d+))?$/);
    const rad=match?(Number(match[1]||1)*Math.PI/Number(match[2]||1)):Number(a.rad);
    if(Math.abs(rad-a.deg*Math.PI/180)>1e-10)throw Error('angle conversion');
    for(const fn of FUNCS){
     if(fn==='tan'&&Math.abs(Math.cos(rad))<1e-10){if(a[fn]!=='undef')throw Error('undefined tangent');}
     else if(Math.abs(val(a[fn])-Math[fn](rad))>1e-10)throw Error(fn+' '+a.deg);
    }
    const wrap=document.createElement('div');wrap.innerHTML=unitCircleSvg(a);
    const dot=wrap.querySelector('svg > circle[r="7.5"]');
    const x=(Number(dot?.getAttribute('cx'))-180)/122;
    const y=(180-Number(dot?.getAttribute('cy')))/122;
    if(Math.abs(x-val(a.cos))>1e-4||Math.abs(y-val(a.sin))>1e-4)throw Error('unit circle / exact coordinate mismatch');
   }
   return ANGLES.length*FUNCS.length;
  });
  await p.locator('[data-start=practice]').click();
  const answer=correct=>p.evaluate(ok=>{
   const target=current.angle[current.fn],v=ok?target:target==='0'?'1':'0';
   pickValue(v.replace(/^-/,''));
   if(v[0]==='-')setSign(-1);
   submit();
  },correct);
  await p.evaluate(()=>submit());
  assert.equal(await p.evaluate(()=>practice.snapshot().problems),0);
  await answer(true);await answer(true);
  assert.equal(await p.evaluate(()=>practice.snapshot().combo),1);
  await p.locator('#nextButton').click();
  await p.locator('#practiceHint').click();await answer(true);
  assert.equal(await p.evaluate(()=>practice.snapshot().combo),1);
  await p.locator('#nextButton').click();
  await answer(false);await answer(true);
  await p.locator('#nextButton').click();
  await p.locator('#practiceReveal').click();
  await p.locator('#nextButton').click();
  await p.locator('#skipButton').click();
  await p.locator('#practiceFinish').click();
  assert.deepEqual(await p.evaluate(()=>{const s=resultData.practice;return [s.problems,s.selfCorrect,s.hintCorrect,s.retryCorrect,s.answersViewed,s.skipped,s.unfinished,s.rate,s.selfRate,s.bestCombo]}),[5,1,1,1,1,1,1,.6,.2,1]);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await p.locator('[data-lang=en]').click();
  assert.match(await p.locator('#practiceRates').innerText(),/Independent accuracy 20%/);
  await p.locator('#retryButton').click();
  assert.equal(await p.evaluate(()=>practice.snapshot().problems),0);
  await p.locator('#backButton').click();
  await p.evaluate(()=>{localStorage.setItem('trig-bloom-record-basic','12');chooseLevel('basic')});
  await p.clock.install();
  await p.locator('[data-start=timed]').click();
  const deadline0=await p.evaluate(()=>deadline);
  assert.ok(await p.evaluate(()=>deadline-performance.now())>59500);
  for(let i=0;i<10;i++){await answer(true);await p.clock.fastForward(700);}
  assert.equal(await p.evaluate(()=>deadline),deadline0+5000);
  await answer(false);await p.clock.fastForward(700);
  assert.equal(await p.evaluate(()=>deadline),deadline0);
  await p.clock.fastForward(60000);
  assert.equal(await p.evaluate(()=>localStorage.getItem('trig-bloom-record-basic')),'12');
  assert.ok(await p.locator('#resultRecord').isVisible());
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  console.log('TRIG',width,height,count,'exact values, ordinary practice and timed rules passed');
  await p.close();
 }
}finally{await browser.close();}
