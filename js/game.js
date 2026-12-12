import {GOODS,GOOD,RAR,RARC,BIOMES,TAGS,SETS,CARDS,UPS,DAILY,LV_UNLOCK,SKINS,NPCS} from './data.js';
// ===== 基础 =====
const W=720; let H=1280, SC=1, DPR=1;
const cv=document.getElementById('cv'), cx=cv.getContext('2d'), ui=document.getElementById('ui'), stage=document.getElementById('stage');
const R=(a,b)=>a+Math.random()*(b-a), RI=(a,b)=>Math.floor(R(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, now=()=>performance.now()/1000;
const wpick=(arr,wf)=>{let t=0;for(const x of arr)t+=wf(x);let r=Math.random()*t;for(const x of arr){r-=wf(x);if(r<=0)return x}return arr[arr.length-1]};
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const A='assets/';
function fit(){const w=innerWidth,h=innerHeight;const st=getComputedStyle(document.documentElement);
 SC=w/W;H=clamp(Math.round(h/SC),1100,1700);if(H*SC>h){SC=h/H}
 DPR=Math.min(2,devicePixelRatio||1);
 stage.style.height=H+'px';stage.style.transform='scale('+SC+')';stage.style.left=Math.max(0,(w-W*SC)/2)+'px';
 cv.width=Math.round(W*SC*DPR);cv.height=Math.round(H*SC*DPR);cv.style.height=H+'px';}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,200));
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());
fit();
// 安全区：读 env() 存为逻辑像素
const sa=el('<div style="position:fixed;top:env(safe-area-inset-top);bottom:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none"></div>');document.body.appendChild(sa);
const safeT=()=>Math.max(0,sa.getBoundingClientRect().top/SC), safeB=()=>Math.max(0,(innerHeight-sa.getBoundingClientRect().bottom)/SC);

// ===== 资源 =====
const IMGS='bg_home bg_sunset bg_night bg_mushroom bg_ruins bg_crystal'.split(' ').map(n=>[n,'jpg']).concat(('cat_idle cat_walk cat_attack cat_happy cat_think cat_greet boss slime_green slime_pink slime_blue boat_small boat_medium boat_luxury npc_rabbit npc_fox npc_bear npc_rich_pig npc_haggler_raccoon npc_collector_owl ui_14 n_fight n_elite n_event n_shop n_rest n_boss s_nova s_shield c_poison c_frost c_chain c_pierce c_crit c_leech c_orbit c_bomb up_attack up_speed up_health up_defense up_magnet up_multi').split(' ').concat(GOODS.map(g=>'g_'+g.id)).map(n=>[n,'png']));
const IMG={};
function loadAll(){let done=0;const tot=IMGS.length;return Promise.all(IMGS.map(([n,e])=>new Promise(res=>{const i=new Image();i.onload=i.onerror=()=>{done++;document.getElementById('lprog').style.width=(done/tot*100)+'%';res()};i.src=A+n+'.'+e;IMG[n]=i})))}
const ic=n=>A+n+'.png';

// ===== 存档（版本化）=====
const KEY='bcs_save_v', VER=1;
function defState(){return {v:VER,coins:30,xp:0,lvl:1,inv:{},shelves:[],up:{shelf:0,sign:0,ad:0,boat:0,train:0},codex:{},ads:0,adDay:{d:'',n:0},skin:'day',tut:0,daily:{d:'',k:0},seedDay:'',set:{snd:1,mus:1,vib:1},stats:{runs:0,wins:0,kills:0,sold:0,earned:0,best:0},last:Date.now(),firstRunDone:0}}
const MIGRATE={/* 1:s=>{...;s.v=2;return s} */};
function load(){try{let s=JSON.parse(localStorage.getItem(KEY));if(!s||typeof s.v!=='number')return defState();while(s.v<VER&&MIGRATE[s.v])s=MIGRATE[s.v](s);const d=defState();for(const k in d)if(s[k]===undefined)s[k]=d[k];for(const k in d.up)if(s.up[k]===undefined)s.up[k]=0;return s}catch(e){return defState()}}
let S=load();
function save(){S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
setInterval(save,10000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(mode==='battle'&&B&&!B.paused)pauseBattle()}else{checkOffline()}});
addEventListener('pagehide',save);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};

// ===== 埋点（接入真实 SDK 时替换这里）=====
const TRACK=[];function track(ev,p){TRACK.push([Date.now(),ev,p||{}]);if(TRACK.length>200)TRACK.shift()}

// ===== 声音（WebAudio 合成，首次触摸解锁）=====
let AC=null, musT=0, musI=0;
function unlockAudio(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state!=='running')AC.resume();}
addEventListener('pointerdown',unlockAudio,{passive:true});addEventListener('touchend',unlockAudio,{passive:true});
function tone(f,d,type,vol,slide,delay){if(!AC||!S.set.snd||AC.state!=='running')return;const t=AC.currentTime+(delay||0);const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.15,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+0.02)}
const SFX={
 click:()=>tone(660,.06,'triangle',.12),coin:()=>{tone(1320,.08,'square',.06);tone(1760,.12,'square',.05,0,.06)},
 shoot:()=>tone(900,.05,'triangle',.035,1400),hit:()=>tone(220,.06,'square',.05,120),kill:()=>{tone(520,.08,'triangle',.1,900)},
 hurt:()=>tone(180,.2,'sawtooth',.12,90),pick:()=>tone(1046,.06,'sine',.1,1568),buy:()=>{[784,988,1175,1568].forEach((f,i)=>tone(f,.12,'triangle',.1,0,i*.07))},
 lvl:()=>{[523,659,784,1046,1318].forEach((f,i)=>tone(f,.18,'triangle',.13,0,i*.09))},boss:()=>{tone(110,.6,'sawtooth',.12,70);tone(165,.6,'sawtooth',.08,90)},
 nova:()=>{tone(300,.4,'sine',.18,1200)},card:()=>{tone(700,.1,'triangle',.1,1100)},bad:()=>tone(240,.15,'triangle',.1,160),
};
const sfx=n=>{try{SFX[n]()}catch(e){}};
const vib=ms=>{if(S.set.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
const MEL=[[523,659,784,659],[587,698,880,698],[523,659,784,1046],[494,587,784,587]];
function music(dt){if(!AC||!S.set.mus||!S.set.snd||AC.state!=='running')return;musT-=dt;if(musT>0)return;const bar=MEL[Math.floor(musI/4)%4];const f=bar[musI%4]*(mode==='battle'?1:0.5);tone(f,.35,'triangle',.022);if(musI%4===0)tone(f/2,.7,'sine',.03);musI++;musT=mode==='battle'?0.22:0.42}

// ===== 广告（占位，接入抖音/微信激励视频时替换 Ads.show）=====
const sessionStart=now();
const Ads={
 cap:30,
 ok(){if(!S.firstRunDone||S.tut<99)return false;if((S.play||0)<30)return false;if(S.adDay.d!==today()){S.adDay={d:today(),n:0}}return S.adDay.n<this.cap},
 show(place){track('ad_click',{place});return new Promise(res=>{
  // 真实 SDK：tt.createRewardedVideoAd / wx.createRewardedVideoAd → onClose(res.isEnded)
  const ov=el('<div class="adov"><div class="ph">广告占位 · 测试用</div><div>激励视频播放中…</div><div class="big">3</div><button class="x">关闭（无奖励）</button></div>');ui.appendChild(ov);
  let t=3;const big=ov.querySelector('.big');const iv=setInterval(()=>{t--;big.textContent=t>0?t:'✓';if(t<=0){clearInterval(iv);const x=ov.querySelector('.x');x.textContent='领取奖励';x.style.color='#fff';x.style.borderColor='#ffb85c';x.onclick=()=>{ov.remove();S.ads++;S.adDay.n++;track('ad_complete',{place});save();checkSkins();res(true)}}},1000);
  ov.querySelector('.x').onclick=()=>{clearInterval(iv);ov.remove();track('ad_cancel',{place});res(false)};
 })}
};
function adBtn(label,place,cb,cls){const b=el('<button class="btn ad '+(cls||'')+'">'+label+'</button>');b.onclick=async()=>{sfx('click');const ok=await Ads.show(place);if(ok)cb()};if(!Ads.ok())b.style.display='none';return b}

// ===== UI 工具 =====
function toast(t){const d=el('<div class="toast">'+t+'</div>');ui.appendChild(d);setTimeout(()=>d.remove(),2300)}
function modal(title,body,opts){opts=opts||{};const m=el('<div class="mask"><div class="panel awn"><div class="ptitle">'+title+'</div></div></div>');const p=m.firstChild;if(typeof body==='string')p.insertAdjacentHTML('beforeend',body);else p.appendChild(body);if(opts.close!==false){const x=el('<button class="ib" style="position:absolute;top:-2px;right:6px;width:60px;height:60px;font-size:30px;z-index:3">✕</button>');x.onclick=()=>{sfx('click');m.remove();opts.onClose&&opts.onClose()};p.appendChild(x)}ui.appendChild(m);return m}
function banner(t,s){const b=el('<div class="banner">'+t+(s?'<small>'+s+'</small>':'')+'</div>');ui.appendChild(b);setTimeout(()=>b.remove(),1900)}
const fmt=n=>n>=10000?(n/1000).toFixed(1)+'k':Math.floor(n)+'';

// ===== 经营数值 =====
const slotsN=()=>3+Math.ceil(S.up.shelf/2), capN=()=>5+S.up.shelf*2;
const priceMul=()=>1+0.12*S.up.sign;
const interval=()=>R(10,20)*Math.pow(0.92,S.up.ad)*(1-0.08*S.up.boat);
const upCost=k=>{const u=UPS[k],l=S.up[k];return u.cost?u.cost[l]:Math.round(u.base*Math.pow(u.g,l))};
const xpNeed=l=>Math.round(20*Math.pow(l,1.45));
function addXP(n){S.xp+=n;while(S.xp>=xpNeed(S.lvl)){S.xp-=xpNeed(S.lvl);S.lvl++;const c=40*S.lvl;S.coins+=c;sfx('lvl');lvlQ.push([S.lvl,c]);}}
const lvlQ=[];
function addGood(id,n){S.inv[id]=(S.inv[id]||0)+n;if(!S.codex[id]){S.codex[id]=1;newCodex++}}
let newCodex=0;
function normShelves(){while(S.shelves.length<slotsN())S.shelves.push(null)}
function stockAll(){normShelves();let moved=0;const ids=Object.keys(S.inv).filter(k=>S.inv[k]>0).sort((a,b)=>GOOD[b].p-GOOD[a].p);
 for(let i=0;i<S.shelves.length;i++){const s=S.shelves[i];if(s&&S.inv[s.g]){const k=Math.min(capN()-s.n,S.inv[s.g]);s.n+=k;S.inv[s.g]-=k;moved+=k}}
 for(let i=0;i<S.shelves.length;i++){if(!S.shelves[i]||S.shelves[i].n<=0){const id=ids.find(k=>S.inv[k]>0&&!S.shelves.some(s=>s&&s.g===k&&s.n>0));if(!id)break;const k=Math.min(capN(),S.inv[id]);S.shelves[i]={g:id,n:k};S.inv[id]-=k;moved+=k}}
 for(const k in S.inv)if(S.inv[k]<=0)delete S.inv[k];return moved}
const stocked=()=>S.shelves.filter(s=>s&&s.n>0);
const invCount=()=>Object.values(S.inv).reduce((a,b)=>a+b,0);
function salePrice(g,type){return Math.max(1,Math.round(GOOD[g].p*priceMul()*({rich:2,haggler:0.8,collector:3}[type]||1)*R(0.92,1.12)))}
function sellOne(type,want){const st=S.shelves.filter(s=>s&&s.n>0);if(!st.length)return null;let s=want?st.find(x=>x.g===want):pick(st);if(!s){if(type==='collector')return null;s=pick(st)}s.n--;const g=s.g;if(s.n<=0){const i=S.shelves.indexOf(s);S.shelves[i]=null}return g}

// ===== 场景状态 =====
let mode='home', B=null, lastT=now(), shake=0, hitstop=0;
const parts=[], floats=[];
function skin(){return SKINS.find(s=>s.id===S.skin)||SKINS[0]}
function drawBg(img,fill,oy){if(!img||!img.width){cx.fillStyle=fill[0];cx.fillRect(0,0,W,H);return}const k=img.height/1280;if(oy>0)cx.drawImage(img,0,0,img.width,2*k,0,0,720,oy+1);cx.drawImage(img,0,oy,720,1280);if(oy+1280<H)cx.drawImage(img,0,img.height-2*k,img.width,2*k,0,oy+1279,720,H-oy-1279)}
function spr(img,x,y,h,flip,alpha,sx,sy){if(!img||!img.width)return;const s=h/img.height;const w=img.width*s;cx.save();cx.translate(x,y);if(flip)cx.scale(-1,1);cx.scale(sx||1,sy||1);if(alpha!=null)cx.globalAlpha=alpha;cx.drawImage(img,-w/2,-h,w,h);cx.restore()}
function shadow(x,y,rx){cx.fillStyle='rgba(79,64,34,.18)';cx.beginPath();cx.ellipse(x,y,rx,rx*0.35,0,0,7);cx.fill()}
function floatText(x,y,t,c,sz){floats.push({x,y,t,c:c||'#fff',sz:sz||34,life:0.9,vy:-90})}
function burst(x,y,c,n,sp){for(let i=0;i<(n||8);i++){const a=R(0,6.28),v=R(80,sp||260);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:R(.3,.6),c,r:R(4,9)})}}
function drawFx(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;cx.globalAlpha=Math.min(1,p.life*3);cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill()}cx.globalAlpha=1;
 cx.textAlign='center';cx.lineJoin='round';for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.life-=dt;if(f.life<=0){floats.splice(i,1);continue}f.y+=f.vy*dt;f.vy*=0.95;cx.globalAlpha=Math.min(1,f.life*2.5);const sc=f.life>0.75?1+(f.life-0.75)*3:1;cx.font='900 '+Math.round(f.sz*sc)+'px -apple-system,PingFang SC,sans-serif';cx.lineWidth=7;cx.strokeStyle='#4f4022';cx.strokeText(f.t,f.x,f.y);cx.fillStyle=f.c;cx.fillText(f.t,f.x,f.y)}cx.globalAlpha=1}

// ===== 主循环 =====
function frame(){const t=now();let dt=Math.min(0.05,t-lastT);lastT=t;if(!document.hidden)S.play=(S.play||0)+dt;
 cx.setTransform(SC*DPR,0,0,SC*DPR,0,0);
 music(dt);
 if(hitstop>0){hitstop-=dt;dt=0}
 cx.save();if(shake>0){shake=Math.max(0,shake-dt*30);cx.translate(R(-shake,shake),R(-shake,shake))}
 try{if(mode==='battle'&&B)battleFrame(dt);else if(mode==='map'&&RUN)drawBg(IMG[RUN.bm.bg],RUN.bm.fill,(H-1280)/2);else homeFrame(dt);
 drawFx(dt);}catch(err){console.error(err)}cx.restore();
 requestAnimationFrame(frame)}

// ================= 家园 / 商店 =================
const HOMEP={dock:[470,1000],pier:[350,905],counter:[392,712],cat:[300,690]};
let cust=[], spawnT=6, rushT=0, catMood={s:'idle',t:0}, homeUI=null;
const homeY=()=>Math.round(((safeT()+120)+(H-safeB()-480))/2-716);
function newCustomer(forceType){const b=S.up.boat;const type=forceType||wpick(['normal','rich','haggler','collector'],k=>({normal:70,rich:8+b*5,haggler:12,collector:6+b*4})[k]);
 const kind=type==='normal'?pick(['rabbit','fox','bear']):type;let want=null;
 if(type==='collector'){const pool=GOODS.filter(g=>g.r>=1&&(S.codex[g.id]||g.b===0));want=pick(pool).id;const st=stocked();if(st.length&&Math.random()<0.5){const rs=st.filter(s=>GOOD[s.g].r>=1);if(rs.length)want=pick(rs).g}}
 const oy=homeY();cust.push({type,kind,want,st:'fly',t:0,x:820,y:oy+760,bx:820,by:oy+760,ph:R(0,6),bubble:null,mul:1,boat:['boat_small','boat_medium','boat_luxury'][S.up.boat]});track('customer',{type})}
function homeFrame(dt){const sk=skin();const oy=homeY();drawBg(IMG[sk.bg],sk.fill,oy);
 // 刷顾客
 if(mode==='home'&&S.tut>=4){spawnT-=dt;const lim=rushT>0?4:3;if(rushT>0)rushT-=dt;if(spawnT<=0&&cust.length<lim){newCustomer();spawnT=rushT>0?R(2.5,4):interval()}}
 const ents=[];
 for(let i=cust.length-1;i>=0;i--){const c=cust[i];c.t+=dt;const D=[HOMEP.dock[0],HOMEP.dock[1]+oy],P=[HOMEP.pier[0],HOMEP.pier[1]+oy],C=[HOMEP.counter[0]+(cust.indexOf(c)%2)*50,HOMEP.counter[1]+oy];
  if(c.st==='fly'){const k=Math.min(1,c.t/2.4),e=1-Math.pow(1-k,3);c.bx=820+(D[0]-820)*e;c.by=oy+640+(D[1]-oy-640)*e;c.x=c.bx;c.y=c.by-40;if(k>=1){c.st='walk';c.t=0}}
  else if(c.st==='walk'){const k=Math.min(1,c.t/2.2);c.x=P[0]+(C[0]-P[0])*k;c.y=P[1]+(C[1]-P[1])*k;if(k>=1){c.st='arrive';c.t=0;arrive(c)}}
  else if(c.st==='arrive'){if(c.wait)c.t=0;if(c.t>1.4&&!c.wait){c.st='back';c.t=0}}
  else if(c.st==='back'){const k=Math.min(1,c.t/2);c.x=C[0]+(P[0]-C[0])*k;c.y=C[1]+(P[1]-C[1])*k;if(k>=1){c.st='leave';c.t=0}}
  else if(c.st==='leave'){const k=Math.min(1,c.t/2.4),e=k*k;c.bx=D[0]-(D[0]+260)*e;c.by=D[1]-300*e;if(k>=1){cust.splice(i,1);continue}}
  const bob=Math.sin(now()*2+c.ph)*6;ents.push({y:c.by+1,d:()=>{shadow(c.bx,c.by+70,60);spr(IMG[c.boat],c.bx,c.by+bob+50,c.boat==='boat_luxury'?250:c.boat==='boat_medium'?210:170)}});
  if(c.st!=='fly'&&c.st!=='leave'){const step=(c.st==='walk'||c.st==='back')?Math.abs(Math.sin(c.t*9))*6:0;ents.push({y:c.y,d:()=>{shadow(c.x,c.y,26);spr(IMG[NPCS[c.kind].img],c.x,c.y-step,110,c.st==='back')}})}
  else if(c.st==='fly'){ents.push({y:c.by+2,d:()=>spr(IMG[NPCS[c.kind].img],c.bx-6,c.by+bob+8,84)})}
  if(c.bubble&&c.st==='arrive'){ents.push({y:9999,d:()=>drawBubble(c)})}
 }
 // 黑猫
 catMood.t-=dt;if(catMood.t<=0)catMood.s='idle';const ci=IMG[catMood.s==='happy'?'cat_happy':catMood.s==='greet'?'cat_greet':'cat_idle'];
 const br=1+Math.sin(now()*3)*0.015;ents.push({y:HOMEP.cat[1]+oy,d:()=>{shadow(HOMEP.cat[0],HOMEP.cat[1]+oy,30);spr(ci,HOMEP.cat[0],HOMEP.cat[1]+oy,100,false,null,1/br,br)}});
 ents.sort((a,b)=>a.y-b.y).forEach(e=>e.d());
 if(mode==='home'&&homeUI)homeTick(dt)}
function drawBubble(c){const x=c.x+70,y=c.y-150;const b=c.bubble;cx.save();cx.fillStyle='#fffaf0';cx.strokeStyle='#4f4022';cx.lineWidth=3;cx.beginPath();cx.ellipse(x,y,62,48,0,0,7);cx.fill();cx.stroke();cx.beginPath();cx.moveTo(x-30,y+36);cx.lineTo(x-50,y+64);cx.lineTo(x-12,y+44);cx.fill();
 if(b.g){const im=gimg(b.g);if(im.width){const s=62/im.height;cx.drawImage(im,x-im.width*s/2,y-38,im.width*s,62)}}
 if(b.t){cx.font='900 22px -apple-system,PingFang SC,sans-serif';cx.textAlign='center';cx.fillStyle=b.c||'#c07a10';cx.fillText(b.t,x,y+(b.g?42:8))}
 cx.restore()}
const GIMG={};function gimg(id){if(!GIMG[id]){GIMG[id]=new Image();GIMG[id].src=ic('g_'+id)}return GIMG[id]}
function arrive(c){const sp=NPCS[c.kind];
 if(c.type==='collector'&&!stocked().some(s=>s.g===c.want)){c.bubble={g:c.want,t:'想要这个!',c:'#8f5ce0'};toast('收藏家想要「'+GOOD[c.want].n+'」，下次记得上架');return}
 if(!stocked().length){c.bubble={t:'货架空了…',c:'#ef5b6c'};if(!c.hinted){c.hinted=1;toast('货架空了！去冒险带回战利品吧')}return}
 if((c.type==='rich'||c.type==='collector')&&Ads.ok()&&Math.random()<0.7){c.wait=1;c.bubble={t:sp.tag+'!',c:'#8f5ce0'};showBump(c);return}
 buy(c)}
function showBump(c){const box=el('<div class="row" style="position:absolute;left:0;right:0;top:'+(c.y-330)+'px;gap:12px"></div>');
 const ad=adBtn('看广告 加价','price_bump',()=>{c.mul=R(2,3);finish()},'sm');const no=el('<button class="btn cream sm">直接卖</button>');no.onclick=()=>{sfx('click');finish()};box.append(ad,no);ui.appendChild(box);
 let tm=setTimeout(finish,7000),done=0;function finish(){if(done)return;done=1;clearTimeout(tm);box.remove();c.wait=0;c.t=0;buy(c)}}
function buy(c){const n=c.type==='haggler'?2:1;let total=0,last=null;for(let i=0;i<n;i++){const g=sellOne(c.type,c.want);if(!g)break;last=g;total+=Math.round(salePrice(g,c.type)*c.mul);S.stats.sold++}
 if(!last){c.bubble={t:'货架空了…',c:'#ef5b6c'};return}
 S.coins+=total;S.stats.earned+=total;addXP(n);c.bubble={g:last,t:'+'+total+(c.mul>1?' x'+c.mul.toFixed(1):''),c:c.mul>1?'#e8774f':'#c07a10'};catMood={s:'happy',t:1.2};
 sfx('buy');vib(15);coinFly(c.x,c.y-80,Math.min(8,3+Math.floor(total/30)));floatText(c.x,c.y-200,'+'+total,'#ffd34d',40);
 if(c.type==='haggler')floatText(c.x,c.y-240,'砍价成交 x2','#fff',26);if(c.type==='rich')floatText(c.x,c.y-240,'大客户!','#fff',26);
 if(S.tut===5){S.tut=6;tutStep()}save();refreshHome()}
function coinFly(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+R(-30,30),y:y+R(-20,20),vx:R(-160,160),vy:R(-420,-220),life:R(.5,.8),c:'#f4c542',r:R(7,11)});setTimeout(()=>sfx('coin'),150)}

// ---- 家园 UI ----
function buildHome(){ui.innerHTML='';mode='home';const t=safeT(),b=safeB();
 homeUI=el('<div class="pass" style="position:absolute;inset:0"></div>');ui.appendChild(homeUI);
 const hud=el('<div class="hud" style="top:'+(t+14)+'px"><div class="lv" id="hlv"></div><div><div style="font-size:20px;font-weight:900;color:#fff;text-shadow:0 2px 0 #4f4022">等级</div><div class="xpbar"><b id="hxp"></b></div></div><div class="pill" id="hcoin"><img src="'+ic('g_coin_pouch')+'"><span></span></div><div style="flex:1"></div><button class="ib" id="hset" style="font-size:40px">⚙</button></div>');homeUI.appendChild(hud);
 hud.querySelector('#hset').onclick=()=>{sfx('click');openSettings()};
 const side=el('<div class="side" style="top:'+(t+130)+'px"></div>');
 const mk=(icn,lbl,fn,id)=>{const x=el('<button class="ib" '+(id?'id="'+id+'"':'')+'><img src="'+ic(icn)+'"><span class="lbl">'+lbl+'</span></button>');x.onclick=()=>{sfx('click');fn()};return x};
 side.append(mk('ui_14','店铺升级',openUpgrades,'bup'),mk('g_scroll','图鉴',openCodex,'bcodex'),mk('n_shop','场景皮肤',openSkins,'bskin'),mk('n_event','每日礼包',openDaily,'bdaily'));homeUI.appendChild(side);
 const sidel=el('<div class="sidel" style="top:'+(t+130)+'px"></div>');sidel.append(mk('g_star_wand','神秘种子',openSeed,'bseed'),mk('boat_small','顾客高峰',openRush,'brush'));homeUI.appendChild(sidel);
 const shop=el('<div class="panel awn shop" style="bottom:'+(b+150)+'px"><div class="ptitle">黑猫的货架</div><div class="slots" id="slots"></div><div class="bar"><span class="note" id="inv"></span><button class="btn sm" id="stock">一键上架</button></div></div>');homeUI.appendChild(shop);
 shop.querySelector('#stock').onclick=()=>{const m=stockAll();if(m){sfx('pick');toast('上架了 '+m+' 件商品');if(S.tut===4){S.tut=5;spawnT=1.5;tutStep()}save()}else{sfx('bad');toast(invCount()?'货架满了，升级货架可以放更多':'仓库空了，去冒险带回战利品')}refreshHome()};
 const go=el('<div class="row" style="position:absolute;left:0;right:0;bottom:'+(b+30)+'px"><button class="btn go" id="go">出发冒险</button></div>');homeUI.appendChild(go);
 go.querySelector('#go').onclick=()=>{sfx('click');openBiome()};
 refreshHome();tutStep()}
function refreshHome(){if(mode!=='home'||!homeUI)return;normShelves();const q=s=>homeUI.querySelector(s);
 q('#hlv').textContent=S.lvl;q('#hxp').style.width=(S.xp/xpNeed(S.lvl)*100)+'%';q('#hcoin span').textContent=fmt(S.coins);
 const sl=q('#slots');sl.innerHTML='';S.shelves.forEach((s,i)=>{const d=el(s&&s.n>0?'<button class="slot"><span class="pr">'+salePrice(s.g)+'</span><img src="'+ic('g_'+s.g)+'"><span class="c">x'+s.n+'</span></button>':'<button class="slot empty"><span class="note">空</span></button>');
  d.onclick=()=>{if(s&&s.n>0){S.inv[s.g]=(S.inv[s.g]||0)+s.n;S.shelves[i]=null;sfx('click');toast('已收回仓库');save();refreshHome()}else{q('#stock').click()}};sl.appendChild(d)});
 for(let i=S.shelves.length;i<6;i++)sl.appendChild(el('<div class="slot lock"><span class="note">🔒</span></div>'));
 q('#inv').textContent='仓库 '+invCount()+' 件';
 const canUp=Object.keys(UPS).some(k=>S.up[k]<UPS[k].max&&S.coins>=upCost(k));setDot(q('#bup'),canUp);setDot(q('#bdaily'),S.daily.d!==today());setDot(q('#bseed'),S.seedDay!==today()&&Ads.ok());setDot(q('#bcodex'),newCodex>0);
 q('#bseed').style.display=q('#brush').style.display=Ads.ok()?'':'none';
 q('#bskin').style.display=S.firstRunDone?'':'none';q('#bdaily').style.display=S.tut>=99?'':'none';q('#bup').style.display=S.tut>=6?'':'none';
}
function setDot(b,on){if(!b)return;let d=b.querySelector('.dot');if(on&&!d)b.appendChild(el('<i class="dot"></i>'));if(!on&&d)d.remove()}
let homeTickT=0,dailyShown=false;function homeTick(dt){if(!dailyShown&&S.tut>=100&&S.daily.d!==today()&&!ui.querySelector('.mask')){dailyShown=true;openDaily()}homeTickT-=dt;if(homeTickT<=0){homeTickT=1;refreshHomeLite()}if(lvlQ.length&&!ui.querySelector('.mask')){const [l,c]=lvlQ.shift();showLevelUp(l,c)}}
function refreshHomeLite(){const q=s=>homeUI.querySelector(s);if(!q('#hlv'))return;q('#hlv').textContent=S.lvl;q('#hxp').style.width=(S.xp/xpNeed(S.lvl)*100)+'%';q('#hcoin span').textContent=fmt(S.coins);const ok=Ads.ok();if(q('#bseed').style.display===(ok?'none':''))refreshHome()}
function showLevelUp(l,c){burst(360,500,'#ffd34d',30,400);modal('升级啦！','<div class="center"><div style="font-size:90px;font-weight:900;color:#f0a91e">Lv.'+l+'</div><p style="font-size:28px">奖励 '+c+' 金币</p>'+(LV_UNLOCK[l]?'<p style="font-size:28px;color:#8f5ce0;font-weight:900">'+LV_UNLOCK[l]+'</p>':'')+'</div>');checkSkins();refreshHome()}

function openUpgrades(){const box=el('<div class="list"></div>');const m=modal('店铺升级',box);
 const draw=()=>{box.innerHTML='';for(const k in UPS){const u=UPS[k],l=S.up[k],max=l>=u.max;const c=max?0:upCost(k);const perk=u.perk&&u.perk(l)?'<br><span style="color:#8f5ce0">冒险加成：'+u.perk(l)+'</span>':'';
  const li=el('<div class="li"><img src="'+ic(u.ic)+'"><div class="t"><b>'+u.n+'</b> Lv.'+l+'<br>'+u.d(l)+perk+'</div></div>');
  const b=el('<button class="btn sm"'+(max||S.coins<c?' disabled':'')+'>'+(max?'已满级':'<img src="'+ic('g_coin_pouch')+'" style="height:40px">'+fmt(c))+'</button>');
  b.onclick=()=>{if(max||S.coins<c){sfx('bad');return}S.coins-=c;S.up[k]++;sfx('lvl');burst(360,400,'#ffd34d',20);track('upgrade',{k,l:S.up[k]});normShelves();if(S.tut===6){S.tut=99;tutStep()}save();draw();refreshHome()};li.appendChild(b);box.appendChild(li)}
  box.appendChild(el('<p class="note center">店铺越好：顾客越多越有钱，黑猫冒险也越强</p>'))};draw()}
function openCodex(){newCodex=0;const n=Object.keys(S.codex).length;const g=el('<div><p class="center" style="font-size:26px">已收集 '+n+' / '+GOODS.length+'</p><div class="grid"></div></div>');const grid=g.querySelector('.grid');
 GOODS.forEach(x=>{const k=S.codex[x.id];grid.appendChild(el('<div class="cell '+(k?'':'unk')+'"><img src="'+ic('g_'+x.id)+'"><div>'+(k?x.n:'？？？')+'</div><div style="color:'+RARC[x.r]+'">'+RAR[x.r]+'</div><div class="note">'+(k?x.p+' 金币':BIOMES[x.b].n)+'</div></div>'))});
 modal('商品图鉴',g);refreshHome()}
function checkSkins(){for(const s of SKINS){if(s.ads&&!(S['sk_'+s.id])&&(S.ads>=s.ads||(s.lv&&S.lvl>=s.lv))){S['sk_'+s.id]=1;toast('解锁新皮肤：'+s.n+'！');save()}}}
function openSkins(){const box=el('<div class="list"></div>');const m=modal('场景皮肤',box);const draw=()=>{box.innerHTML='';box.appendChild(el('<p class="center note">累计看广告 '+S.ads+' 次 · 看广告领奖励的同时解锁皮肤</p>'));
 SKINS.forEach(s=>{const own=s.id==='day'||S['sk_'+s.id];const li=el('<div class="li"><img src="'+A+s.bg+'.jpg" style="width:90px;height:160px;object-fit:cover;border-radius:14px"><div class="t"><b>'+s.n+'</b><br>'+(own?'已拥有':s.need+'<br>进度 '+Math.min(S.ads,s.ads)+'/'+s.ads)+'</div></div>');
  const b=el('<button class="btn sm'+(own?'':' cream')+'"'+(own?'':' disabled')+'>'+(S.skin===s.id?'使用中':own?'使用':'未解锁')+'</button>');b.onclick=()=>{if(!own)return;S.skin=s.id;sfx('card');save();document.body.style.background=s.fill[0];draw()};li.appendChild(b);box.appendChild(li)})};draw()}
function openDaily(){const k=S.daily.d===today()?S.daily.k:((S.daily.d===yday()?S.daily.k:0));const can=S.daily.d!==today();const box=el('<div><div class="grid" style="grid-template-columns:repeat(4,1fr)"></div><div class="row" style="margin-top:20px"></div></div>');
 DAILY.forEach((r,i)=>{const got=i<(can?k:k);const cur=can&&i===k%7;box.firstChild.appendChild(el('<div class="cell" style="'+(cur?'border-color:#f0a91e;background:#fff0c8':'')+(i<k%7||(!can&&i<k%7)?';opacity:.45':'')+'">第'+(i+1)+'天<img src="'+ic(r.c?'g_coin_pouch':r.rare?'g_gem_blue':'g_potion_red')+'"><div>'+(r.c?r.c+'金币':'')+(r.g?' 商品x'+r.g:'')+'</div></div>'))});
 const b=el('<button class="btn"'+(can?'':' disabled')+'>'+(can?'领取':'明天再来')+'</button>');b.onclick=()=>{if(!can)return;const r=DAILY[k%7];if(r.c)S.coins+=r.c;for(let i=0;i<(r.g||0);i++){const pool=GOODS.filter(g=>g.r<=(r.rare&&i===0?2:1)&&g.r>=(r.rare&&i===0?2:0)&&(g.b===0||S.lvl>=BIOMES[g.b].lv));addGood(pick(pool).id,1)}S.daily={d:today(),k:k+1};sfx('lvl');track('daily',{k});save();m.remove();toast('签到成功！');refreshHome()};
 box.lastChild.appendChild(b);const m=modal('每日礼包',box)}
function yday(){const d=new Date(Date.now()-864e5);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function openSeed(){const can=S.seedDay!==today();const box=el('<div class="center"><img src="'+ic('g_star_wand')+'" style="width:140px"><p style="font-size:26px">每天一颗神秘种子，<br>看广告开出 1~3 件随机商品（有几率稀有）</p><div class="row"></div></div>');
 if(can)box.lastChild.appendChild(adBtn('看广告开种子','mystery_seed',()=>{S.seedDay=today();const n=RI(1,3);const got=[];for(let i=0;i<n;i++){const g=wpick(GOODS.filter(g=>S.lvl>=BIOMES[g.b].lv),g=>[60,30,9,2][g.r]);addGood(g.id,1);got.push(g)}save();m.remove();modal('种子开花啦',' <div class="loot">'+got.map(g=>'<div><img src="'+ic('g_'+g.id)+'"></div>').join('')+'</div><p class="center">已放入仓库</p>');refreshHome()}));else box.lastChild.appendChild(el('<p class="note">今天已经开过啦，明天再来</p>'));
 const m=modal('神秘种子',box)}
function openRush(){const box=el('<div class="center"><p style="font-size:26px">看广告召来一波顾客高峰：<br>接下来 60 秒，顾客 3~4 秒就来一位！</p><p class="note">记得先把货架摆满哦（仓库 '+invCount()+' 件）</p><div class="row"></div></div>');
 if(!stocked().length)box.lastChild.appendChild(el('<p style="color:#ef5b6c;font-weight:900">货架是空的，先上架商品再召唤顾客</p>'));else box.lastChild.appendChild(adBtn('看广告 召唤高峰','customer_rush',()=>{rushT=60;spawnT=0.5;m.remove();banner('顾客高峰!','60 秒')}));const m=modal('顾客高峰',box)}
function openSettings(){const box=el('<div class="list"></div>');const m=modal('设置',box);const tg=(k,n)=>{const li=el('<div class="li"><div class="t"><b>'+n+'</b></div><button class="tog '+(S.set[k]?'on':'')+'"></button></div>');li.lastChild.onclick=e=>{S.set[k]=S.set[k]?0:1;e.currentTarget.classList.toggle('on');sfx('click');save()};return li};
 box.append(tg('snd','音效'),tg('mus','音乐'),tg('vib','震动（苹果手机浏览器不支持震动）'));const r=el('<button class="btn cream sm">重置存档</button>');r.onclick=()=>{if(confirm('确定清空全部进度？')){localStorage.removeItem(KEY);location.reload()}};box.appendChild(el('<div class="row"></div>')).appendChild(r);box.appendChild(el('<p class="note center">黑猫杂货铺 · 试玩版 v0.1 · 广告为测试占位</p>'))}

// ---- 离线收益 ----
let offlineShown=false;
function checkOffline(){const el2=(Date.now()-S.last)/1000;if(el2<90||mode!=='home'||S.tut<99){S.last=Date.now();return}
 const capH=4+S.up.boat*2;const secs=Math.min(el2,capH*3600);let n=Math.floor(secs/(15*Math.pow(0.92,S.up.ad)*2));let total=0,sold=0;const got={};
 while(n-->0){const g=sellOne(Math.random()<0.1?'rich':'normal');if(!g)break;const p=salePrice(g,'normal');total+=p;sold++;got[g]=(got[g]||0)+1}
 S.last=Date.now();
 const hrs=(secs/3600).toFixed(1);const box=el('<div class="center"><img src="'+ic('cat_happy')+'" style="height:150px"><p style="font-size:28px">你离开了 '+hrs+' 小时（最多累计 '+capH+' 小时）<br>'+(sold?'黑猫卖出了 <b>'+sold+'</b> 件商品':'货架空空，什么也没卖出…')+'</p>'+(sold?'<div style="font-size:52px;font-weight:900;color:#f0a91e">+'+total+' 金币</div>':'<p class="note">出门前把货架摆满，离线也能赚钱</p>')+'<div class="row" style="margin-top:20px"></div></div>');
 const row=box.lastChild;const take=(mul)=>{S.coins+=total*mul;S.stats.earned+=total*mul;addXP(sold);save();m.remove();if(total)coinFly(360,600,10);refreshHome()};
 if(sold){const ok=el('<button class="btn">收下</button>');ok.onclick=()=>take(1);const mul=RI(2,5);row.append(adBtn('看广告 x'+mul,'offline_mult',()=>{take(mul);banner('收益 x'+mul+'!')}),ok)}else{const ok=el('<button class="btn">知道了</button>');ok.onclick=()=>m.remove();row.append(ok)}
 const m=modal('欢迎回来',box,{close:false});track('offline',{sold,total})}

// ---- 新手引导 ----
function tutStep(){ui.querySelectorAll('.tut,.hand').forEach(e=>e.remove());if(mode!=='home')return;const b=safeB();
 const say=(t,anchor,dx,dy,em)=>{const d=el('<div class="tut" style="bottom:'+(b+480)+'px"><img src="'+ic('cat_greet')+'"><div class="say">'+t+'</div></div>');ui.appendChild(d);if(anchor){const a=ui.querySelector(anchor);if(a){const r=a.getBoundingClientRect(),sr=stage.getBoundingClientRect();const h=el('<div class="hand">'+(em||'👆')+'</div>');h.style.left=((r.left-sr.left)/SC+(dx||20))+'px';h.style.top=((r.bottom-sr.top)/SC+(dy||-10))+'px';ui.appendChild(h)}}};
 if(S.tut===0)say('喵～欢迎来到漂浮花园岛！我是店长黑猫。<br>货架还空着，先去冒险打史莱姆带回宝贝吧！','#go',330,-90,'👈');
 else if(S.tut===4)say('冒险回来啦！把战利品摆上货架，<br>顾客就会坐飞船来买～','#stock',40);
 else if(S.tut===5)say('看！第一位顾客坐着飞船来了～','');
 else if(S.tut===6)say('赚到金币啦！用金币升级店铺，<br>顾客更多，冒险也更强！','#bup',-80,0);
 else if(S.tut===99){say('引导完成！每天来领礼包，<br>店铺离线也会自动营业哦～','');setTimeout(()=>ui.querySelectorAll('.tut').forEach(e=>e.remove()),3500);S.tut=100;save();refreshHome()}
}

// ================= 冒险：选关 / 路线图 =================
function openBiome(){const box=el('<div class="list"></div>');
 BIOMES.forEach(bm=>{const lock=S.lvl<bm.lv;const li=el('<div class="li"><img src="'+A+bm.bg+'.jpg" style="width:120px;height:120px;object-fit:cover;border-radius:16px'+(lock?';filter:grayscale(1)':'')+'"><div class="t"><b>'+bm.n+'</b><br>'+(lock?'等级 '+bm.lv+' 解锁':'掉落：'+GOODS.filter(g=>g.b===BIOMES.indexOf(bm)).map(g=>g.n).slice(0,3).join('、')+'…')+'</div></div>');
  const b=el('<button class="btn sm"'+(lock?' disabled':'')+'>'+(lock?'🔒':'出发')+'</button>');b.onclick=()=>{if(lock)return;sfx('click');m.remove();startRun(bm)};li.appendChild(b);box.appendChild(li)});
 const perks=[];if(S.up.train)perks.push('攻击/生命 +'+S.up.train*8+(S.up.train?'%/+'+S.up.train*8:''));if(S.up.sign)perks.push('金币 +'+S.up.sign*8+'%');if(S.up.boat)perks.push('开局'+(S.up.boat>1?'稀有':'普通')+'卡');
 box.appendChild(el('<p class="note center">店铺带来的冒险加成：'+(perks.length?perks.join('，'):'暂无（升级店铺获得）')+'</p>'));
 const m=modal('选择冒险地点',box);if(S.tut===0){S.tut=1;save()}}
function genMap(first){const rows=first?4:7;const M=[];for(let r=0;r<rows;r++){let n=r===rows-1?1:r===0?(first?1:3):RI(2,first?2:4);const row=[];
  for(let i=0;i<n;i++){let t;if(r===rows-1)t='boss';else if(r===0)t='fight';else if(first)t=r===1?pick(['fight','event']):pick(['event','rest']);else if(r===rows-2)t=Math.random()<0.55?'rest':pick(['shop','event','fight']);else t=wpick(['fight','elite','event','shop','rest'],k=>({fight:44,elite:r>=2?16:0,event:20,shop:r>=2?11:0,rest:r>=3?9:0})[k]);
   row.push({t,r,i,x:n===1?0.5:0.14+0.72*i/(n-1)+R(-0.04,0.04),to:[],done:0})}M.push(row)}
 for(let r=0;r<rows-1;r++){const a=M[r],b=M[r+1];a.forEach((n,i)=>{const j=Math.round(i*(b.length-1)/Math.max(1,a.length-1));n.to.push(j);if(b.length>1&&Math.random()<0.45){const k=clamp(j+(Math.random()<0.5?-1:1),0,b.length-1);if(!n.to.includes(k))n.to.push(k)}});b.forEach((n,j)=>{if(!a.some(x=>x.to.includes(j))){let best=0,bd=9;a.forEach((x,i)=>{const d=Math.abs(x.x-n.x);if(d<bd){bd=d;best=i}});a[best].to.push(j)}})}
 return M}
const NODE={fight:['n_fight','战斗'],elite:['n_elite','精英'],event:['n_event','奇遇'],shop:['n_shop','商人'],rest:['n_rest','休息'],boss:['n_boss','首领']};
let RUN=null;
function startRun(bm){const first=!S.firstRunDone;const tr=S.up.train;
 RUN={bm,first,map:genMap(first),row:-1,col:-1,hp:100+tr*8,maxhp:100+tr*8,cards:{},gold:0,loot:{},kills:0,revived:0,refresh:0,picks:0,sincEpic:0,t0:now(),rooms:0};
 if(S.up.boat){const pool=Object.keys(CARDS).filter(k=>CARDS[k].r===(S.up.boat>1?1:0));addCard(pick(pool))}
 S.stats.runs++;track('run_start',{bm:bm.id,first});save();mode='map';showMap()}
function addCard(k){RUN.cards[k]=(RUN.cards[k]||0)+1;const c=CARDS[k];if(k==='hp'){RUN.maxhp+=25;RUN.hp=Math.min(RUN.maxhp,RUN.hp+25)}}
function tagCount(t){let n=0;for(const k in RUN.cards)if(CARDS[k].tag===t)n+=RUN.cards[k];return n}
const setLv=t=>{const n=tagCount(t);return n>=5?2:n>=3?1:0};
function showMap(){ui.innerHTML='';homeUI=null;const t=safeT(),b=safeB();const M=RUN.map;const top=t+310,bot=H-b-260;const rows=M.length;const ry=r=>bot-(bot-top)*(r/(rows-1));
 const wrap=el('<div class="map"></div>');ui.appendChild(wrap);
 wrap.appendChild(el('<div class="panel awn mapp" style="top:'+(t+170)+'px;bottom:'+(b+20)+'px"><div class="ptitle">'+RUN.bm.n+' · 路线图</div></div>'));
 wrap.appendChild(runHud(t));
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('width',W);svg.setAttribute('height',H);svg.style.cssText='position:absolute;left:0;top:0;pointer-events:none';wrap.appendChild(svg);
 const nx=n=>60+n.x*600;
 M.forEach((row,r)=>row.forEach(n=>n.to.forEach(j=>{const m=M[r+1][j];const ln=document.createElementNS('http://www.w3.org/2000/svg','line');ln.setAttribute('x1',nx(n));ln.setAttribute('y1',ry(r));ln.setAttribute('x2',nx(m));ln.setAttribute('y2',ry(r+1));const act=(r===RUN.row&&n.i===RUN.col);ln.setAttribute('stroke',act?'#e88aa0':'#c9a77a');ln.setAttribute('stroke-width',act?8:5);ln.setAttribute('stroke-dasharray','12 10');ln.setAttribute('stroke-linecap','round');svg.appendChild(ln)})));
 const reach=RUN.row<0?M[0].map((_,i)=>i):M[RUN.row][RUN.col].to;
 M.forEach((row,r)=>row.forEach(n=>{const can=r===RUN.row+1&&reach.includes(n.i);const cur=r===RUN.row&&n.i===RUN.col;const d=el('<button class="node '+(can?'can':n.done?'done':cur?'cur':'dim')+'" style="left:'+nx(n)+'px;top:'+ry(r)+'px'+(n.t==='boss'?';width:130px;height:130px;margin:-65px 0 0 -65px':'')+'"><img src="'+ic(NODE[n.t][0])+'"><span class="nl">'+NODE[n.t][1]+'</span></button>');
  d.onclick=()=>{if(!can){sfx('bad');return}sfx('click');RUN.row=r;RUN.col=n.i;n.done=1;enterNode(n)};wrap.appendChild(d)}));
 const cn=RUN.row<0?{x:0.5}:M[RUN.row][RUN.col];const cat=el('<img class="catpos" src="'+ic('cat_idle')+'" style="left:'+nx(cn)+'px;top:'+(RUN.row<0?bot+190:ry(RUN.row))+'px">');wrap.appendChild(cat);
 const tip=el('<div class="note center" style="position:absolute;left:0;right:0;bottom:'+(b+34)+'px;font-weight:800">'+(RUN.first&&RUN.row<0?'👆 点击发光的节点前进 · 不同路线不同奖励':'第 '+(RUN.row+2)+' / '+rows+' 层 · 选择下一站')+'</div>');wrap.appendChild(tip);
 if(RUN.first&&RUN.row<0){const h=el('<div class="hand">👆</div>');h.style.left=(nx(M[0][0])+10)+'px';h.style.top=(ry(0)+30)+'px';wrap.appendChild(h)}}
function runHud(t){const d=el('<div class="hud" style="top:'+(t+12)+'px"><div style="flex:1"><div class="hpb"><b style="width:'+(RUN.hp/RUN.maxhp*100)+'%"></b><span>'+Math.ceil(RUN.hp)+' / '+RUN.maxhp+'</span></div>'+cardsRow()+'</div><div class="pill"><img src="'+ic('g_coin_pouch')+'"><span>'+RUN.gold+'</span></div><button class="ib" style="font-size:22px" id="quit">撤退</button></div>');
 d.querySelector('#quit').onclick=()=>{sfx('click');const m=modal('撤退回家？','<p class="center" style="font-size:26px">撤退可带走已获得的战利品和一半金币</p><div class="row"></div>');const y=el('<button class="btn cream sm">撤退</button>');y.onclick=()=>{m.remove();endRun(false,true)};m.querySelector('.row').appendChild(y)};return d}
function cardsRow(){let h='<div class="ups">';for(const k in RUN.cards){const c=CARDS[k];h+='<div class="up" style="border-color:'+RARC[c.r]+'"><img src="'+ic(c.ic)+'"><i>'+RUN.cards[k]+'</i></div>'}h+='</div><div class="tagrow">';for(const t in TAGS){const n=tagCount(t);if(n)h+='<span class="tagc '+(n>=3?'on':'')+'" style="background:'+TAGS[t].c+'">'+TAGS[t].n+' '+n+(n<3?'/3':n<5?'/5':'')+'</span>'}return h+'</div>'}
function enterNode(n){RUN.rooms++;if(setLv('guard')>=1)RUN.hp=Math.min(RUN.maxhp,RUN.hp+RUN.maxhp*0.2);
 if(n.t==='fight'||n.t==='elite'||n.t==='boss')startBattle(n.t);else if(n.t==='event')openEvent();else if(n.t==='shop')openMerchant();else if(n.t==='rest')openRest()}
function afterRoom(){save();mode='map';showMap()}
// ---- 卡牌三选一 ----
function rollCards(bonus){const ks=Object.keys(CARDS).filter(k=>(RUN.cards[k]||0)<CARDS[k].max);const out=[];
 for(let i=0;i<3;i++){let rr=wpick([0,1,2,3],r=>[60,28+bonus,9+bonus,2+bonus/2][r]);if(i===2&&RUN.sincEpic>=3)rr=Math.max(rr,2);
  let pool=ks.filter(k=>CARDS[k].r===rr&&!out.includes(k));if(!pool.length)pool=ks.filter(k=>!out.includes(k));if(!pool.length)break;
  // 同标签偏好：已有标签的卡 1.6 倍权重，鼓励成套
  out.push(wpick(pool,k=>1+(tagCount(CARDS[k].tag)?0.6:0)))}return out}
function cardChoice(bonus,title,done){const ch=rollCards(bonus);const box=el('<div><div class="cards"></div><div class="row"></div><p class="note center">同标签凑满 3 / 5 张触发套装效果</p></div>');
 const draw=()=>{const cs=box.firstChild;cs.innerHTML='';ch.forEach(k=>{const c=CARDS[k],tg=TAGS[c.tag],n=tagCount(c.tag);const d=el('<button class="card '+(c.r===3?'leg':'')+'" style="border-color:'+RARC[c.r]+'"><span class="rr" style="background:'+RARC[c.r]+'">'+RAR[c.r]+'</span>'+(RUN.cards[k]?'<span class="st">x'+RUN.cards[k]+'→'+(RUN.cards[k]+1)+'</span>':'')+'<img src="'+ic(c.ic)+'"><div class="cn">'+c.n+'</div><div class="cd">'+c.d+'</div><span class="tg" style="background:'+tg.c+'">'+tg.n+' '+(n+1)+(n+1>=5?'':n+1>=3?'/5':'/3')+'</span>'+((n+1===3||n+1===5)?'<div class="cd" style="color:'+tg.c+';font-weight:900;margin-top:6px">激活：'+SETS[c.tag][n+1===5?1:0]+'</div>':'')+'</button>');
  d.onclick=()=>{sfx('card');addCard(k);RUN.picks++;RUN.sincEpic=c.r>=2?0:RUN.sincEpic+1;if(tagCount(c.tag)===3||tagCount(c.tag)===5)setTimeout(()=>banner('套装激活！',TAGS[c.tag].n+'：'+SETS[c.tag][tagCount(c.tag)>=5?1:0]),300);track('card_pick',{k,r:c.r});m.remove();done()};cs.appendChild(d)})};
 draw();const row=box.children[1];
 const rf=adBtn('看广告 刷新','card_refresh',()=>{const nn=rollCards(bonus+6);ch.splice(0,3,...nn);draw()},'sm');row.appendChild(rf);
 const sk=el('<button class="btn cream sm">跳过 +15 金币</button>');sk.onclick=()=>{RUN.gold+=15;m.remove();done()};row.appendChild(sk);
 const m=modal(title||'选择强化',box,{close:false})}
// ---- 奇遇 / 商人 / 休息 ----
function openEvent(){const evs=[
 {t:'许愿泉',d:'清澈的泉水闪着光：「献出一点生命，换取强大的力量」',img:'c_leech',a:[['献出 20% 生命',()=>{RUN.hp=Math.max(1,RUN.hp-RUN.maxhp*0.2);fin(()=>cardChoice(30,'许愿泉的馈赠',afterRoom))}],['离开',()=>fin(afterRoom)]]},
 {t:'神秘宝箱',d:'草丛里有个宝箱……好像在动？',img:'g_key_gold',a:[['打开它',()=>{if(Math.random()<0.35){fin(()=>{toast('是宝箱怪！');startBattle('elite')})}else{const g=lootRoll(1);addLoot(g,2);fin(()=>{modal('宝箱打开了','<div class="loot"><div><img src="'+ic('g_'+g)+'"><i>x2</i></div></div><p class="center">'+GOOD[g].n+' x2</p>',{onClose:afterRoom})})}}],['不碰了',()=>fin(afterRoom)]]},
 {t:'迷路的旅商',d:'一只小狐狸迷路了，你帮它指了路，它很感激',img:'npc_fox',a:[['收下谢礼（随机卡）',()=>fin(()=>cardChoice(10,'旅商的谢礼',afterRoom))],['讨点吃的（回复 30%）',()=>{RUN.hp=Math.min(RUN.maxhp,RUN.hp+RUN.maxhp*0.3);fin(afterRoom)}]]},
 {t:'奇怪的蘑菇',d:'一朵会发光的蘑菇，闻起来很香……',img:'g_mushroom',a:[['吃掉！',()=>{if(Math.random()<0.6){RUN.maxhp+=20;RUN.hp+=20;toast('生命上限 +20！')}else{RUN.hp=Math.max(1,RUN.hp-15);toast('中毒了 -15 生命')}fin(afterRoom)}],['采回去卖',()=>{addLoot('mushroom',3);toast('获得 香菇 x3');fin(afterRoom)}]]},
 {t:'金币雨',d:'云朵里下起了金币雨！',img:'g_coin_pouch',a:[['捡金币',()=>{RUN.gold+=RI(25,45);fin(afterRoom)}]]},
];const e=pick(evs);const box=el('<div class="center"><img src="'+ic(e.img)+'" style="height:150px"><p style="font-size:28px">'+e.d+'</p><div class="list"></div></div>');
 e.a.forEach(([t,f])=>{const b=el('<button class="btn">'+t+'</button>');b.onclick=()=>{sfx('click');f()};box.lastChild.appendChild(b)});const m=modal('奇遇 · '+e.t,box,{close:false});function fin(f){m.remove();f()}track('event',{t:e.t})}
function openMerchant(){const offers=rollCards(8).map(k=>({k,p:[30,50,80,130][CARDS[k].r]}));const box=el('<div><p class="center" style="font-size:26px">你有 <b id="mg">'+RUN.gold+'</b> 金币</p><div class="list"></div><div class="row" style="margin-top:16px"></div></div>');
 const list=box.querySelector('.list');const draw=()=>{list.innerHTML='';box.querySelector('#mg').textContent=RUN.gold;offers.forEach(o=>{const c=CARDS[o.k];const li=el('<div class="li" style="border-color:'+RARC[c.r]+'"><img src="'+ic(c.ic)+'"><div class="t"><b>'+c.n+'</b> <span style="color:'+RARC[c.r]+'">'+RAR[c.r]+'</span><br>'+c.d+'</div></div>');const b=el('<button class="btn sm"'+(o.sold||RUN.gold<o.p?' disabled':'')+'>'+(o.sold?'已买':o.p+'金')+'</button>');b.onclick=()=>{if(o.sold||RUN.gold<o.p)return;RUN.gold-=o.p;o.sold=1;addCard(o.k);sfx('buy');draw()};li.appendChild(b);list.appendChild(li)});
  const hl=el('<div class="li"><img src="'+ic('up_health')+'"><div class="t"><b>回复药</b><br>回复 40% 生命</div></div>');const hb=el('<button class="btn sm"'+(RUN.gold<25?' disabled':'')+'>25金</button>');hb.onclick=()=>{if(RUN.gold<25)return;RUN.gold-=25;RUN.hp=Math.min(RUN.maxhp,RUN.hp+RUN.maxhp*0.4);sfx('pick');draw()};hl.appendChild(hb);list.appendChild(hl)};draw();
 const go=el('<button class="btn">离开</button>');go.onclick=()=>{m.remove();afterRoom()};box.lastChild.appendChild(go);const m=modal('猫猫商人',box,{close:false})}
function openRest(){const box=el('<div class="center"><img src="'+ic('n_rest')+'" style="height:140px"><p style="font-size:28px">喝杯热茶歇一歇～</p><div class="list"></div></div>');const l=box.lastChild;
 const a=el('<button class="btn">回复 40% 生命</button>');a.onclick=()=>{RUN.hp=Math.min(RUN.maxhp,RUN.hp+RUN.maxhp*0.4);sfx('pick');m.remove();afterRoom()};
 const own=Object.keys(RUN.cards).filter(k=>RUN.cards[k]<CARDS[k].max);const c=el('<button class="btn cream"'+(own.length?'':' disabled')+'>修炼：随机一张卡 +1</button>');c.onclick=()=>{if(!own.length)return;const k=pick(own);addCard(k);toast(CARDS[k].n+' +1');sfx('card');m.remove();afterRoom()};
 l.append(a,c);const m=modal('休息',box,{close:false})}

// ================= 战斗 =================
function stats(){const c=k=>RUN.cards[k]||0;const tr=S.up.train;
 return {dmg:12*(1+0.08*tr)*(1+0.25*c('atk')+0.6*c('king'))*(setLv('claw')>=2?1.5:1),rate:1.7*(1+0.2*c('spd'))*(setLv('claw')>=1?1.25:1),spd:270*(1+0.06*c('spd')),
  shots:1+c('multi')+c('king')+(setLv('star')>=1?1:0),pierce:c('pierce'),crit:0.05+0.12*c('crit'),critM:setLv('luck')>=1?3:2,poison:c('poison'),frost:c('frost'),chain:c('chain'),chainAll:setLv('magic')>=2,statusM:setLv('magic')>=1?2:1,
  leech:2*c('leech'),orbit:c('orbit')+(setLv('star')>=2?2:0),bomb:c('bomb'),shield:c('shield'),def:Math.min(0.7,0.12*c('def')+(setLv('guard')>=2?0.25:0)),mag:110*(1+0.6*c('mag')),goldM:(1+0.15*c('mag'))*(1+0.08*S.up.sign),dropM:setLv('luck')>=2?1.5:1,
  novaM:1+0.6*c('nova'),novaCd:9*(1-0.25*c('nova'))}}
const ENEMY={slime_green:{hp:22,spd:62,dmg:8,h:62},slime_pink:{hp:38,spd:48,dmg:10,h:66},slime_blue:{hp:16,spd:96,dmg:7,h:60}};
function startBattle(kind){mode='battle';ui.innerHTML='';homeUI=null;const bm=RUN.bm;const fl=RUN.row;const a=bm.arena;const oy=(H-1280)/2;
 B={kind,a:[a[0],a[1]+oy,a[2],a[3]],oy,cat:{x:a[0],y:a[1]+oy+60,vx:0,vy:0,face:1,inv:0,atk:0,shot:0,sh:0,shT:8},en:[],pr:[],pk:[],zaps:[],orbA:0,st:stats(),
  queue:[],spawnT:0.8,waves:0,cleared:false,paused:false,t:0,nova:0,guard:0,joy:null,hp:fl,boss:null,endT:-1,tut:RUN.first&&kind==='fight'&&RUN.row===0};
 const hpM=bm.hp*(1+0.16*fl)*(RUN.first?0.7:1);const types=bm.id==='mushroom'?['slime_green','slime_green','slime_pink','slime_blue']:bm.id==='ruins'?['slime_green','slime_pink','slime_blue','slime_blue']:['slime_pink','slime_blue','slime_blue','slime_green'];
 const nW=kind==='boss'?1:RI(2,3);const per=kind==='fight'?RI(5,7)+fl:4+fl;
 for(let w=0;w<nW;w++){const wave=[];const pat=pick(['ring','side','stream']);for(let i=0;i<per;i++)wave.push({type:pick(types),hpM,pat});if(kind==='elite'&&w===0)wave.unshift({type:pick(types),hpM,elite:1,pat:'side'});B.queue.push(wave)}
 if(kind==='boss'){B.queue=[[{type:'boss',hpM,boss:1}]]}
 B.totalWaves=B.queue.length;buildBattleUI();
 if(kind==='boss'){sfx('boss');banner('首领来袭！','史莱姆大王');shake=10}else if(kind==='elite')banner('精英战！','打败它掉落稀有宝物');else banner('第 '+(fl+1)+' 层','清空所有史莱姆')}
let BUI={};
function buildBattleUI(){ui.innerHTML='';const t=safeT(),b=safeB();
 const top=el('<div class="bhud" style="top:'+(t+10)+'px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><button class="ib" id="bp" style="font-size:34px;flex:none">❚❚</button><div style="flex:1;margin:0 10px"><div class="hpb" id="bhp"><b></b><span></span></div></div><div class="pill" style="flex:none"><img src="'+ic('g_coin_pouch')+'"><span id="bg">0</span></div></div><div class="row" style="justify-content:space-between;margin-top:8px;flex-wrap:nowrap"><div id="bcards"></div><div style="text-align:right;font-weight:900;font-size:24px;color:#fff;text-shadow:0 2px 0 #4f4022,0 0 6px #4f4022;flex:none" id="broom"></div></div></div>');ui.appendChild(top);
 const boss=el('<div class="bossb" style="top:'+(t+210)+'px;display:none"><div class="nm" id="bbn"></div><div class="hpb"><b></b></div></div>');ui.appendChild(boss);
 const sk=el('<div class="skills" style="bottom:'+(b+36)+'px"><button class="sk" id="sk2"><img src="'+ic('s_shield')+'"><div class="cdm"></div><div class="cdt"></div></button><button class="sk" id="sk1"><img src="'+ic('s_nova')+'"><div class="cdm"></div><div class="cdt"></div></button></div>');ui.appendChild(sk);
 const lbl=el('<div class="pass" style="position:absolute;right:24px;bottom:'+(b+10)+'px;width:270px;display:flex;justify-content:space-around;font-size:20px;font-weight:900;color:#fff;text-shadow:0 2px 0 #4f4022"><span>护盾</span><span>星爆</span></div>');ui.appendChild(lbl);
 BUI={hp:top.querySelector('#bhp'),g:top.querySelector('#bg'),cards:top.querySelector('#bcards'),room:top.querySelector('#broom'),boss,bn:boss.querySelector('#bbn'),sk1:sk.querySelector('#sk1'),sk2:sk.querySelector('#sk2')};
 BUI.sk1.addEventListener('pointerdown',e=>{e.stopPropagation();useNova()});BUI.sk2.addEventListener('pointerdown',e=>{e.stopPropagation();useGuard()});
 top.querySelector('#bp').onclick=()=>pauseBattle();
 BUI.cards.innerHTML=cardsRow();BUI.room.innerHTML=(B.kind==='boss'?'首领战':'第 '+(RUN.row+1)+'/'+RUN.map.length+' 层')+'<br><span id="bw"></span>';
 if(B.tut){const h=el('<div class="tut" style="bottom:'+(b+200)+'px"><img src="'+ic('cat_greet')+'"><div class="say">按住屏幕任意位置拖动来移动，<br>黑猫会自动发射星星攻击！</div></div>');ui.appendChild(h);B.tutEl=h}}
function pauseBattle(){if(!B||B.paused)return;B.paused=true;const box=el('<div class="list"></div>');const c=el('<button class="btn">继续战斗</button>');c.onclick=()=>{m.remove();B.paused=false;lastT=now()};
 const s=el('<button class="btn cream">设置</button>');s.onclick=()=>openSettings();box.append(c,s,el('<div class="note center">'+cardsSummary()+'</div>'));const m=modal('暂停',box,{close:false})}
function cardsSummary(){const st=B.st;return '攻击 '+Math.round(st.dmg)+' · 攻速 '+st.rate.toFixed(1)+' · 子弹 '+st.shots+' · 暴击 '+Math.round(st.crit*100)+'%'}
function useNova(){if(!B||B.paused||B.nova>0||B.endT>=0)return;const st=B.st;B.nova=st.novaCd;sfx('nova');shake=8;hitstop=0.06;burst(B.cat.x,B.cat.y-40,'#ffd34d',26,500);B.ring={x:B.cat.x,y:B.cat.y-30,t:0};
 for(const e of B.en){const d=Math.hypot(e.x-B.cat.x,e.y-B.cat.y);if(d<240){damage(e,st.dmg*3*st.novaM,true);const k=(240-d)/240*60;e.x+=(e.x-B.cat.x)/(d||1)*k;e.y+=(e.y-B.cat.y)/(d||1)*k}}}
function useGuard(){if(!B||B.paused||B.guard>0||B.endT>=0)return;B.guard=14;B.cat.inv=2.5;B.cat.bub=2.5;sfx('pick')}
// 输入：任意位置虚拟摇杆
function toLocal(e){const r=stage.getBoundingClientRect();return [(e.clientX-r.left)/SC,(e.clientY-r.top)/SC]}
cv.addEventListener('pointerdown',e=>{if(mode!=='battle'||!B)return;const [x,y]=toLocal(e);B.joy={ox:x,oy:y,x,y,id:e.pointerId};if(B.tut){B.tut=false;B.tutEl&&B.tutEl.remove()}});
addEventListener('pointermove',e=>{if(B&&B.joy&&e.pointerId===B.joy.id){const [x,y]=toLocal(e);B.joy.x=x;B.joy.y=y}});
const endJoy=e=>{if(B&&B.joy&&e.pointerId===B.joy.id)B.joy=null};addEventListener('pointerup',endJoy);addEventListener('pointercancel',endJoy);
function inArena(x,y){const a=B.a;const dx=(x-a[0])/a[2],dy=(y-a[1])/a[3];return dx*dx+dy*dy<=1}
function clampArena(o){const a=B.a;let dx=(o.x-a[0])/a[2],dy=(o.y-a[1])/a[3];const d=Math.hypot(dx,dy);if(d>1){o.x=a[0]+dx/d*a[2];o.y=a[1]+dy/d*a[3]}}
function spawnWave(){const wave=B.queue.shift();B.waves++;const a=B.a;wave.forEach((s,i)=>{let ang;if(s.pat==='side'){ang=(Math.random()<0.5?0:Math.PI)+R(-0.6,0.6)}else if(s.pat==='stream'){ang=-Math.PI/2+R(-1.2,1.2)}else ang=i/wave.length*6.283+R(-.2,.2);
  const x=a[0]+Math.cos(ang)*a[2]*0.92,y=a[1]+Math.sin(ang)*a[3]*0.92;
  if(s.boss){B.boss={type:'boss',x:a[0],y:a[1]-60,hp:900*s.hpM,max:900*s.hpM,spd:42,dmg:18,h:190,boss:1,ph:0,act:3,state:'chase',slow:0,poison:0,hit:0,sq:0,ang:0};B.en.push(B.boss);BUI.boss.style.display='';BUI.bn.textContent='史莱姆大王';return}
  const E=ENEMY[s.type];const el2=s.elite;B.en.push({type:s.type,x,y,hp:E.hp*s.hpM*(el2?7:1),max:E.hp*s.hpM*(el2?7:1),spd:E.spd*(el2?0.85:1)*R(.9,1.1),dmg:E.dmg*(el2?1.8:1)*(1+0.08*RUN.row),h:E.h*(el2?1.7:1),elite:el2,spawn:0.6+i*0.08,slow:0,poison:0,hit:0,sq:R(0,6),dash:el2?3:0});
  if(el2){BUI.boss.style.display='';BUI.bn.textContent='精英 · 狂暴史莱姆';B.boss=B.en[B.en.length-1]}});
 const bw=ui.querySelector('#bw');if(bw)bw.textContent='波次 '+B.waves+'/'+B.totalWaves}
function nearest(x,y,skip){let b=null,bd=1e9;for(const e of B.en){if(e.spawn>0||e.hp<=0||(skip&&skip.includes(e)))continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;b=e}}return b}
function damage(e,d,crit,src){if(e.hp<=0)return;e.hp-=d;e.hit=0.12;floatText(e.x+R(-14,14),e.y-e.h-10,Math.round(d)+(crit?'!':''),crit?'#ffd34d':src==='poison'?'#9be36b':src==='zap'?'#fff27a':'#fff',crit?46:30);if(crit)hitstop=Math.max(hitstop,0.035);
 if(e.hp<=0)kill(e)}
function kill(e){const st=B.st;RUN.kills++;S.stats.kills++;sfx('kill');burst(e.x,e.y-e.h/2,e.type==='slime_pink'?'#ff9ec0':e.type==='slime_blue'?'#7cc8ff':e.boss?'#b48cff':'#9be36b',e.boss?40:12);
 if(st.leech)RUN.hp=Math.min(RUN.maxhp,RUN.hp+st.leech);
 if(st.bomb&&Math.random()<0.3*st.bomb){B.ring={x:e.x,y:e.y-20,t:0,r:100};for(const o of B.en)if(o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<100)damage(o,st.dmg*0.9,false);shake=Math.max(shake,4)}
 const gN=e.boss?20:e.elite?8:RI(1,2);for(let i=0;i<gN;i++)B.pk.push({k:'gold',x:e.x+R(-20,20),y:e.y+R(-10,10),vx:R(-120,120),vy:R(-260,-120),z:0,v:Math.round(RI(2,4)*st.goldM)});
 const dc=(e.boss?1:e.elite?1:0.22)*st.dropM;let nd=e.boss?3:e.elite?2:(Math.random()<dc?1:0);if(!e.boss&&!e.elite&&dc>1&&Math.random()<dc-1)nd++;
 for(let i=0;i<nd;i++)B.pk.push({k:'good',g:lootRoll(e.boss?2:e.elite?1:0),x:e.x+R(-20,20),y:e.y,vx:R(-100,100),vy:R(-300,-160),z:0});
 if(e.elite||e.boss){hitstop=0.15;shake=12;BUI.boss.style.display='none';B.boss=null}}
function lootRoll(minR){const bi=BIOMES.indexOf(RUN.bm);const pool=GOODS.filter(g=>g.b<=bi&&g.r>=minR&&(g.b===bi||Math.random()<0.4));return wpick(pool.length?pool:GOODS.filter(g=>g.b===bi),g=>[60,30,9,2.5][g.r]*(g.b===bi?1:0.5)).id}
function addLoot(g,n){RUN.loot[g]=(RUN.loot[g]||0)+n}
function hurt(d){const c=B.cat;if(c.inv>0||B.endT>=0)return;if(RUN.first)d*=0.6;if(c.sh>0){c.sh=0;c.inv=0.6;floatText(c.x,c.y-110,'护盾!','#9fe0ff',32);sfx('pick');return}d*=1-B.st.def;RUN.hp-=d;c.inv=0.8;shake=7;hitstop=0.05;sfx('hurt');vib(40);floatText(c.x,c.y-110,'-'+Math.round(d),'#ff6b7a',36);
 if(RUN.hp<=0){if(RUN.cards.nine&&!RUN.nineUsed){RUN.nineUsed=1;RUN.hp=RUN.maxhp*0.5;c.inv=2;banner('九命猫！','复活了');return}RUN.hp=0;B.endT=0;B.dead=true}}
function battleFrame(dt){const oy=B.oy;drawBg(IMG[RUN.bm.bg],RUN.bm.fill,oy);if(B.paused)dt=0;const st=B.st,c=B.cat;B.t+=dt;
 // 刷波
 if(B.endT<0&&!B.tut){const alive=B.en.filter(e=>e.hp>0).length;if(B.queue.length&&(alive===0||(alive<3&&B.t>4))){B.spawnT-=dt;if(B.spawnT<=0){spawnWave();B.spawnT=1.2}}
  if(!B.queue.length&&alive===0&&B.waves>0){B.endT=0;B.win=true;for(const p of B.pk)p.auto=1;sfx('lvl')}}
 // 移动
 if(B.joy&&B.endT<0){let dx=B.joy.x-B.joy.ox,dy=B.joy.y-B.joy.oy;const d=Math.hypot(dx,dy);if(d>80){B.joy.ox=B.joy.x-dx/d*80;B.joy.oy=B.joy.y-dy/d*80}const k=Math.min(1,d/50);if(d>6){c.vx=dx/d*st.spd*k;c.vy=dy/d*st.spd*k;if(Math.abs(dx)>4)c.face=dx>0?1:-1}else{c.vx=c.vy=0}}else{c.vx*=0.7;c.vy*=0.7}
 c.x+=c.vx*dt;c.y+=c.vy*dt;clampArena(c);c.inv=Math.max(0,c.inv-dt);c.bub=Math.max(0,(c.bub||0)-dt);B.nova=Math.max(0,B.nova-dt);B.guard=Math.max(0,B.guard-dt);
 if(st.shield){c.shT-=dt;if(c.shT<=0&&!c.sh){c.sh=1;c.shT=8/st.shield}}
 // 射击
 c.atk-=dt;c.shot=Math.max(0,c.shot-dt);if(c.atk<=0&&B.endT<0){const tg=nearest(c.x,c.y);if(tg){c.atk=1/st.rate;c.shot=0.15;sfx('shoot');const base=Math.atan2(tg.y-tg.h/2-(c.y-50),tg.x-c.x);c.face=tg.x>c.x?1:-1;
   for(let i=0;i<st.shots;i++){const a=base+(i-(st.shots-1)/2)*0.16;B.pr.push({x:c.x,y:c.y-50,vx:Math.cos(a)*720,vy:Math.sin(a)*720,life:1.1,p:st.pierce,hit:[]})}}}
 // 子弹
 for(let i=B.pr.length-1;i>=0;i--){const p=B.pr[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;let gone=p.life<=0;
  for(const e of B.en){if(gone)break;if(e.spawn>0||e.hp<=0||p.hit.includes(e))continue;if(Math.abs(p.x-e.x)<e.h*0.5&&Math.abs(p.y-(e.y-e.h*0.45))<e.h*0.5){p.hit.push(e);const cr=Math.random()<st.crit;let d=st.dmg*(cr?st.critM:1);
    if(st.frost&&e.slow>0)d*=1+0.15*st.statusM;damage(e,d,cr);sfx('hit');e.x+=p.vx*0.012;e.y+=p.vy*0.012;
    if(st.poison)e.poison=3,e.pdps=st.dmg*0.25*st.poison*st.statusM;if(st.frost)e.slow=1.2+0.3*st.frost;
    if(st.chain&&(st.chainAll||Math.random()<0.25*st.chain)){let from=e,skip=[e];for(let j=0;j<1+Math.floor(st.chain/2);j++){const n=nearest(from.x,from.y,skip);if(!n||Math.hypot(n.x-from.x,n.y-from.y)>230)break;B.zaps.push({a:[from.x,from.y-from.h/2],b:[n.x,n.y-n.h/2],t:0.15});damage(n,st.dmg*0.7*st.statusM,false,'zap');skip.push(n);from=n}}
    if(p.p-->0){}else gone=true}}
  if(gone)B.pr.splice(i,1)}
 // 环绕星
 B.orbA+=dt*3.2;const orbs=[];for(let i=0;i<st.orbit;i++){const a=B.orbA+i*6.283/st.orbit;orbs.push([c.x+Math.cos(a)*95,c.y-40+Math.sin(a)*60])}
 for(const [ox,oy2] of orbs)for(const e of B.en){if(e.spawn>0||e.hp<=0)continue;if(Math.hypot(ox-e.x,oy2-(e.y-e.h/2))<e.h*0.5+16&&(!e.orbCd||e.orbCd<=0)){e.orbCd=0.45;damage(e,st.dmg*0.7,false)}}
 // 敌人
 for(const e of B.en){if(e.hp<=0)continue;if(e.spawn>0){e.spawn-=dt;continue}e.hit=Math.max(0,e.hit-dt);e.orbCd=(e.orbCd||0)-dt;e.sq+=dt*8;
  if(e.poison>0){e.poison-=dt;e.pt=(e.pt||0)-dt;if(e.pt<=0){e.pt=0.5;damage(e,e.pdps*0.5,false,'poison')}if(e.hp<=0)continue}
  e.slow=Math.max(0,e.slow-dt);const sp=e.spd*(e.slow>0?0.6:1)*(B.endT>=0?0:1);
  if(e.boss)bossAI(e,dt,sp);else{let dx=c.x-e.x,dy=c.y-e.y;const d=Math.hypot(dx,dy)||1;let m=sp;if(e.elite){e.dash-=dt;if(e.dash<0.6&&e.dash>0)m=0;if(e.dash<=0){e.dash=3.2;e.dashT=0.35}if(e.dashT>0){e.dashT-=dt;m=sp*5}}e.x+=dx/d*m*dt;e.y+=dy/d*m*dt;
   for(const o of B.en){if(o===e||o.hp<=0)continue;const ox=e.x-o.x,oy3=e.y-o.y,od=Math.hypot(ox,oy3);const mn=(e.h+o.h)*0.35;if(od<mn&&od>0){e.x+=ox/od*(mn-od)*0.5;e.y+=oy3/od*(mn-od)*0.5}}
   if(d<e.h*0.45+26)hurt(e.dmg)}
  clampArena(e)}
 B.en=B.en.filter(e=>e.hp>0);
 // 拾取
 for(let i=B.pk.length-1;i>=0;i--){const p=B.pk[i];if(p.vy||p.z<0){p.vy+=900*dt;p.z+=p.vy*dt;p.x+=p.vx*dt;if(p.z>=0){p.z=0;p.vy=0;p.vx=0}}
  const d=Math.hypot(c.x-p.x,c.y-p.y);if(d<st.mag||p.auto){const k=(p.auto?900:500)*dt/(d||1);p.x+=(c.x-p.x)*Math.min(1,k);p.y+=(c.y-p.y)*Math.min(1,k)}
  if(d<34){B.pk.splice(i,1);if(p.k==='gold'){RUN.gold+=p.v;sfx('coin')}else{addLoot(p.g,1);sfx('pick');floatText(c.x,c.y-130,'+'+GOOD[p.g].n,'#fff',26)}}}
 // 绘制
 const ents=[];
 for(const e of B.en){ents.push({y:e.y,d:()=>drawEnemy(e)})}
 for(const p of B.pk){ents.push({y:p.y,d:()=>{shadow(p.x,p.y,12);if(p.k==='gold'){cx.fillStyle='#f4c542';cx.strokeStyle='#b47f12';cx.lineWidth=3;cx.beginPath();cx.ellipse(p.x,p.y-12+p.z,12,12,0,0,7);cx.fill();cx.stroke();cx.fillStyle='#fff6c0';cx.fillRect(p.x-3,p.y-18+p.z,4,8)}else{const im=gimg(p.g);if(im.width){const s=46/im.height;cx.drawImage(im,p.x-im.width*s/2,p.y-46+p.z,im.width*s,46)}}}})}
 const moving=Math.hypot(c.vx,c.vy)>30;const ci=IMG[c.shot>0?'cat_attack':moving?'cat_walk':'cat_idle'];
 ents.push({y:c.y,d:()=>{shadow(c.x,c.y,30);const bob=moving?Math.abs(Math.sin(B.t*12))*6:0;spr(ci,c.x,c.y-bob,96,c.face<0,c.inv>0&&!c.bub?(Math.floor(B.t*20)%2?0.4:1):1);
  if(c.sh||c.bub){cx.strokeStyle='rgba(120,210,255,.9)';cx.fillStyle='rgba(160,225,255,.22)';cx.lineWidth=4;cx.beginPath();cx.ellipse(c.x,c.y-48,62,66,0,0,7);cx.fill();cx.stroke()}}});
 ents.sort((a,b)=>a.y-b.y).forEach(e=>e.d());
 for(const [ox,oy2] of orbs)star(ox,oy2,14,'#ffd34d');
 for(const p of B.pr)star(p.x,p.y,11,'#fff27a');
 for(let i=B.zaps.length-1;i>=0;i--){const z=B.zaps[i];z.t-=dt;if(z.t<=0){B.zaps.splice(i,1);continue}cx.strokeStyle='#fff27a';cx.lineWidth=5;cx.beginPath();cx.moveTo(z.a[0],z.a[1]);const mx=(z.a[0]+z.b[0])/2+R(-20,20),my=(z.a[1]+z.b[1])/2+R(-20,20);cx.lineTo(mx,my);cx.lineTo(z.b[0],z.b[1]);cx.stroke()}
 if(B.ring){B.ring.t+=dt;const r=(B.ring.r||240)*Math.min(1,B.ring.t*4);cx.globalAlpha=Math.max(0,1-B.ring.t*2);cx.strokeStyle='#ffd34d';cx.lineWidth=10;cx.beginPath();cx.ellipse(B.ring.x,B.ring.y,r,r*0.6,0,0,7);cx.stroke();cx.globalAlpha=1;if(B.ring.t>0.5)B.ring=null}
 if(B.slam){const s=B.slam;cx.globalAlpha=0.35+0.25*Math.sin(B.t*20);cx.fillStyle='#ef5b6c';cx.beginPath();cx.ellipse(s.x,s.y,150,90,0,0,7);cx.fill();cx.globalAlpha=1}
 if(B.joy){cx.globalAlpha=0.35;cx.strokeStyle='#fff';cx.lineWidth=6;cx.beginPath();cx.arc(B.joy.ox,B.joy.oy,80,0,7);cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.arc(B.joy.x,B.joy.y,34,0,7);cx.fill();cx.globalAlpha=1}
 // UI 刷新
 BUI.hp.firstChild.style.width=(RUN.hp/RUN.maxhp*100)+'%';BUI.hp.lastChild.textContent=Math.ceil(RUN.hp)+' / '+RUN.maxhp;BUI.g.textContent=RUN.gold;
 if(B.boss)BUI.boss.querySelector('.hpb b').style.width=Math.max(0,B.boss.hp/B.boss.max*100)+'%';
 skUI(BUI.sk1,B.nova,st.novaCd);skUI(BUI.sk2,B.guard,14);
 if(B.endT>=0){B.endT+=dt;if(B.endT>(B.win?1.1:0.9)&&!B.ended){B.ended=1;B.win?roomWin():deathScreen()}}}
function skUI(b,cd,max){b.querySelector('.cdm').style.background=cd>0?'conic-gradient(rgba(79,64,34,.55) '+(cd/max*360)+'deg,transparent 0)':'none';b.querySelector('.cdt').textContent=cd>0?Math.ceil(cd):''}
function star(x,y,r,c){cx.fillStyle=c;cx.strokeStyle='#b47f12';cx.lineWidth=2.5;cx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.45:r;cx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}cx.closePath();cx.fill();cx.stroke()}
function drawEnemy(e){if(e.spawn>0){cx.globalAlpha=0.6;cx.fillStyle='#fff';cx.beginPath();const sk=clamp(1-e.spawn,0.05,1);cx.ellipse(e.x,e.y,30*sk,12*sk,0,0,7);cx.fill();cx.globalAlpha=1;return}
 const sq=Math.sin(e.sq)*0.06;shadow(e.x,e.y,e.h*0.42);
 if(e.elite){cx.strokeStyle='rgba(239,91,108,'+(0.5+0.3*Math.sin(B.t*8))+')';cx.lineWidth=6;cx.beginPath();cx.ellipse(e.x,e.y,e.h*0.6,e.h*0.22,0,0,7);cx.stroke()}
 const im=IMG[e.boss?'boss':e.type];spr(im,e.x,e.y,e.h,false,null,1+sq+(e.hit>0?0.12:0),1-sq-(e.hit>0?0.1:0));
 if(e.hit>0){cx.globalAlpha=e.hit*4;cx.fillStyle='#fff';cx.beginPath();cx.ellipse(e.x,e.y-e.h*0.4,e.h*0.35,e.h*0.3,0,0,7);cx.fill();cx.globalAlpha=1}
 if(e.slow>0){cx.globalAlpha=0.35;cx.fillStyle='#8fd8ff';cx.beginPath();cx.ellipse(e.x,e.y-e.h*0.35,e.h*0.42,e.h*0.36,0,0,7);cx.fill();cx.globalAlpha=1}
 if(e.poison>0&&Math.random()<0.1)parts.push({x:e.x+R(-15,15),y:e.y-e.h*0.6,vx:0,vy:-60,life:0.5,c:'#9be36b',r:5});
 if(e.elite){cx.fillStyle='#ef5b6c';cx.beginPath();cx.moveTo(e.x-24,e.y-e.h*0.86);cx.lineTo(e.x-14,e.y-e.h*1.05);cx.lineTo(e.x-6,e.y-e.h*0.88);cx.moveTo(e.x+24,e.y-e.h*0.86);cx.lineTo(e.x+14,e.y-e.h*1.05);cx.lineTo(e.x+6,e.y-e.h*0.88);cx.fill()}
 if(!e.boss&&!e.elite&&e.hp<e.max){cx.fillStyle='rgba(79,64,34,.6)';cx.fillRect(e.x-26,e.y-e.h-14,52,8);cx.fillStyle='#ef5b6c';cx.fillRect(e.x-25,e.y-e.h-13,50*e.hp/e.max,6)}}
function bossAI(e,dt,sp){const c=B.cat;e.act-=dt;if(B.endT>=0)return;
 if(e.state==='chase'){const dx=c.x-e.x,dy=c.y-e.y,d=Math.hypot(dx,dy)||1;e.x+=dx/d*sp*dt;e.y+=dy/d*sp*dt;if(d<70)hurt(e.dmg);
  if(e.act<=0){const half=e.hp<e.max*0.5;if(Math.random()<0.5){e.state='windup';e.act=0.9;B.slam={x:c.x,y:c.y}}else{for(let i=0;i<(half?4:3);i++){const a=i*2.1+R(0,1);B.en.push({type:pick(['slime_green','slime_blue']),x:e.x+Math.cos(a)*90,y:e.y+Math.sin(a)*50,hp:20*RUN.bm.hp,max:20*RUN.bm.hp,spd:70,dmg:7,h:56,spawn:0.5,slow:0,poison:0,hit:0,sq:0})}floatText(e.x,e.y-210,'召唤！','#d6b0ff',34);e.act=half?2.6:3.6}}}
 else if(e.state==='windup'){e.sq+=dt*20;if(e.act<=0){e.x=B.slam.x;e.y=B.slam.y;clampArena(e);shake=14;hitstop=0.08;sfx('boss');burst(e.x,e.y,'#d6b0ff',24,400);const dx=(c.x-e.x)/150,dy=(c.y-e.y)/90;if(dx*dx+dy*dy<1)hurt(e.dmg*1.6);B.slam=null;e.state='chase';e.act=e.hp<e.max*0.5?2.4:3.4}}}
function roomWin(){const kind=B.kind;B=null;mode='map';ui.innerHTML='';
 if(kind==='boss'){endRun(true);return}
 if(RUN.first&&RUN.row===0)toast('漂亮！每次胜利都能选一张强化卡');
 cardChoice(kind==='elite'?18:0,kind==='elite'?'精英奖励 · 更高稀有度':'胜利！选择强化',afterRoom)}
function deathScreen(){const box=el('<div class="center"><img src="'+ic('cat_think')+'" style="height:160px"><p style="font-size:28px">黑猫体力耗尽了……<br>这局的战利品会保留带回家</p><div class="row"></div></div>');const row=box.lastChild;
 if(!RUN.revived){row.appendChild(adBtn('看广告 复活','revive',()=>{RUN.revived=1;RUN.hp=RUN.maxhp*0.6;m.remove();B.paused=false;lastT=now();B.endT=-1;B.ended=0;B.dead=false;B.cat.inv=2.5;B.cat.bub=2.5;for(const e of B.en){const d=Math.hypot(e.x-B.cat.x,e.y-B.cat.y);if(d<200){e.x+=(e.x-B.cat.x)/(d||1)*120;e.y+=(e.y-B.cat.y)/(d||1)*80}}banner('复活！')}))}
 const end=el('<button class="btn cream">结算回家</button>');end.onclick=()=>{m.remove();B=null;endRun(false)};row.appendChild(end);B.paused=true;const m=modal('冒险结束',box,{close:false});track('death',{row:RUN.row})}
// ---- 结算 ----
function endRun(win,retreat){mode='map';B=null;ui.innerHTML='';const gold=Math.round(RUN.gold*(retreat?0.5:1));const bonus=win?60+RUN.map.length*10:0;const xp=RUN.rooms*4+(win?20:0);
 if(win){S.stats.wins++;const bi=BIOMES.indexOf(RUN.bm);addLoot(lootRoll(bi>=2?3:2),1)}
 S.stats.best=Math.max(S.stats.best,RUN.row+1);
 const loot=Object.entries(RUN.loot);let mult=1,wheelUsed=false;
 const box=el('<div class="center"><img src="'+ic(win?'cat_happy':'cat_idle')+'" style="height:150px"><div style="font-size:30px;font-weight:900;color:'+(win?'#f0a91e':'#7a5a32')+'">'+(win?'冒险胜利！':retreat?'安全撤退':'冒险结束')+'</div><p class="note">到达第 '+(RUN.row+1)+' 层 · 击败 '+RUN.kills+' 只史莱姆 · 用时 '+Math.round((now()-RUN.t0)/60*10)/10+' 分钟</p><div class="loot" id="lt"></div><p style="font-size:28px">金币 <b id="lg"></b> · 经验 +'+xp+'</p><div class="row" id="lr"></div></div>');
 const drawL=()=>{box.querySelector('#lt').innerHTML=loot.length?loot.map(([g,n])=>'<div style="border-color:'+RARC[GOOD[g].r]+'"><img src="'+ic('g_'+g)+'"><i>x'+n*mult+'</i></div>').join(''):'<p class="note">这次没有捡到商品</p>';box.querySelector('#lg').textContent='+'+(gold+bonus)*mult};drawL();
 const row=box.querySelector('#lr');const take=el('<button class="btn">收下</button>');
 take.onclick=()=>{sfx('buy');for(const [g,n] of loot)addGood(g,n*mult);S.coins+=(gold+bonus)*mult;S.stats.earned+=(gold+bonus)*mult;addXP(xp);const wasFirst=!S.firstRunDone;S.firstRunDone=1;if(S.tut<4)S.tut=4;track('run_end',{win,row:RUN.row,kills:RUN.kills});RUN=null;save();m.remove();buildHome();if(wasFirst)toast('战利品已放进仓库')};
 const wb=adBtn('看广告 宝箱转盘','result_wheel',()=>{wb.remove();spinWheel(r=>{if(r==='x2'){mult=2;drawL()}else if(r==='gold'){RUN.gold+=100;box.querySelector('#lg').textContent='+'+(Math.round(RUN.gold*(retreat?0.5:1))+bonus)*mult}else{const g=lootRoll(2);RUN.loot[g]=(RUN.loot[g]||0)+1;loot.splice(0,loot.length,...Object.entries(RUN.loot));drawL()}})},'sm');
 row.append(wb,take);const m=modal(win?'胜利结算':'结算',box,{close:false});if(win){burst(360,400,'#ffd34d',40,500);sfx('lvl')}}
function spinWheel(cb){const opts=[['战利品 x2','x2','#ffd56b'],['+100 金币','gold','#ffe9b0'],['稀有商品','rare','#e7b8f5'],['战利品 x2','x2','#ffd56b'],['+100 金币','gold','#ffe9b0'],['稀有商品','rare','#e7b8f5']];
 const idx=RI(0,5);const seg=360/opts.length;const box=el('<div class="center"><div class="wptr"></div><div class="wheel" style="background:conic-gradient('+opts.map((o,i)=>o[2]+' '+(i*seg)+'deg '+((i+1)*seg)+'deg').join(',')+')">'+opts.map((o,i)=>'<span style="transform:rotate('+(i*seg+seg/2)+'deg) translateY(-130px)">'+o[0]+'</span>').join('')+'</div></div>');
 const m=modal('宝箱转盘',box,{close:false});const wh=box.querySelector('.wheel');requestAnimationFrame(()=>requestAnimationFrame(()=>{wh.style.transform='rotate('+(360*5+360-(idx*seg+seg/2))+'deg)'}));sfx('card');
 setTimeout(()=>{sfx('lvl');toast('转到：'+opts[idx][0]+'！');m.remove();cb(opts[idx][1])},3300)}

// ================= 启动 =================
loadAll().then(()=>{document.getElementById('loading').remove();document.body.style.background=skin().fill[0];
 if(S.lastSeenVersion!==VER){S.lastSeenVersion=VER}
 checkSkins();buildHome();checkOffline();save();requestAnimationFrame(frame)});
