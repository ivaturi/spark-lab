// Spark lab sketchbook kit, shared by every step.
// Load after the page markup. A step then adds its own ICONs, scene and story.
// Gives: $, el, txt, inkTxt, say, later, ask, think, note, sheet, addAside, queueAside,
// clearLog, confirmReset, ring, svgPt, nudge, tween (12 fps, stepped), sfx, burst, speed,
// emanata, squash, sketchDefs, ease. Globals a step may set: busy, fxG.
const sv=document.getElementById('sv');
let fxG;
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
function el(n,a,p){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);(p||sv).appendChild(e);return e}
function txt(x,y,t,a,p){const e=el('text',Object.assign({x,y,'font-family':'Inter','font-size':14,fill:'var(--soft)','text-anchor':'middle'},a||{}),p);e.textContent=t;return e}
let busy=false,nlog=0,T0;
let sayTok=0,sayTO;function say(t,btns){clearTimeout(T0);const P=$('sayt'),B=$('say');if(P.textContent!==t){P.textContent=t;const k=++sayTok;clearTimeout(sayTO);B.classList.add('typing');B.classList.remove('in');sayTO=setTimeout(()=>{if(k!==sayTok)return;B.classList.remove('typing');void B.offsetWidth;B.classList.add('in')},420)}const b=$('sayb');b.innerHTML='';for(const[l,f,go] of (btns||[])){const e=document.createElement('button');e.textContent=l;if(go)e.className='go';e.onclick=f;b.appendChild(e)}
 // one obvious next step: a line with no buttons points at the tool it names, or the step's own pick
 if(!busy&&!(btns&&btns.length)){const nx=window.nextTool&&window.nextTool(),nb=toolFor(t)||toolById(nx);suggest(nb);if(!nb&&nx&&nx[0]==='@'){NEXTID=nx;hintTaps()}
  if(nb){const e=document.createElement('button');e.className='go';e.textContent='Next: '+nb.textContent.trim();e.onclick=()=>nb.click();b.appendChild(e)}}
 else suggest(null)}
function later(ms,f){clearTimeout(T0);T0=setTimeout(f,ms)}
// ask: Volt asks, and the picture cards sit right under the question, in the same bubble.
// The stage stays fully visible, because that's what he looks at to answer. Only the toolbar steps aside.
function ask(q,opts,action,then,hint){busy=true;document.body.classList.add('asking');say(q);$('askq').textContent=hint||"Make a guess first. Any guess is fine.";
 const c=$('askc');c.innerHTML='';for(const[ic,l] of opts){const e=document.createElement('button');e.innerHTML=`<svg viewBox="0 0 64 44" aria-hidden="true">${ICON[ic]||ICON.unsure}</svg><span></span>`;e.querySelector('span').textContent=l;
  e.onclick=()=>{if(e.dataset.p)return;e.dataset.p=1;e.classList.add('picked');if(action)note(action,l);setTimeout(()=>{$('ask').hidden=true;document.body.classList.remove('asking');busy=false;then(l)},260)};c.appendChild(e)}
 clearTimeout(askT);askT=setTimeout(()=>{if(document.body.classList.contains('asking'))$('ask').hidden=false},440)}
let askT;$('say').appendChild($('ask'));
const guesses=[];function note(a,g){guesses.unshift([a,g]);showCount();labSave()}
function showCount(){const c=$('gchip');c.hidden=!guesses.length;c.querySelector('span').textContent=`My guesses · ${guesses.length}`}
function sheet(build,btns){close_();const s=document.createElement('div');s.id='sheet';s.innerHTML='<div class="card" role="dialog" aria-modal="true"></div>';const card=s.firstChild;build(card);const row=document.createElement('div');row.className='btns';card.appendChild(row);let b;for(const[l,f,go] of (btns||[['Got it',null,1]])){const e=document.createElement('button');e.textContent=l;if(go)e.className='go';e.onclick=()=>{close_();if(f)f()};row.appendChild(e);if(!b)b=e}s.onclick=e=>{if(e.target===s)close_()};document.body.appendChild(s);b.focus()}
function close_(){const s=$('sheet');if(s)s.remove()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')close_()});
function showGuesses(){sheet(card=>{card.innerHTML='<small>My guesses</small><ul></ul>';const ul=card.querySelector('ul');for(const[a,g] of guesses){const li=document.createElement('li');li.innerHTML='<b></b> · I guessed: <span></span>';li.querySelector('b').textContent=a;li.querySelector('span').textContent=g;ul.appendChild(li)}})}
const shown={},ASD=[];const AIC={past:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',now:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 12h17M12 3.5c3 3.2 3 13.8 0 17M12 3.5c-3 3.2-3 13.8 0 17" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'};
const ASREC=[];let restoring=false;
function addAside(id,label,t,open){if(shown[id])return;shown[id]=1;const rec={id,label,t,read:false};ASREC.push(rec);const kind=/^Back/.test(label)?'past':'now';const c=document.createElement('button');c.className='disc new';
 c.innerHTML=`<span class="ic ${kind}">${AIC[kind]}</span><span class="tx"><b></b><span></span></span><span class="badge">New</span><span class="chev" aria-hidden="true">›</span>`;
 c.querySelector('b').textContent=label;c.querySelector('.tx span').textContent=t.split(' ').slice(0,6).join(' ')+'…';c.setAttribute('aria-label',label+'. Tap to read.');
 const show=()=>{c.classList.remove('new');rec.read=true;labSave();sheet(card=>{card.innerHTML='<small></small><p></p>';card.querySelector('small').textContent=label;card.querySelector('p').textContent=t})};c.onclick=show;$('disc').hidden=false;$('discl').prepend(c);ASD.unshift([label,t]);const n=ASD.length,m=$('discall');m.hidden=n<3;m.textContent=`See all ${n} ›`;
 if(restoring)return c;labSave();
 const v=$('volt').querySelector('svg');v.classList.remove('ping');void v.offsetWidth;v.classList.add('ping');if(open)show();return c}
function clearLog(){guesses.length=0;ASREC.length=0;labForget();$('gchip').hidden=true;$('discl').innerHTML='';$('disc').hidden=true;ASD.length=0;$('discall').hidden=true;for(const k in shown)delete shown[k];close_()}
const ICON={unsure:'<text x="32" y="32" text-anchor="middle" font-size="28" font-family="Inter" fill="currentColor">?</text>'};

function nudge(){const a=$('ask');a.classList.remove('nudge');void a.offsetWidth;a.classList.add('nudge')}
function ring(x,y){const c=el('circle',{cx:x,cy:y,r:6,fill:'none',stroke:'var(--acc)','stroke-width':2,class:'tap-ring'});const t0=performance.now();(function k(n){const t=Math.min(1,(n-t0)/420);c.setAttribute('r',6+t*26);c.setAttribute('opacity',1-t);if(t<1)requestAnimationFrame(k);else c.remove()})(t0)}

$('gchip').onclick=showGuesses;
function svgPt(e){const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(sv.getScreenCTM().inverse())}

function confirmReset(f){sheet(card=>{card.innerHTML='<small>Start over?</small><p>This clears your guesses and starts the lab fresh.</p>'},[['Keep going',null,1],['Start over',f]])}

$('discall').onclick=()=>{$('discl').querySelectorAll('.disc').forEach(d=>d.classList.remove('new'));ASREC.forEach(r=>r.read=true);labSave();sheet(card=>{card.innerHTML='<small>More to discover</small>';for(const[l,t] of ASD){const h=document.createElement('p');h.innerHTML='<b style="display:block;font-size:13px;font-weight:600;color:var(--acc)"></b><span></span>';h.querySelector('b').textContent=l;h.querySelector('span').textContent=t;card.appendChild(h)}})};

function tween(ms,f,done){const t0=performance.now();busy=true;document.body.classList.add('acting');(function k(now){const t=Math.min(1,Math.floor((now-t0)/FPS2)*FPS2/ms);f(t);if(t<1)requestAnimationFrame(k);else{busy=false;document.body.classList.remove('acting');done&&done()}})(t0)}
// ---- sketchbook layer ----
const INK='var(--inkline)';
const FPS2=1000/12;
function sketchDefs(){sv.insertAdjacentHTML('beforeend',`<defs>
<filter id="wob" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence id="wobT" type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="1"/><feDisplacementMap in="SourceGraphic" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>
<pattern id="tone" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.5" cy="2.5" r="1.05" fill="var(--inkline)"/></pattern>
<pattern id="tone2" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2" cy="2" r=".7" fill="var(--inkline)"/></pattern>
<pattern id="ruled" width="640" height="28" patternUnits="userSpaceOnUse"><line x1="0" y1="27.5" x2="640" y2="27.5" stroke="var(--rule)" stroke-width="1"/></pattern>
<clipPath id="balClip"><ellipse cx="0" cy="0" rx="48" ry="60"/></clipPath>
</defs>`)}
let wobSeed=1;setInterval(()=>{const t=document.getElementById('wobT');if(t&&document.body.classList.contains('acting')){wobSeed=wobSeed%3+1;t.setAttribute('seed',wobSeed)}},140);
function inkTxt(x,y,t,a,p){return txt(x,y,t,Object.assign({'font-family':'Patrick Hand, Gochi Hand, cursive','font-size':19,fill:INK},a||{}),p)}
function sfx(x,y,t,rot,size){const g=el('g',{transform:`translate(${x} ${y}) rotate(${rot||0})`},fxG);
 const s=el('text',{x:0,y:0,'text-anchor':'middle','font-family':'Bangers, Impact, sans-serif','font-size':size||30,fill:'#fff',stroke:INK,'stroke-width':5,'paint-order':'stroke','letter-spacing':'1'},g);s.textContent=t;
 const t0=performance.now();(function k(n){const q=Math.floor((n-t0)/FPS2)*FPS2,u=Math.min(1,q/700);const sc=u<.15?.6+u/.15*.55:u<.3?1.15-(u-.15)/.15*.15:1;g.setAttribute('transform',`translate(${x} ${y-u*10}) rotate(${rot||0}) scale(${sc})`);g.setAttribute('opacity',u>.75?1-(u-.75)/.25:1);if(u<1)requestAnimationFrame(k);else g.remove()})(t0)}
function burst(x,y,r0,r1,n,dur){const g=el('g',{},fxG);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.2;el('line',{x1:x+Math.cos(a)*r0,y1:y+Math.sin(a)*r0,x2:x+Math.cos(a)*r1,y2:y+Math.sin(a)*r1,stroke:INK,'stroke-width':2,'stroke-linecap':'round'},g)}
 const t0=performance.now();(function k(n){const u=Math.min(1,Math.floor((n-t0)/FPS2)*FPS2/(dur||400));g.setAttribute('opacity',1-u);if(u<1)requestAnimationFrame(k);else g.remove()})(t0)}
function speed(x,y,dir,len){const g=el('g',{},fxG);for(let i=0;i<6;i++){const yy=y-45+i*18+Math.random()*6,l=len*(.5+Math.random()*.5);el('line',{x1:x-dir*20,y1:yy,x2:x-dir*(20+l),y2:yy,stroke:INK,'stroke-width':1.6,'stroke-linecap':'round'},g)}
 const t0=performance.now();(function k(n){const u=Math.min(1,(n-t0)/350);g.setAttribute('opacity',1-u);if(u<1)requestAnimationFrame(k);else g.remove()})(t0)}
function emanata(x,y){const g=el('g',{},fxG);for(const[a,b,c,d] of [[-14,-8,-24,-20],[0,-12,0,-26],[14,-8,24,-20]])el('line',{x1:x+a,y1:y+b,x2:x+c,y2:y+d,stroke:INK,'stroke-width':2.4,'stroke-linecap':'round'},g);
 const t0=performance.now();(function k(n){const u=Math.min(1,(n-t0)/1200);g.setAttribute('opacity',u<.7?1:1-(u-.7)/.3);if(u<1)requestAnimationFrame(k);else g.remove()})(t0)}
function squash(g,k){const b=g._body;if(b)b.setAttribute('transform',`scale(${1+k} ${1-k})`)}

const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
// an "explain" moment: his idea goes in his notebook, never marked right or wrong
let asideQ=[],asideT;function queueAside(...a){asideQ.push(a);clearTimeout(asideT);const go=()=>{if(busy||thinkT&&!$('ask').hidden||document.body.classList.contains('acting')){asideT=setTimeout(go,400);return}const x=asideQ.shift();if(x)addAside(...x);if(asideQ.length)asideT=setTimeout(go,1500)};asideT=setTimeout(go,1800)}
// think(lead, question, [[icon,label,reply,buttons]], notebookLabel, after?)
// His pick goes in My guesses, never marked right or wrong. Volt replies by pointing to a test.
// after(label) runs a few seconds later, once he has had time to read the reply.
let thinkT;function think(lead,q,opts,action,after){clearTimeout(thinkT);const go=()=>{if(busy){thinkT=setTimeout(go,300);return}ask((lead?lead+' ':'')+q,opts.map(o=>[o[0],o[1]]),action,l=>{const o=opts.find(o=>o[1]===l);say(o[2],o[3]||[]);if(after)setTimeout(()=>after(l),3200)},"Tap the idea closest to yours. Any idea is a good start.");};thinkT=setTimeout(go,900)}

// ---- remembering, on this device only ----
// His guesses, what he has discovered, and which questions he has already met are kept in
// this browser's storage, per step. Nothing is sent anywhere. The preview copy keeps its own.
// A step calls keep(()=>S, [keys]) once, and restore(S) whenever it builds a fresh S.
const LAB_KEY=/\/preview\//.test(location.pathname)?'sparklab.preview.v1':'sparklab.v1';
const STEP=location.pathname.split('/').filter(p=>p&&!/\.html?$/.test(p)).pop()||'step';
function labLoad(){try{return JSON.parse(localStorage.getItem(LAB_KEY))||{}}catch(e){return{}}}
let labSaved=(labLoad().steps||{})[STEP]||{},keepGet=null,keepKeys=[];
function keep(get,keys){keepGet=get;keepKeys=keys}
function restore(S){const f=labSaved.flags||{};for(const k of keepKeys)if(k in f)S[k]=JSON.parse(JSON.stringify(f[k]))}
function labSave(){if(restoring)return;try{const d=labLoad();d.steps=d.steps||{};const st={saved:Date.now(),guesses:guesses.slice(),asides:ASREC.map(r=>({...r})),flags:{}};
 const S=keepGet&&keepGet();if(S)for(const k of keepKeys)if(S[k]!==undefined)st.flags[k]=S[k];d.steps[STEP]=labSaved=st;localStorage.setItem(LAB_KEY,JSON.stringify(d))}catch(e){}}
function labForget(){labSaved={};try{const d=labLoad();if(d.steps)delete d.steps[STEP];localStorage.setItem(LAB_KEY,JSON.stringify(d))}catch(e){}}
addEventListener('pagehide',labSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)labSave()});
(function labRestore(){restoring=true;try{
 for(const g of labSaved.guesses||[])guesses.push(g);showCount();
 for(const r of labSaved.asides||[]){const c=addAside(r.id,r.label,r.t);if(c&&r.read){c.classList.remove('new');ASREC[ASREC.length-1].read=true}}
}catch(e){}restoring=false})();

// ---- the suggested next tool ----
// A step can set window.toolHints = [[/words/i,'toolId'], ...] and window.nextTool = () => 'toolId' or null.
function toolById(id){const b=id&&$(id);return b&&!b.hidden&&!b.disabled&&!b.classList.contains('on')?b:null}
function toolFor(t){let best=null,at=1e9;
 for(const[re,id] of (window.toolHints||[])){const m=t.search(re),b=toolById(id);if(m>=0&&m<at&&b){best=b;at=m}}
 if(best)return best;const lt=t.toLowerCase();
 for(const b of document.querySelectorAll('#tools button')){const l=b.textContent.trim().toLowerCase();if(l&&lt.includes(l)&&toolById(b.id))return b}return null}
function suggest(b){document.querySelectorAll('#tools button.next').forEach(x=>x.classList.remove('next'));if(b)b.classList.add('next');NEXTID=b?b.id:null;hintTaps()}
document.addEventListener('click',e=>{if(e.target.closest('#tools button'))suggest(null)},true);

// ---- the scene is the controls ----
// tapTo('toolId',x,y,w,h) makes that patch of the drawing work like the tool's button.
// The patch of the suggested next tool gets a quiet dashed outline.
const TAPS=[];let tapL=null,NEXTID=null;
function tapTo(id,x,y,w,h,when){TAPS.push({id,x,y,w,h,when});drawTaps()}
function drawTaps(){if(!TAPS.length)return;if(!tapL){tapL=document.createElementNS('http://www.w3.org/2000/svg','g');tapL.setAttribute('class','taps')}
  for(const t of TAPS){if(t.hint)continue;t.hint=el('rect',{x:t.x,y:t.y,width:t.w,height:t.h,rx:16,fill:'none',stroke:'var(--acc)','stroke-width':2.5,'stroke-dasharray':'8 6',opacity:0,'pointer-events':'none'},tapL);
   if(t.id[0]==='@')continue;
   t.hit=el('rect',{x:t.x,y:t.y,width:t.w,height:t.h,fill:'transparent',style:'cursor:pointer'},tapL);
   t.hit.addEventListener('click',e=>{e.stopPropagation();const b=$(t.id);if(b&&!b.hidden&&!b.disabled)b.click()})}
 if(sv.lastElementChild!==tapL)sv.appendChild(tapL);hintTaps()}
function hintTaps(){for(const t of TAPS){if(t.id[0]==='@'){if(t.hint)t.hint.setAttribute('opacity',NEXTID===t.id?.85:0);continue}if(!t.hit)continue;const b=$(t.id),ok=b&&!b.hidden&&!b.disabled&&(!t.when||(()=>{try{return t.when()}catch(e){return false}})());
 t.hit.setAttribute('pointer-events',ok?'all':'none');t.hint.setAttribute('opacity',ok&&NEXTID===t.id?.85:0)}}
new MutationObserver(()=>{if(tapL&&sv.lastElementChild!==tapL)drawTaps()}).observe(sv,{childList:true});
