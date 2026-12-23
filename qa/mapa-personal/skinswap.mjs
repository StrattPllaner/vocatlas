import { launch, page, state } from './lib.mjs';
const b=await launch();const out='/private/tmp/claude-501/s/715991289968/scratchpad/';const st=state(['medicina']);st.eggs={clasico:1};
const p=await page(b,'m390',false,st);const err=[];p.on('pageerror',e=>err.push(e.message));p.on('response',r=>{if(r.status()>=400)err.push(r.status()+' '+r.url())});
await p.waitForTimeout(4000);
const chk=async(tag)=>{await p.click('#nav button[data-v=rumbo]');await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{const s=document.querySelector('.rq-rb svg');return {skin:s.getAttribute('data-skin')||(s.classList.contains('rbx-U')?'U':'otro'),puf:!!s.querySelector('.rq-pf'),pies:!!s.querySelector('.rq-pies'),manos:!!s.querySelector('.rq-manos'),n:document.querySelectorAll('.rq-rb svg.rbx').length}});
 await p.screenshot({path:out+'sw-'+tag+'.png',clip:await p.evaluate(()=>{const e=document.querySelector('.rq-rb').getBoundingClientRect();return {x:Math.max(0,e.x),y:e.y-20,width:e.width+20,height:e.height+20}})});console.log(tag,JSON.stringify(r))};
await chk('inicio');
for(const [tag,k] of [['clasico','clasico'],['normal',null],['medicina','medicina'],['normal2',null]]){
 // equipar desde Yo, estando antes en el chat (el chat queda montado)
 await p.click('#nav button[data-v=yo]');await p.waitForTimeout(800);await p.evaluate(k=>__vt(k?'S.skins=S.skins||{};setSkin("'+k+'")':'setSkin(null)'),k);
 if(k==='medicina')await p.evaluate(()=>__vt('S.skin="medicina";RUMBO.skin("medicina");setSkin("medicina")'));
 await p.waitForTimeout(400);await chk(tag)}
// equipar mientras el chat está visible
await p.evaluate(()=>__vt('setSkin("clasico")'));await p.waitForTimeout(800);
console.log('en vivo',await p.evaluate(()=>{const s=document.querySelector('.rq-rb svg');return {puf:!!s.querySelector('.rq-pf'),pies:!!s.querySelector('.rq-pies')}}));
await p.evaluate(()=>__vt('setSkin(null)'));await p.waitForTimeout(800);
console.log('en vivo normal',await p.evaluate(()=>{const s=document.querySelector('.rq-rb svg');return {puf:!!s.querySelector('.rq-pf'),pies:!!s.querySelector('.rq-pies'),manos:!!s.querySelector('.rq-manos')}}));
console.log('errores',err);await b.close();
