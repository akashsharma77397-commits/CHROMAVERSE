import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
const server = await createServer({root:dirname(dirname(fileURLToPath(import.meta.url))),server:{host:'127.0.0.1',port:5176,strictPort:true}});
await server.listen();
const chrome = spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new',...(process.env.CHROME_NO_SANDBOX==='1'?['--no-sandbox']:[]),'--disable-gpu','--no-first-run','--remote-debugging-port=9225',
    '--user-data-dir='+mkdtempSync(join(tmpdir(),'cv6-')), 'about:blank'], {stdio:'ignore',windowsHide:true});
const sleep = ms => new Promise(r=>setTimeout(r,ms));
let tabs;
for(let i=0;i<80;i++){try{tabs=await(await fetch('http://127.0.0.1:9225/json')).json();break}catch{await sleep(200)}}
if(!tabs){chrome.kill();await server.close();throw Error('Chrome unavailable')}
const ws=new WebSocket(tabs[0].webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let seq=0; const pending=new Map(),errors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result)}
  else if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text);
  else if(m.method==='Runtime.consoleAPICalled' && ['error','warning'].includes(m.params.type)) errors.push(m.params.args.map(x=>x.value??x.description).join(' '));
};
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})}
async function ev(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value}
async function click(sel){return ev(`document.querySelector(${JSON.stringify(sel)}).click()`)}
const keyNames={ArrowRight:'ArrowRight',ArrowLeft:'ArrowLeft',Space:' ',KeyE:'e',KeyF:'f',Escape:'Escape',Enter:'Enter'};
const held=new Set();
async function down(code){if(held.has(code))return;held.add(code);await send('Input.dispatchKeyEvent',{type:'keyDown',code,key:keyNames[code]??code.slice(-1)})}
async function up(code){if(!held.has(code))return;held.delete(code);await send('Input.dispatchKeyEvent',{type:'keyUp',code,key:keyNames[code]??code.slice(-1)})}
async function tap(code){await down(code);await sleep(35);await up(code)}
async function release(){for(const k of [...held])await up(k)}
const game="window.__chromaverse.scene.getScene('GameScene')";
const colours=['red','blue','yellow','purple','green','orange'];
const snapshot=`(()=>{const s=${game};if(!s?.player?.body||!s.sys.isActive())return null;
 const p=s.player,b=p.body;return {x:p.x,y:p.y,feet:b.bottom,left:b.left,right:b.right,ground:b.blocked.down,
  level:s.level.id,finished:s.finished,unlocked:s.colours.getUnlockedColours(),selected:s.colours.getSelected(),
  orbs:s.level.orbs,puzzles:s.level.puzzles.map((p,i)=>({...p,colour:s.views[i].type.colour,solved:s.puzzles.isSolved(p.id)})),
  goal:s.level.goal,blocks:s.views[0].platforms.getChildren().filter(o=>o.body?.enable).map(o=>({x:o.body.x,y:o.body.y,w:o.body.width,h:o.body.height}))};})()`;
async function select(colour,st){
 const slot=colours.indexOf(colour)+1;
 if(st.selected===colour)return;
 if(st.unlocked.includes(colour)){await tap('Digit'+slot);return}
 const recipe={purple:['red','blue'],green:['blue','yellow'],orange:['red','yellow']}[colour];
 if(!recipe || !recipe.every(c=>st.unlocked.includes(c)))throw Error('Missing colour '+colour+' '+st.unlocked);
 await release();await tap('KeyF');await sleep(120);
 for(const [i,c] of recipe.entries()) await ev(`document.querySelector('[data-fusion-slot="fusion${i?'B':'A'}"][data-colour-id="${c}"]').click()`);
 await click('#btn-fuse-confirm');await tap('Escape');await sleep(140);
}
async function screenshot(name){if(!process.env.M6_SCREENSHOTS)return;const r=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(process.env.M6_SCREENSHOTS,name+'.png'),Buffer.from(r.data,'base64'))}
async function traverse(view){
 await click('#btn-chapters');await sleep(350);
 await click('#close-chapters');await sleep(100);
 await click('#screen-menu [data-action=open-settings]');await sleep(350);
 await click('#opt-reduced-motion');await click('#opt-reduced-motion');
 await click('#screen-settings [data-action=close-modal]');await sleep(300);
 await click('[data-action=start-game]');await sleep(450);
 await tap('Escape');await sleep(350);
 await click('#screen-pause [data-action=open-fusion]');await sleep(350);
 await tap('Escape');await sleep(300);
 await click('#screen-pause [data-action=open-settings]');await sleep(350);
 await tap('Escape');await sleep(300);
 await click('#screen-pause [data-action=restart-chapter]');await sleep(500);
 await tap('Escape');await sleep(300);
 await click('#screen-pause [data-action=resume-game]');await sleep(300);
 await click('#btn-hud-mute');await click('#btn-hud-mute');
 let replayed=false;
 let jumpUntil=0,lastJump=0,lastProgress=Date.now(),best=-Infinity,level='',chapter=0,steps=0,recovery=null;
 while(chapter<4){
  const active=await ev("document.querySelector('.cv-screen.is-active')?.id");
  if(active==='screen-chapter-complete'||active==='screen-victory'){
   await release();await sleep(550);await screenshot(view+'-complete-'+(chapter+1));
   const action = await ev(`(()=>{if(!document.querySelector('#screen-chapter-complete.is-active'))return true;const b=document.querySelector('#screen-chapter-complete [data-action=restart-chapter]');const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()`);
   if(!action)throw Error('Completion restart not visible');
   if(chapter===0 && view==='960x540' && !replayed){
     await click('#screen-chapter-complete [data-action=restart-chapter]');await sleep(550);
     if((await ev(snapshot))?.level!==level)throw Error('Completion restart failed');
     replayed=true;best=-Infinity;lastProgress=Date.now();continue;
   }
   if(chapter===0 && replayed && await ev("document.querySelector('#complete-gain-label').textContent.trim()")==='+25% World Harmony restored')throw Error('Replay gain');
   console.log('completed',view,level,'steps',steps);
   chapter++; if(chapter===4)break;
   await click('[data-action=next-chapter]');await sleep(500);
   best=-Infinity;lastProgress=Date.now();continue;
  }
  const st=await ev(snapshot);if(!st){await sleep(80);continue}
  if(st.level!==level){level=st.level;best=-Infinity;lastProgress=Date.now();await sleep(350);await screenshot(view+'-'+level)}
  if(st.finished){await release();await sleep(100);continue}
  const targets=[...st.orbs.filter(o=>!st.unlocked.includes(o.colour)).map(o=>({...o,kind:'orb'})),
   ...st.puzzles.filter(p=>!p.solved).map(p=>({...p,kind:'puzzle'})),{...st.goal,kind:'goal'}].sort((a,b)=>a.x-b.x);
  const target=targets[0];
  if(!target)throw Error('No target');
  if(target.kind==='puzzle' && Math.abs(st.x-target.x)<48 && Math.abs(st.feet-target.y)<55){
    await release();await select(target.colour,st);await tap('KeyE');await sleep(110);
    lastProgress=Date.now();continue;
  }
  if(Date.now()-lastProgress>2500 && !recovery && target.y<st.feet-120){
    const stepsUp=st.blocks.filter(b=>b.x<st.x && b.x>st.x-550 && st.feet-b.y>5 && st.feet-b.y<=112).sort((a,b)=>a.x-b.x);
    if(stepsUp.length){recovery=stepsUp[0].x-55;lastProgress=Date.now();}
  }
  if(recovery!==null && st.x<=recovery+8){recovery=null;best=st.x;lastProgress=Date.now();}
  const dx=(recovery??target.x)-st.x,dir=dx>=0?1:-1;
  const move=dir>0?'ArrowRight':'ArrowLeft',opp=dir>0?'ArrowLeft':'ArrowRight';
  if(Math.abs(dx)<8){await up(move);await up(opp)}else{await up(opp);await down(move)}
  const now=Date.now();
  if(now>jumpUntil)await up('Space');
  const obstacle=st.blocks.some(b=>{
    const distance=dir>0?b.x-st.right:st.left-(b.x+b.w);
    const rise=st.feet-b.y;
    return distance>=-8 && distance<65 && rise>5 && rise<=112;
  });
  if(st.ground && obstacle && now-lastJump>350){await up('Space');await down('Space');jumpUntil=now+420;lastJump=now}
  if(st.x>best+35){best=st.x;lastProgress=now}
  if(now-lastProgress>10000)throw Error('Stuck '+JSON.stringify({view,level,x:st.x,feet:st.feet,target,ground:st.ground,obstacle,errors}));
  if(++steps%500===0)console.log('progress',view,level,Math.round(st.x),target.kind);
  await sleep(55);
 }
}
try{
 await send('Runtime.enable');await send('Page.enable');await send('Log.enable');
 if(process.env.M6_SCREENSHOTS)mkdirSync(process.env.M6_SCREENSHOTS,{recursive:true});
 for(const [w,h] of [[960,540],[1366,768],[1920,1080]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:'http://127.0.0.1:5176/'});await sleep(1800);
  await ev("localStorage.removeItem('chromaverse.save')");
  await send('Page.reload');await sleep(1300);
  await screenshot(w+'-menu');await traverse(w+'x'+h);
  console.log('save',await ev("localStorage.getItem('chromaverse.save')"));
  await click('#screen-victory [data-action=go-menu]');await sleep(350);
  await send('Page.reload');await sleep(1100);
  await click('#screen-menu [data-action=continue-game]');await sleep(350);
  if(await ev("document.querySelector('.cv-screen.is-active')?.id")!=='screen-victory')throw Error('Continue finale');
  await click('#screen-victory [data-action=go-menu]');await sleep(350);
  await click('#screen-menu [data-action=open-settings]');await sleep(350);
  await click('#btn-reset-save');await click('#btn-reset-save');await sleep(350);
  if(await ev("localStorage.getItem('chromaverse.save')")!==null)throw Error('Reset');
 }
 console.log('console',errors);
 if(errors.length)throw Error('Browser console reported errors or warnings');
}finally{await release();ws.close();chrome.kill();await server.close()}
