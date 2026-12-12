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
const IMGS='bg_home bg_sunset bg_night bg_mushroom bg_ruins bg_crystal tile_mushroom tile_ruins tile_crystal'.split(' ').map(n=>[n,'jpg']).concat(('cat_idle cat_walk cat_attack cat_happy cat_think cat_greet boss slime_green slime_pink slime_blue boat_small boat_medium boat_luxury npc_rabbit npc_fox npc_bear npc_rich_pig npc_haggler_raccoon npc_collector_owl c_pulse ui_14 n_fight n_elite n_event n_shop n_rest n_boss s_nova s_shield c_poison c_frost c_chain c_pierce c_crit c_leech c_orbit c_bomb up_attack up_speed up_health up_defense up_magnet up_multi').split(' ').concat(GOODS.map(g=>'g_'+g.id)).map(n=>[n,'png']));
const IMG={};
function loadAll(){let done=0;const tot=IMGS.length;return Promise.all(IMGS.map(([n,e])=>new Promise(res=>{const i=new Image();i.onload=i.onerror=()=>{done++;document.getElementById('lprog').style.width=(done/tot*100)+'%';res()};i.src=A+n+'.'+e;IMG[n]=i})))}
const ic=n=>A+n+'.png';

// ===== 存档（版本化）=====
const KEY='bcs_save_v', VER=1;
function defState(){return {v:VER,coins:30,xp:0,lvl:1,inv:{},shelves:[],up:{shelf:0,sign:0,ad:0,boat:0,train:0},codex:{},ads:0,adDay:{d:'',n:0},skin:'day',tut:0,daily:{d:'',k:0},seedDay:'',set:{snd:1,mus:1,vib:1},stats:{runs:0,wins:0,kills:0,sold:0,earned:0,best:0},last:Date.now(),firstRunDone:0,cleared:[],bestT:[]}}
const MIGRATE={/* 1:s=>{...;s.v=2;return s} */};
function load(){try{let s=JSON.parse(localStorage.getItem(KEY));if(!s||typeof s.v!=='number')return defState();while(s.v<VER&&MIGRATE[s.v])s=MIGRATE[s.v](s);const d=defState();for(const k in d)if(s[k]===undefined)s[k]=d[k];for(const k in d.up)if(s.up[k]===undefined)s.up[k]=0;if(!s.cleared.length&&s.stats.wins>0)s.cleared=[1];return s}catch(e){return defState()}}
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
 try{if(mode==='battle'&&B)battleFrame(dt);else if(mode==='map'){cx.fillStyle=RUN?RUN.bm.fill[0]:'#a5e9fc';cx.fillRect(0,0,W,H)}else{homeFrame(dt);drawFx(dt)}}catch(err){console.error(err)}cx.restore();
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

// ================= 冒险：章节选择 =================
const chapOpen=i=>i===0||!!S.cleared[i-1];
const mmss=t=>{t=Math.max(0,Math.floor(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
function openBiome(){const box=el('<div class="list"></div>');
 BIOMES.forEach((bm,i)=>{const lock=!chapOpen(i);const best=S.bestT[i];const li=el('<div class="li"><img src="'+A+bm.bg+'.jpg" style="width:120px;height:120px;object-fit:cover;border-radius:16px'+(lock?';filter:grayscale(1)':'')+'"><div class="t"><b>第 '+(i+1)+' 章 · '+bm.n+'</b><br>'+(lock?'通关第 '+i+' 章解锁':(S.cleared[i]?'已通关 ✓ ':'')+(best?'最佳坚持 '+mmss(best):'坚持 8 分钟，打败首领'))+'</div></div>');
  const b=el('<button class="btn sm"'+(lock?' disabled':'')+'>'+(lock?'🔒':'出发')+'</button>');b.onclick=()=>{if(lock)return;sfx('click');m.remove();startRun(bm)};li.appendChild(b);box.appendChild(li)});
 const perks=[];if(S.up.train)perks.push('攻击/生命 +'+S.up.train*8+'%');if(S.up.sign)perks.push('金币 +'+S.up.sign*8+'%');if(S.up.boat)perks.push('开局'+(S.up.boat>1?'稀有':'普通')+'卡');
 box.appendChild(el('<p class="note center">店铺带来的冒险加成：'+(perks.length?perks.join('，'):'暂无（升级店铺获得）')+'</p>'));
 const m=modal('选择章节',box);if(S.tut===0){S.tut=1;save()}}
let RUN=null;
function startRun(bm){const first=!S.firstRunDone;const tr=S.up.train;
 RUN={bm,bi:BIOMES.indexOf(bm),first,dur:first?180:480,hp:120+tr*8,maxhp:120+tr*8,cards:{},gold:0,loot:{},kills:0,revived:0,picks:0,sincEpic:0,t0:now(),lv:1,xp:0,seed:RI(1,1e9)};
 if(S.up.boat){const pool=Object.keys(CARDS).filter(k=>CARDS[k].r===(S.up.boat>1?1:0));addCard(pick(pool))}
 S.stats.runs++;track('run_start',{bm:bm.id,first});save();startBattle()}
function addCard(k){RUN.cards[k]=(RUN.cards[k]||0)+1;if(k==='hp'){RUN.maxhp+=25;RUN.hp=Math.min(RUN.maxhp,RUN.hp+25)}if(B)B.st=stats()}
function tagCount(t){let n=0;for(const k in RUN.cards)if(CARDS[k].tag===t)n+=RUN.cards[k];return n}
const setLv=t=>{const n=tagCount(t);return n>=5?2:n>=3?1:0};
function cardsRow(){let h='<div class="ups">';for(const k in RUN.cards){const c=CARDS[k];h+='<div class="up" style="border-color:'+RARC[c.r]+'"><img src="'+ic(c.ic)+'"><i>'+RUN.cards[k]+'</i></div>'}h+='</div><div class="tagrow">';for(const t in TAGS){const n=tagCount(t);if(n)h+='<span class="tagc '+(n>=3?'on':'')+'" style="background:'+TAGS[t].c+'">'+TAGS[t].n+' '+n+(n<3?'/3':n<5?'/5':'')+'</span>'}return h+'</div>'}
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
// ================= 战斗：无尽地图 · 限时生存 =================
function stats(){const c=k=>RUN.cards[k]||0;const tr=S.up.train;
 return {dmg:12*(1+0.08*tr)*(1+0.25*c('atk')+0.6*c('king'))*(setLv('claw')>=2?1.5:1),rate:1.7*(1+0.2*c('spd'))*(setLv('claw')>=1?1.25:1),spd:260*(1+0.06*c('spd')),
  shots:1+c('multi')+c('king')+(setLv('star')>=1?1:0),pierce:c('pierce'),crit:0.05+0.12*c('crit'),critM:setLv('luck')>=1?3:2,poison:c('poison'),frost:c('frost'),chain:c('chain'),chainAll:setLv('magic')>=2,statusM:setLv('magic')>=1?2:1,
  leech:2*c('leech'),orbit:c('orbit')+(setLv('star')>=2?2:0),bomb:c('bomb'),shield:c('shield'),def:Math.min(0.7,0.12*c('def')+(setLv('guard')>=2?0.25:0)),mag:150*(1+0.6*c('mag')),goldM:(1+0.15*c('mag'))*(1+0.08*S.up.sign),dropM:setLv('luck')>=2?1.5:1,
  novaM:1+0.6*c('nova'),novaCd:9*(1-0.25*c('nova')),pulse:c('pulse')}}
const ENEMY={slime_green:{hp:12,spd:70,dmg:4,h:58,xp:1},slime_pink:{hp:26,spd:52,dmg:6,h:64,xp:2},slime_blue:{hp:9,spd:108,dmg:3,h:56,xp:1}};
// 每分钟：刷怪速度(只/秒)，绿/粉/蓝 权重
const WAVES=[[0.7,[1,0,0]],[1.0,[3,1,0]],[1.35,[2,1,1]],[1.8,[2,2,2]],[2.7,[1,2,2]],[3.3,[1,3,3]],[3.9,[1,3,4]],[4.5,[1,4,4]]];
const CAP=150, CAMY=0.52, TILE=384, CHUNK=360;
const PROPS={mushroom:'m_bigshroom m_brownshrooms m_fern m_flowers m_grass m_orangeshrooms m_rock m_stump',ruins:'r_arch r_block r_cloud r_column r_fallen r_lantern r_pillar r_pot r_rubble',crystal:'c2_aqua c2_boulder c2_geode c2_lantern c2_mossrock c2_pink c2_rock c2_trio'};
const DOTS={mushroom:['#fff6f0','#ffc2d6','#fff2a8'],ruins:['#9bc46a','#f7d7e2','#ffffff'],crystal:['#ffd1f0','#bdf2ff','#e9d6ff']};
const PIMG={};function pimg(n){if(!PIMG[n]){PIMG[n]=new Image();PIMG[n].src=ic(n)}return PIMG[n]}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const GROUND={mushroom:{patch:['#c6ec86','#86c75c','#e3f09a','#a9dc74'],path:['#efdcae','#b9925f'],pond:['#8fd8f0','#e2f8ff'],stone:'#e9e2cf'},
 ruins:{patch:['#fff0c8','#dcc28e','#bfe08a','#f3d9a8'],path:['#f2e2bd','#b9925f'],pond:['#bfe08a','#8fbf5a'],stone:'#efe4cc'},
 crystal:{patch:['#f1dcff','#c7a6f2','#c4f2e4','#ffd6ef'],path:['#e6d4fa','#9c7cc8'],pond:['#9ff0f0','#e8ffff'],stone:'#d9c8f2'}};
const BLOB={};function blob(c){if(!BLOB[c]){const o=document.createElement('canvas');o.width=o.height=128;const g=o.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,c);gr.addColorStop(0.6,c);gr.addColorStop(1,c+'00');g.fillStyle=gr;g.fillRect(0,0,128,128);BLOB[c]=o}return BLOB[c]}
function chunk(i,j){const k=i+','+j;let c=B.chunks.get(k);if(c)return c;const r=rng((RUN.seed^(i*73856093)^(j*19349663))>>>0);const id=RUN.bm.id,G=GROUND[id];const names=PROPS[id].split(' ');const X=()=>i*CHUNK+r()*CHUNK,Y=()=>j*CHUNK+r()*CHUNK;c={p:[],d:[],pa:[],st:[],po:null};
 const np=2+Math.floor(r()*3);for(let q=0;q<np;q++)c.pa.push({x:X(),y:Y(),rx:90+r()*130,ry:50+r()*70,c:G.patch[Math.floor(r()*4)],a:0.35+r()*0.3});
 if(r()<0.16){c.po={x:i*CHUNK+90+r()*180,y:j*CHUNK+90+r()*180,rx:60+r()*50,ry:30+r()*22}}
 if(r()<0.35){let x=X(),y=Y();const dx=r()*2-1,dy=(r()*2-1)*0.5;for(let q=0;q<6;q++){c.st.push({x,y,rx:15+r()*7,ry:8+r()*4});x+=dx*46+r()*10;y+=dy*46+r()*8}}
 const nc=2+Math.floor(r()*3);for(let q=0;q<nc;q++){const fx=X(),fy=Y(),col=DOTS[id][Math.floor(r()*3)];for(let z=0;z<7;z++)c.d.push({x:fx+(r()-0.5)*60,y:fy+(r()-0.5)*34,c:col,r:3+r()*3})}
 const n=2+Math.floor(r()*4);for(let q=0;q<n;q++){const x=X(),y=Y();if(Math.abs(x)<130&&Math.abs(y)<130)continue;if(c.po&&Math.abs(x-c.po.x)<c.po.rx+30&&Math.abs(y-c.po.y)<c.po.ry+40)continue;c.p.push({x,y,n:names[Math.floor(r()*names.length)],h:55+r()*60})}
 if(B.chunks.size>400)B.chunks.clear();B.chunks.set(k,c);return c}
function drawGround(ch,G){for(const a of ch.pa){cx.globalAlpha=a.a;cx.drawImage(blob(a.c),a.x-a.rx,a.y-a.ry,a.rx*2,a.ry*2)}cx.globalAlpha=1;
 if(ch.po){const o=ch.po;cx.fillStyle='rgba(79,64,34,.15)';cx.beginPath();cx.ellipse(o.x,o.y+6,o.rx+8,o.ry+6,0,0,7);cx.fill();cx.fillStyle=G.pond[1];cx.beginPath();cx.ellipse(o.x,o.y,o.rx+6,o.ry+5,0,0,7);cx.fill();cx.fillStyle=G.pond[0];cx.strokeStyle='#4f4022';cx.lineWidth=2;cx.beginPath();cx.ellipse(o.x,o.y,o.rx,o.ry,0,0,7);cx.fill();cx.stroke();cx.fillStyle='rgba(255,255,255,.55)';cx.beginPath();cx.ellipse(o.x-o.rx*0.35,o.y-o.ry*0.3,o.rx*0.3,o.ry*0.18,0,0,7);cx.fill()}
 cx.lineWidth=2;cx.strokeStyle='rgba(79,64,34,.55)';for(const t of ch.st){cx.fillStyle='rgba(79,64,34,.14)';cx.beginPath();cx.ellipse(t.x,t.y+3,t.rx,t.ry,0,0,7);cx.fill();cx.fillStyle=G.stone;cx.beginPath();cx.ellipse(t.x,t.y,t.rx,t.ry,0,0,7);cx.fill();cx.stroke()}
 for(const d of ch.d){cx.fillStyle=d.c;cx.beginPath();cx.arc(d.x,d.y,d.r,0,7);cx.fill()}cx.fillStyle='#fff6c0';for(const d of ch.d){cx.fillRect(d.x-1,d.y-1,2,2)}}
function startBattle(){mode='battle';ui.innerHTML='';homeUI=null;parts.length=0;floats.length=0;
 B={cat:{x:0,y:0,vx:0,vy:0,face:1,inv:0,atk:0,shot:0,sh:0,shT:8},cam:{x:0,y:0},en:[],pr:[],pk:[],free:[],zaps:[],chunks:new Map(),orbA:0,st:stats(),t:0,acc:0,paused:false,nova:0,guard:0,joy:null,boss:null,bossOn:false,arena:null,endT:-1,lvQ:0,pulseT:3,
  events:RUN.first?[[75,'elite'],[110,'swarm'],[60,'shrine']]:[[60,'shrine'],[120,'elite'],[150,'swarm'],[165,'shrine'],[210,'elite'],[240,'swarm'],[270,'shrine'],[330,'elite'],[360,'swarm'],[390,'shrine'],[420,'elite'],[450,'swarm']],tut:RUN.first};
 B.need=xpNeed2(1);buildBattleUI();banner('第 '+(RUN.bi+1)+' 章 · '+RUN.bm.n,'坚持 '+mmss(RUN.dur)+'，打败首领！')}
const xpNeed2=l=>Math.round(5+l*3+l*l*0.3);
let BUI={};
function buildBattleUI(){ui.innerHTML='';const t=safeT(),b=safeB();
 const top=el('<div class="bhud" style="top:'+(t+8)+'px"><div class="xpb"><b id="bxp"></b><span id="blv">Lv.1</span></div><div class="row" style="justify-content:space-between;flex-wrap:nowrap;margin-top:8px"><button class="ib" id="bp" style="font-size:34px;flex:none">❚❚</button><div class="timer" id="btime">00:00</div><div class="pill" style="flex:none"><img src="'+ic('slime_green')+'" style="height:40px"><span id="bk">0</span></div></div><div class="row" style="flex-wrap:nowrap;margin-top:8px;gap:10px"><div class="hpb" id="bhp" style="flex:1"><b></b><span></span></div><div class="pill" style="flex:none;height:52px"><img src="'+ic('g_coin_pouch')+'" style="height:40px"><span id="bg">0</span></div></div><div id="bcards"></div></div>');ui.appendChild(top);
 const boss=el('<div class="bossb" style="top:'+(t+250)+'px;display:none"><div class="nm" id="bbn"></div><div class="hpb"><b></b></div></div>');ui.appendChild(boss);
 const sk=el('<div class="skills" style="bottom:'+(b+36)+'px"><button class="sk" id="sk2"><img src="'+ic('s_shield')+'"><div class="cdm"></div><div class="cdt"></div></button><button class="sk" id="sk1"><img src="'+ic('s_nova')+'"><div class="cdm"></div><div class="cdt"></div></button></div>');ui.appendChild(sk);
 const lbl=el('<div class="pass" style="position:absolute;right:24px;bottom:'+(b+10)+'px;width:270px;display:flex;justify-content:space-around;font-size:20px;font-weight:900;color:#fff;text-shadow:0 2px 0 #4f4022"><span>护盾</span><span>星爆</span></div>');ui.appendChild(lbl);
 BUI={hp:top.querySelector('#bhp'),g:top.querySelector('#bg'),k:top.querySelector('#bk'),time:top.querySelector('#btime'),xp:top.querySelector('#bxp'),lv:top.querySelector('#blv'),cards:top.querySelector('#bcards'),boss,bn:boss.querySelector('#bbn'),sk1:sk.querySelector('#sk1'),sk2:sk.querySelector('#sk2'),last:{}};
 BUI.sk1.addEventListener('pointerdown',e=>{e.stopPropagation();useNova()});BUI.sk2.addEventListener('pointerdown',e=>{e.stopPropagation();useGuard()});
 top.querySelector('#bp').onclick=()=>pauseBattle();BUI.cards.innerHTML=cardsRow();
 if(B.tut){const h=el('<div class="tut" style="bottom:'+(b+200)+'px"><img src="'+ic('cat_greet')+'"><div class="say">按住屏幕拖动来移动，黑猫会自动攻击！<br>捡蓝色经验宝石升级选卡，坚持到最后打败首领～</div></div>');ui.appendChild(h);B.tutEl=h}}
function setTxt(k,el2,v){if(BUI.last[k]!==v){BUI.last[k]=v;el2.textContent=v}}
function pauseBattle(){if(!B||B.paused||B.endT>=0)return;B.paused=true;const box=el('<div class="list"></div>');const c=el('<button class="btn">继续战斗</button>');c.onclick=()=>{m.remove();B.paused=false;lastT=now()};
 const s=el('<button class="btn cream">设置</button>');s.onclick=()=>openSettings();const q=el('<button class="btn cream">撤退回家（金币减半）</button>');q.onclick=()=>{m.remove();endRun(false,true)};
 box.append(c,s,q,el('<div class="note center">'+cardsSummary()+'</div>'));const m=modal('暂停',box,{close:false})}
function cardsSummary(){const st=B.st;return '攻击 '+Math.round(st.dmg)+' · 攻速 '+st.rate.toFixed(1)+' · 子弹 '+st.shots+' · 暴击 '+Math.round(st.crit*100)+'%'}
function useNova(){if(!B||B.paused||B.nova>0||B.endT>=0)return;const st=B.st;B.nova=st.novaCd;sfx('nova');shake=8;hitstop=0.06;burst(B.cat.x,B.cat.y-40,'#ffd34d',26,500);B.ring={x:B.cat.x,y:B.cat.y-30,t:0,r:260};
 for(const e of B.en){const d=Math.hypot(e.x-B.cat.x,e.y-B.cat.y);if(d<260){damage(e,st.dmg*3*st.novaM,true);const k=(260-d)/260*70;e.x+=(e.x-B.cat.x)/(d||1)*k;e.y+=(e.y-B.cat.y)/(d||1)*k}}}
function useGuard(){if(!B||B.paused||B.guard>0||B.endT>=0)return;B.guard=14;B.cat.inv=2.5;B.cat.bub=2.5;sfx('pick')}
function toLocal(e){const r=stage.getBoundingClientRect();return [(e.clientX-r.left)/SC,(e.clientY-r.top)/SC]}
cv.addEventListener('pointerdown',e=>{if(mode!=='battle'||!B)return;const [x,y]=toLocal(e);B.joy={ox:x,oy:y,x,y,id:e.pointerId};if(B.tut){B.tut=false;B.tutEl&&B.tutEl.remove()}});
addEventListener('pointermove',e=>{if(B&&B.joy&&e.pointerId===B.joy.id){const [x,y]=toLocal(e);B.joy.x=x;B.joy.y=y}});
const endJoy=e=>{if(B&&B.joy&&e.pointerId===B.joy.id)B.joy=null};addEventListener('pointerup',endJoy);addEventListener('pointercancel',endJoy);
function inRing(o){const a=B.arena;if(!a)return;const dx=o.x-a.x,dy=(o.y-a.y)/0.62,d=Math.hypot(dx,dy);if(d>a.r){o.x=a.x+dx/d*a.r;o.y=a.y+dy/d*a.r*0.62}}
const minute=()=>Math.min(7,Math.floor(B.t/60*(RUN.first?480/RUN.dur*0.5:1)));
function hpScale(){return RUN.bm.hp*(1+0.15*B.t/60+0.09*(B.t/60)**2)*(RUN.first?0.55:1)}
function newEnemy(type,x,y,o){const E=ENEMY[type];const e=B.free.pop()||{};const hm=hpScale();
 Object.assign(e,{type,x,y,hp:E.hp*hm,max:E.hp*hm,spd:E.spd*R(.9,1.1)*(1+0.03*B.t/60),dmg:E.dmg*(1+0.05*B.t/60+0.03*(B.t/60)**2)*(RUN.first?0.6:1),h:E.h,xp:E.xp,elite:0,boss:0,spawn:0.35,slow:0,poison:0,pt:0,hit:0,sq:R(0,6),orbCd:0,dash:0,dashT:0,state:'',act:0});if(o)Object.assign(e,o);B.en.push(e);return e}
function spawnAround(n,type,radius){const c=B.cat;for(let i=0;i<n&&B.en.length<CAP;i++){const a=Math.random()*6.283,r=radius||Math.hypot(W,H)/2+60;newEnemy(type||mixType(),c.x+Math.cos(a)*r,c.y+Math.sin(a)*r*0.9)}}
function mixType(){const w=WAVES[minute()][1];return wpick(['slime_green','slime_pink','slime_blue'],k=>w[['slime_green','slime_pink','slime_blue'].indexOf(k)])}
function runEvent(kind){const c=B.cat;if(kind==='swarm'){const n=RUN.first?10:14+minute()*3,t=mixType();for(let i=0;i<n&&B.en.length<CAP;i++){const a=i/n*6.283;newEnemy(t,c.x+Math.cos(a)*460,c.y+Math.sin(a)*420)}banner('史莱姆包围！','冲出去！');sfx('boss')}
 else if(kind==='elite'){const a=Math.random()*6.283;const e=newEnemy(mixType(),c.x+Math.cos(a)*520,c.y+Math.sin(a)*480);e.elite=1;e.hp=e.max=e.max*7;e.h*=1.6;e.spd*=0.85;e.dmg*=1.0;e.dash=4;e.xp=12;B.boss=e;BUI.boss.style.display='';BUI.bn.textContent='精英 · 狂暴史莱姆';banner('精英出现！','打倒它掉落宝箱')}
 else if(kind==='shrine'){const a=Math.random()*6.283;B.pk.push({k:'shrine',x:c.x+Math.cos(a)*560,y:c.y+Math.sin(a)*500,vx:0,vy:0,z:0});toast('附近出现了许愿神龛 ✨')}}
function startBoss(){B.bossOn=true;const c=B.cat;for(const e of B.en){if(!e.boss&&!e.elite){burst(e.x,e.y-20,'#9be36b',3);B.pk.push({k:'xp',v:e.xp,x:e.x,y:e.y,vx:0,vy:0,z:0})}}B.en=B.en.filter(e=>e.elite);
 B.arena={x:c.x,y:c.y,r:380};const hp=1300*RUN.bm.hp*(RUN.first?0.4:1);B.boss=newEnemy('slime_green',c.x,c.y-260,{type:'boss',boss:1,hp,max:hp,spd:46,dmg:18*(RUN.first?0.6:1),h:190,state:'chase',act:3,xp:0});
 BUI.boss.style.display='';BUI.bn.textContent='首领 · 史莱姆大王';sfx('boss');banner('首领来袭！','史莱姆大王');shake=10}
function nearest(x,y,skip,maxd){let b=null,bd=(maxd||560)**2;for(const e of B.en){if(e.spawn>0||e.hp<=0||(skip&&skip.includes(e)))continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;b=e}}return b}
function damage(e,d,crit,src){if(e.hp<=0)return;e.hp-=d;e.hit=0.12;if(floats.length<40||crit)floatText(e.x+R(-14,14),e.y-e.h-10,Math.round(d)+(crit?'!':''),crit?'#ffd34d':src==='poison'?'#9be36b':src==='zap'?'#fff27a':'#fff',crit?46:30);if(crit)hitstop=Math.max(hitstop,0.03);if(e.hp<=0)kill(e)}
function drop(k,x,y,o){if(B.pk.length>260&&k==='xp'){const p=B.pk[Math.floor(Math.random()*B.pk.length)];if(p.k==='xp'){p.v+=o.v;return}}B.pk.push(Object.assign({k,x:x+R(-16,16),y:y+R(-10,10),vx:R(-90,90),vy:R(-240,-120),z:0},o))}
function kill(e){const st=B.st;RUN.kills++;S.stats.kills++;if(Math.random()<0.5||e.elite||e.boss)sfx('kill');burst(e.x,e.y-e.h/2,e.type==='slime_pink'?'#ff9ec0':e.type==='slime_blue'?'#7cc8ff':e.boss?'#b48cff':'#9be36b',e.boss?40:e.elite?20:6);
 if(st.leech)RUN.hp=Math.min(RUN.maxhp,RUN.hp+st.leech);
 if(st.bomb&&Math.random()<0.3*st.bomb){B.ring={x:e.x,y:e.y-20,t:0,r:110};for(const o of B.en)if(o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<110)damage(o,st.dmg*0.9,false);shake=Math.max(shake,3)}
 drop('xp',e.x,e.y,{v:e.xp});if(Math.random()<0.25)drop('gold',e.x,e.y,{v:Math.max(1,Math.round(RI(1,2)*st.goldM))});
 if(Math.random()<0.02*st.dropM)drop('good',e.x,e.y,{g:lootRoll(0)});if(Math.random()<0.008)drop('heart',e.x,e.y,{});if(Math.random()<0.004)drop('mag',e.x,e.y,{});
 if(e.elite){drop('chest',e.x,e.y,{});for(let i=0;i<10;i++)drop('gold',e.x,e.y,{v:2});hitstop=0.15;shake=12;if(B.boss===e){BUI.boss.style.display='none';B.boss=null}}
 if(e.boss){for(let i=0;i<20;i++)drop('gold',e.x,e.y,{v:3});for(let i=0;i<3;i++)drop('good',e.x,e.y,{g:lootRoll(2)});hitstop=0.2;shake=16;BUI.boss.style.display='none';B.boss=null;B.endT=0;B.win=true;for(const p of B.pk)p.auto=1;sfx('lvl')}}
function lootRoll(minR){const bi=RUN.bi;const pool=GOODS.filter(g=>g.b<=bi&&g.r>=minR&&(g.b===bi||Math.random()<0.4));return wpick(pool.length?pool:GOODS.filter(g=>g.b===bi),g=>[60,30,9,2.5][g.r]*(g.b===bi?1:0.5)).id}
function addLoot(g,n){RUN.loot[g]=(RUN.loot[g]||0)+n}
function hurt(d){const c=B.cat;if(c.inv>0||B.endT>=0)return;if(c.sh>0){c.sh=0;c.inv=0.6;floatText(c.x,c.y-110,'护盾!','#9fe0ff',32);sfx('pick');return}d*=1-B.st.def;RUN.hp-=d;c.inv=0.7;shake=5;hitstop=0.04;sfx('hurt');vib(40);floatText(c.x,c.y-110,'-'+Math.round(d),'#ff6b7a',36);
 if(RUN.hp<=0){if(RUN.cards.nine&&!RUN.nineUsed){RUN.nineUsed=1;RUN.hp=RUN.maxhp*0.5;c.inv=2;banner('九命猫！','复活了');return}RUN.hp=0;B.endT=0;B.dead=true}}
function gainXP(v){RUN.xp+=v;while(RUN.xp>=B.need){RUN.xp-=B.need;RUN.lv++;B.need=xpNeed2(RUN.lv);B.lvQ++}}
function openShrine(){B.paused=true;const box=el('<div class="center"><img src="'+ic('n_event')+'" style="height:130px"><p style="font-size:28px">神龛闪着微光：「选一份祝福吧」</p><div class="list"></div></div>');const l=box.lastChild;
 const a=el('<button class="btn">稀有强化卡（三选一）</button>');a.onclick=()=>{m.remove();cardChoice(22,'神龛的祝福',resume)};
 const h=el('<button class="btn cream">回复 50% 生命</button>');h.onclick=()=>{RUN.hp=Math.min(RUN.maxhp,RUN.hp+RUN.maxhp*0.5);sfx('pick');m.remove();resume()};l.append(a,h);const m=modal('许愿神龛',box,{close:false});track('shrine',{})}
function resume(){if(B){B.paused=false;lastT=now();BUI.cards.innerHTML=cardsRow()}}
function battleFrame(dt){if(B.paused)dt=0;const st=B.st,c=B.cat;
 // 计时 / 事件 / 刷怪
 if(B.endT<0&&!B.tut&&dt>0){if(!B.bossOn){B.t+=dt;while(B.events.length&&B.t>=B.events[0][0])runEvent(B.events.shift()[1]);
   const rate=WAVES[minute()][0]*(RUN.first?0.75:1);B.acc+=rate*dt;while(B.acc>=1){B.acc--;if(B.en.length<CAP)spawnAround(1)}
   if(B.t>=RUN.dur)startBoss()}}
 if(B.lvQ>0&&!B.paused&&B.endT<0&&!ui.querySelector('.mask')){B.paused=true;sfx('lvl');burst(c.x,c.y-50,'#7fd4ff',20,300);cardChoice(0,'升级！Lv.'+(RUN.lv-B.lvQ+1),()=>{B.lvQ--;if(setLv('guard')>=1)RUN.hp=Math.min(RUN.maxhp,RUN.hp+RUN.maxhp*0.1);resume()})}
 // 移动 + 镜头（死区 + 平滑）
 if(B.joy&&B.endT<0&&dt>0){let dx=B.joy.x-B.joy.ox,dy=B.joy.y-B.joy.oy;const d=Math.hypot(dx,dy);if(d>80){B.joy.ox=B.joy.x-dx/d*80;B.joy.oy=B.joy.y-dy/d*80}const k=Math.min(1,d/50);if(d>6){c.vx=dx/d*st.spd*k;c.vy=dy/d*st.spd*k;if(Math.abs(dx)>4)c.face=dx>0?1:-1}else c.vx=c.vy=0}else{c.vx*=0.7;c.vy*=0.7}
 c.x+=c.vx*dt;c.y+=c.vy*dt;inRing(c);
 const cam=B.cam,dzx=50,dzy=70;let tx=cam.x,ty=cam.y;if(c.x-cam.x>dzx)tx=c.x-dzx;if(c.x-cam.x<-dzx)tx=c.x+dzx;if(c.y-cam.y>dzy)ty=c.y-dzy;if(c.y-cam.y<-dzy)ty=c.y+dzy;const sm=1-Math.exp(-7*(dt||0.016));cam.x+=(tx-cam.x)*sm;cam.y+=(ty-cam.y)*sm;
 c.inv=Math.max(0,c.inv-dt);c.bub=Math.max(0,(c.bub||0)-dt);if(B.endT<0)RUN.hp=Math.min(RUN.maxhp,RUN.hp+0.6*dt);B.nova=Math.max(0,B.nova-dt);B.guard=Math.max(0,B.guard-dt);
 if(st.shield){c.shT-=dt;if(c.shT<=0&&!c.sh){c.sh=1;c.shT=8/st.shield}}
 // 震荡波
 if(st.pulse&&B.endT<0){B.pulseT-=dt;if(B.pulseT<=0){B.pulseT=3;const r=150+20*st.pulse;B.ring={x:c.x,y:c.y-30,t:0,r,c:'#9fe0ff'};for(const e of B.en)if(e.spawn<=0&&Math.hypot(e.x-c.x,(e.y-c.y)/0.7)<r)damage(e,st.dmg*0.8*st.pulse,false)}}
 // 射击
 c.atk-=dt;c.shot=Math.max(0,c.shot-dt);if(c.atk<=0&&B.endT<0&&dt>0){const tg=nearest(c.x,c.y);if(tg){c.atk=1/st.rate;c.shot=0.15;sfx('shoot');const base=Math.atan2(tg.y-tg.h/2-(c.y-50),tg.x-c.x);c.face=tg.x>c.x?1:-1;
   for(let i=0;i<st.shots;i++){const a=base+(i-(st.shots-1)/2)*0.16;const p=B.prFree&&B.prFree.pop()||{};p.x=c.x;p.y=c.y-50;p.vx=Math.cos(a)*740;p.vy=Math.sin(a)*740;p.life=1;p.p=st.pierce;p.hit=p.hit||[];p.hit.length=0;B.pr.push(p)}}}
 // 子弹（原地压缩数组，避免 GC）
 B.prFree=B.prFree||[];let j=0;for(let i=0;i<B.pr.length;i++){const p=B.pr[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;let gone=p.life<=0;
  if(!gone)for(const e of B.en){if(e.spawn>0||e.hp<=0||p.hit.includes(e))continue;if(Math.abs(p.x-e.x)<e.h*0.5&&Math.abs(p.y-(e.y-e.h*0.45))<e.h*0.5){p.hit.push(e);const cr=Math.random()<st.crit;let d=st.dmg*(cr?st.critM:1);
    if(st.frost&&e.slow>0)d*=1+0.15*st.statusM;damage(e,d,cr);if(Math.random()<0.4)sfx('hit');if(!e.boss){e.x+=p.vx*0.012;e.y+=p.vy*0.012}
    if(st.poison){e.poison=3;e.pdps=st.dmg*0.25*st.poison*st.statusM}if(st.frost)e.slow=1.2+0.3*st.frost;
    if(st.chain&&(st.chainAll||Math.random()<0.25*st.chain)){let from=e;const skip=[e];for(let q=0;q<1+Math.floor(st.chain/2);q++){const n=nearest(from.x,from.y,skip,230);if(!n)break;B.zaps.push({a:[from.x,from.y-from.h/2],b:[n.x,n.y-n.h/2],t:0.15});damage(n,st.dmg*0.7*st.statusM,false,'zap');skip.push(n);from=n}}
    if(p.p-->0){}else{gone=true;break}}}
  if(gone)B.prFree.push(p);else B.pr[j++]=p}B.pr.length=j;
 // 环绕星
 B.orbA+=dt*3.2;const orbs=[];for(let i=0;i<st.orbit;i++){const a=B.orbA+i*6.283/st.orbit;orbs.push([c.x+Math.cos(a)*100,c.y-40+Math.sin(a)*66])}
 if(orbs.length)for(const e of B.en){if(e.spawn>0||e.hp<=0||e.orbCd>0)continue;for(const [ox,oy2] of orbs)if(Math.abs(ox-e.x)<e.h*0.5+16&&Math.abs(oy2-(e.y-e.h/2))<e.h*0.5+16){e.orbCd=0.45;damage(e,st.dmg*0.7,false);break}}
 // 敌人
 const far2=(Math.hypot(W,H)*0.9)**2;
 for(const e of B.en){if(e.hp<=0)continue;if(e.spawn>0){e.spawn-=dt;continue}e.hit=Math.max(0,e.hit-dt);e.orbCd-=dt;e.sq+=dt*8;
  if(e.poison>0){e.poison-=dt;e.pt-=dt;if(e.pt<=0){e.pt=0.5;damage(e,e.pdps*0.5,false,'poison')}if(e.hp<=0)continue}
  e.slow=Math.max(0,e.slow-dt);const sp=e.spd*(e.slow>0?0.6:1)*(B.endT>=0?0:1);
  if(e.boss){bossAI(e,dt,sp);inRing(e);continue}
  let dx=c.x-e.x,dy=c.y-e.y;const d2=dx*dx+dy*dy;if(d2>far2&&!e.elite){const a=Math.random()*6.283,r=Math.hypot(W,H)/2+60;e.x=c.x+Math.cos(a)*r;e.y=c.y+Math.sin(a)*r*0.9;continue}// 跟丢的怪重新从镜头外刷出
  const d=Math.sqrt(d2)||1;let m=sp;if(e.elite){e.dash-=dt;if(e.dash<0.6&&e.dash>0)m=0;if(e.dash<=0){e.dash=4;e.dashT=0.3}if(e.dashT>0){e.dashT-=dt;m=sp*5}}e.x+=dx/d*m*dt;e.y+=dy/d*m*dt;
  if(d<400)for(const o of B.en){if(o===e||o.hp<=0)continue;const ox=e.x-o.x;if(ox>60||ox<-60)continue;const oy3=e.y-o.y;if(oy3>60||oy3<-60)continue;const od=Math.hypot(ox,oy3);const mn=(e.h+o.h)*0.33;if(od<mn&&od>0){e.x+=ox/od*(mn-od)*0.5;e.y+=oy3/od*(mn-od)*0.5}}
  if(B.arena)inRing(e);if(d<e.h*0.45+26){const hit=c.inv<=0;hurt(e.dmg);if(hit){const kb=e.elite?150:40;e.x-=dx/d*kb;e.y-=dy/d*kb;e.dashT=0}}}
 let k2=0;for(let i=0;i<B.en.length;i++){const e=B.en[i];if(e.hp>0)B.en[k2++]=e;else B.free.push(e)}B.en.length=k2;
 // 拾取
 k2=0;for(let i=0;i<B.pk.length;i++){const p=B.pk[i];let keep=true;if(p.vy||p.z<0){p.vy+=900*dt;p.z+=p.vy*dt;p.x+=p.vx*dt;if(p.z>=0){p.z=0;p.vy=0;p.vx=0}}
  const dx=c.x-p.x,dy=c.y-p.y,d=Math.hypot(dx,dy);const pull=p.k!=='shrine'&&p.k!=='chest'&&(d<st.mag||p.auto);if(pull){const kk=Math.min(1,(p.auto?950:520)*dt/(d||1));p.x+=dx*kk;p.y+=dy*kk}else if(p.k==='xp'&&d<st.mag*3){const kk=Math.min(1,110*dt/(d||1));p.x+=dx*kk;p.y+=dy*kk}
  if(d<40&&dt>0){keep=false;if(p.k==='xp'){gainXP(p.v);if(Math.random()<0.3)sfx('pick')}else if(p.k==='gold'){RUN.gold+=p.v;if(Math.random()<0.5)sfx('coin')}else if(p.k==='good'){addLoot(p.g,1);sfx('pick');floatText(c.x,c.y-130,'+'+GOOD[p.g].n,'#fff',26)}
   else if(p.k==='heart'){RUN.hp=Math.min(RUN.maxhp,RUN.hp+25);floatText(c.x,c.y-130,'+25','#7be37b',32);sfx('pick')}else if(p.k==='mag'){for(const q of B.pk)if(q.k==='xp'||q.k==='gold')q.auto=1;floatText(c.x,c.y-130,'全屏吸取!','#fff',30);sfx('nova')}
   else if(p.k==='chest'){const n=RI(1,2);for(let q=0;q<n;q++){const g=lootRoll(Math.random()<0.5?1:0);addLoot(g,1);floatText(c.x,c.y-130-q*36,'+'+GOOD[g].n,'#ffd34d',30)}RUN.gold+=20;sfx('buy');burst(c.x,c.y-40,'#ffd34d',20)}
   else if(p.k==='shrine'){openShrine()}}
  if(keep)B.pk[k2++]=p}B.pk.length=k2;
 // ===== 绘制（世界坐标）=====
 cx.save();const ox=Math.round(W/2-cam.x),oy=Math.round(H*CAMY-cam.y);cx.translate(ox,oy);
 const L=cam.x-W/2,T=cam.y-H*CAMY,tile=IMG['tile_'+RUN.bm.id];
 if(tile&&tile.width){for(let x=Math.floor(L/TILE)*TILE;x<L+W;x+=TILE)for(let y=Math.floor(T/TILE)*TILE;y<T+H;y+=TILE)cx.drawImage(tile,x,y,TILE+1,TILE+1)}else{cx.fillStyle=RUN.bm.fill[0];cx.fillRect(L,T,W,H)}
 const ents=[];
 for(let i=Math.floor(L/CHUNK)-1;i<=Math.floor((L+W)/CHUNK);i++)for(let jj=Math.floor(T/CHUNK)-1;jj<=Math.floor((T+H)/CHUNK)+1;jj++){const ch=chunk(i,jj);drawGround(ch,GROUND[RUN.bm.id]);
  for(const p of ch.p){if(p.x<L-150||p.x>L+W+150||p.y<T-40||p.y>T+H+200)continue;ents.push({y:p.y,d:()=>{const near=p.y>c.y&&p.y-c.y<p.h&&Math.abs(p.x-c.x)<70;shadow(p.x,p.y-4,p.h*0.38);spr(pimg(p.n),p.x,p.y,p.h,false,near?0.5:1)}})}}
 if(B.arena){const a=B.arena;cx.save();cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=10;cx.setLineDash([26,18]);cx.lineDashOffset=-B.t*40;cx.beginPath();cx.ellipse(a.x,a.y,a.r,a.r*0.62,0,0,7);cx.stroke();cx.setLineDash([]);cx.strokeStyle='rgba(183,122,129,.6)';cx.lineWidth=4;cx.beginPath();cx.ellipse(a.x,a.y,a.r+10,a.r*0.62+8,0,0,7);cx.stroke();cx.restore()}
 for(const e of B.en){if(e.x<L-120||e.x>L+W+120||e.y<T-40||e.y>T+H+220)continue;ents.push({y:e.y,d:()=>drawEnemy(e)})}
 for(const p of B.pk){if(p.x<L-40||p.x>L+W+40||p.y<T-40||p.y>T+H+40)continue;ents.push({y:p.y,d:()=>drawPk(p)})}
 const moving=Math.hypot(c.vx,c.vy)>30;const ci=IMG[c.shot>0?'cat_attack':moving?'cat_walk':'cat_idle'];
 ents.push({y:c.y,d:()=>{shadow(c.x,c.y,30);const bob=moving?Math.abs(Math.sin(now()*12))*6:0;spr(ci,c.x,c.y-bob,96,c.face<0,c.inv>0&&!c.bub?(Math.floor(now()*20)%2?0.4:1):1);
  if(c.sh||c.bub){cx.strokeStyle='rgba(120,210,255,.9)';cx.fillStyle='rgba(160,225,255,.22)';cx.lineWidth=4;cx.beginPath();cx.ellipse(c.x,c.y-48,62,66,0,0,7);cx.fill();cx.stroke()}
  cx.fillStyle='rgba(79,64,34,.55)';cx.fillRect(c.x-34,c.y+12,68,9);cx.fillStyle='#ef5b6c';cx.fillRect(c.x-33,c.y+13,66*Math.max(0,RUN.hp/RUN.maxhp),7)}});
 ents.sort((a,b)=>a.y-b.y);for(const e of ents)e.d();
 for(const [x,y] of orbs)star(x,y,14,'#ffd34d');
 for(const p of B.pr)star(p.x,p.y,11,'#fff27a');
 for(let i=B.zaps.length-1;i>=0;i--){const z=B.zaps[i];z.t-=dt;if(z.t<=0){B.zaps.splice(i,1);continue}cx.strokeStyle='#fff27a';cx.lineWidth=5;cx.beginPath();cx.moveTo(z.a[0],z.a[1]);cx.lineTo((z.a[0]+z.b[0])/2+R(-20,20),(z.a[1]+z.b[1])/2+R(-20,20));cx.lineTo(z.b[0],z.b[1]);cx.stroke()}
 if(B.ring){B.ring.t+=dt;const r=B.ring.r*Math.min(1,B.ring.t*4);cx.globalAlpha=Math.max(0,1-B.ring.t*2);cx.strokeStyle=B.ring.c||'#ffd34d';cx.lineWidth=10;cx.beginPath();cx.ellipse(B.ring.x,B.ring.y,r,r*0.6,0,0,7);cx.stroke();cx.globalAlpha=1;if(B.ring.t>0.5)B.ring=null}
 if(B.slam){const s=B.slam;cx.globalAlpha=0.35+0.25*Math.sin(now()*20);cx.fillStyle='#ef5b6c';cx.beginPath();cx.ellipse(s.x,s.y,150,90,0,0,7);cx.fill();cx.globalAlpha=1}
 drawFx(dt);cx.restore();
 // 屏幕坐标：神龛/宝箱/精英 指示箭头、摇杆
 for(const p of B.pk)if(p.k==='shrine'||p.k==='chest')edgeArrow(p.x+ox,p.y+oy,p.k==='shrine'?'#c497ff':'#ffd34d');
 if(B.boss&&B.boss.elite)edgeArrow(B.boss.x+ox,B.boss.y+oy,'#ef5b6c');
 if(B.joy){cx.globalAlpha=0.35;cx.strokeStyle='#fff';cx.lineWidth=6;cx.beginPath();cx.arc(B.joy.ox,B.joy.oy,80,0,7);cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.arc(B.joy.x,B.joy.y,34,0,7);cx.fill();cx.globalAlpha=1}
 // HUD
 BUI.hp.firstChild.style.width=(RUN.hp/RUN.maxhp*100)+'%';setTxt('hp',BUI.hp.lastChild,Math.ceil(RUN.hp)+' / '+RUN.maxhp);setTxt('g',BUI.g,RUN.gold);setTxt('k',BUI.k,RUN.kills);
 setTxt('t',BUI.time,B.bossOn?'首领战':mmss(RUN.dur-B.t));BUI.xp.style.width=(RUN.xp/B.need*100)+'%';setTxt('lv',BUI.lv,'Lv.'+RUN.lv);
 if(B.boss)BUI.boss.querySelector('.hpb b').style.width=Math.max(0,B.boss.hp/B.boss.max*100)+'%';
 skUI(BUI.sk1,B.nova,st.novaCd);skUI(BUI.sk2,B.guard,14);
 if(B.endT>=0){B.endT+=dt||0.016;if(B.endT>(B.win?1.4:0.9)&&!B.ended){B.ended=1;B.win?endRun(true):deathScreen()}}}
function edgeArrow(x,y,col){const m=60,t=safeT()+260,b=H-safeB()-200;if(x>m&&x<W-m&&y>t&&y<b)return;const cxp=W/2,cyp=H/2;const a=Math.atan2(y-cyp,x-cxp);const px=clamp(x,m,W-m),py=clamp(y,t,b);cx.save();cx.translate(px,py);cx.rotate(a);cx.fillStyle=col;cx.strokeStyle='#4f4022';cx.lineWidth=3;cx.beginPath();cx.moveTo(26,0);cx.lineTo(-14,-18);cx.lineTo(-6,0);cx.lineTo(-14,18);cx.closePath();cx.fill();cx.stroke();cx.restore()}
function drawPk(p){const y=p.y+p.z;if(p.k==='xp'){const s=p.v>=10?13:p.v>=3?10:8;cx.fillStyle=p.v>=10?'#ff9ec0':'#7fd4ff';cx.strokeStyle='#3d6f9c';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(p.x,y-s*2);cx.lineTo(p.x+s,y-s);cx.lineTo(p.x,y);cx.lineTo(p.x-s,y-s);cx.closePath();cx.fill();cx.stroke();return}
 shadow(p.x,p.y,12);if(p.k==='gold'){cx.fillStyle='#f4c542';cx.strokeStyle='#b47f12';cx.lineWidth=3;cx.beginPath();cx.ellipse(p.x,y-12,11,11,0,0,7);cx.fill();cx.stroke();return}
 const im=p.k==='good'?gimg(p.g):p.k==='heart'?pimg('up_health'):p.k==='mag'?pimg('up_magnet'):p.k==='chest'?pimg('ui_14'):pimg('n_event');const h=p.k==='shrine'?110:p.k==='chest'?80:48;
 if(p.k==='shrine'||p.k==='chest'){cx.globalAlpha=0.35+0.2*Math.sin(now()*4);cx.fillStyle=p.k==='shrine'?'#c497ff':'#ffd34d';cx.beginPath();cx.ellipse(p.x,p.y,70,26,0,0,7);cx.fill();cx.globalAlpha=1}
 if(im.width){const s=h/im.height;cx.drawImage(im,p.x-im.width*s/2,y-h-(p.k==='shrine'?Math.sin(now()*3)*6:0),im.width*s,h)}}
function skUI(b,cd,max){const k=Math.ceil(cd);if(b._k===k&&k!==0)return;b._k=k;b.querySelector('.cdm').style.background=cd>0?'conic-gradient(rgba(79,64,34,.55) '+(cd/max*360)+'deg,transparent 0)':'none';b.querySelector('.cdt').textContent=cd>0?k:''}
function star(x,y,r,c){cx.fillStyle=c;cx.strokeStyle='#b47f12';cx.lineWidth=2.5;cx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.45:r;cx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}cx.closePath();cx.fill();cx.stroke()}
function drawEnemy(e){if(e.spawn>0){cx.globalAlpha=0.6;cx.fillStyle='#fff';cx.beginPath();const sk=clamp(1-e.spawn/0.35,0.05,1);cx.ellipse(e.x,e.y,30*sk,12*sk,0,0,7);cx.fill();cx.globalAlpha=1;return}
 const sq=Math.sin(e.sq)*0.06;shadow(e.x,e.y,e.h*0.42);
 if(e.elite){cx.strokeStyle='rgba(239,91,108,'+(0.5+0.3*Math.sin(now()*8))+')';cx.lineWidth=6;cx.beginPath();cx.ellipse(e.x,e.y,e.h*0.6,e.h*0.22,0,0,7);cx.stroke()}
 spr(IMG[e.boss?'boss':e.type],e.x,e.y,e.h,false,null,1+sq+(e.hit>0?0.12:0),1-sq-(e.hit>0?0.1:0));
 if(e.hit>0){cx.globalAlpha=e.hit*4;cx.fillStyle='#fff';cx.beginPath();cx.ellipse(e.x,e.y-e.h*0.4,e.h*0.35,e.h*0.3,0,0,7);cx.fill();cx.globalAlpha=1}
 if(e.slow>0){cx.globalAlpha=0.35;cx.fillStyle='#8fd8ff';cx.beginPath();cx.ellipse(e.x,e.y-e.h*0.35,e.h*0.42,e.h*0.36,0,0,7);cx.fill();cx.globalAlpha=1}
 if(e.poison>0&&Math.random()<0.06&&parts.length<120)parts.push({x:e.x+R(-15,15),y:e.y-e.h*0.6,vx:0,vy:-60,life:0.5,c:'#9be36b',r:5});
 if(e.elite){cx.fillStyle='#ef5b6c';cx.beginPath();cx.moveTo(e.x-24,e.y-e.h*0.86);cx.lineTo(e.x-14,e.y-e.h*1.05);cx.lineTo(e.x-6,e.y-e.h*0.88);cx.moveTo(e.x+24,e.y-e.h*0.86);cx.lineTo(e.x+14,e.y-e.h*1.05);cx.lineTo(e.x+6,e.y-e.h*0.88);cx.fill()}
 if(!e.boss&&!e.elite&&e.hp<e.max){cx.fillStyle='rgba(79,64,34,.6)';cx.fillRect(e.x-26,e.y-e.h-14,52,8);cx.fillStyle='#ef5b6c';cx.fillRect(e.x-25,e.y-e.h-13,50*e.hp/e.max,6)}}
function bossAI(e,dt,sp){const c=B.cat;e.act-=dt;if(B.endT>=0)return;
 if(e.state==='chase'){const dx=c.x-e.x,dy=c.y-e.y,d=Math.hypot(dx,dy)||1;e.x+=dx/d*sp*dt;e.y+=dy/d*sp*dt;if(d<70)hurt(e.dmg);
  if(e.act<=0){const half=e.hp<e.max*0.5;if(Math.random()<0.5){e.state='windup';e.act=0.9;B.slam={x:c.x,y:c.y}}else{for(let i=0;i<(half?5:3);i++){const a=i*2.1+R(0,1);newEnemy(pick(['slime_green','slime_blue']),e.x+Math.cos(a)*90,e.y+Math.sin(a)*50)}floatText(e.x,e.y-210,'召唤！','#d6b0ff',34);e.act=half?2.6:3.6}}}
 else if(e.state==='windup'){e.sq+=dt*20;if(e.act<=0){e.x=B.slam.x;e.y=B.slam.y;shake=14;hitstop=0.08;sfx('boss');burst(e.x,e.y,'#d6b0ff',24,400);const dx=(c.x-e.x)/150,dy=(c.y-e.y)/90;if(dx*dx+dy*dy<1)hurt(e.dmg*1.6);B.slam=null;e.state='chase';e.act=e.hp<e.max*0.5?2.4:3.4}}}
function deathScreen(){const box=el('<div class="center"><img src="'+ic('cat_think')+'" style="height:160px"><p style="font-size:28px">黑猫体力耗尽了……<br>坚持了 '+mmss(B.t)+'，战利品会保留带回家</p><div class="row"></div></div>');const row=box.lastChild;
 if(!RUN.revived){row.appendChild(adBtn('看广告 复活','revive',()=>{RUN.revived=1;RUN.hp=RUN.maxhp*0.6;m.remove();B.paused=false;lastT=now();B.endT=-1;B.ended=0;B.dead=false;B.cat.inv=3;B.cat.bub=3;for(const e of B.en){if(e.boss)continue;const d=Math.hypot(e.x-B.cat.x,e.y-B.cat.y);if(d<260){e.x+=(e.x-B.cat.x)/(d||1)*200;e.y+=(e.y-B.cat.y)/(d||1)*160}}banner('复活！')}))}
 const end=el('<button class="btn cream">结算回家</button>');end.onclick=()=>{m.remove();endRun(false)};row.appendChild(end);B.paused=true;const m=modal('冒险结束',box,{close:false});track('death',{t:Math.round(B.t)})}
// ---- 结算 ----
function endRun(win,retreat){const tSurv=B?B.t:0;mode='map';B=null;ui.innerHTML='';parts.length=0;floats.length=0;const bi=RUN.bi;
 const gold=Math.round(RUN.gold*(retreat?0.5:1));const bonus=win?80+bi*40:0;const xp=Math.round(tSurv/8)+RUN.lv*2+(win?30:0);
 const mins=Math.floor(tSurv/60);for(let i=0;i<mins;i++)addLoot(lootRoll(0),1);// 每坚持 1 分钟带回 1 件商品
 if(win){S.stats.wins++;addLoot(lootRoll(bi>=2?3:2),1);if(!S.cleared[bi]){S.cleared[bi]=1;if(BIOMES[bi+1])setTimeout(()=>toast('解锁第 '+(bi+2)+' 章：'+BIOMES[bi+1].n+'！'),600)}}
 S.bestT[bi]=Math.max(S.bestT[bi]||0,Math.round(tSurv));S.stats.best=Math.max(S.stats.best,Math.round(tSurv));
 const loot=Object.entries(RUN.loot);let mult=1;
 const box=el('<div class="center"><img src="'+ic(win?'cat_happy':'cat_idle')+'" style="height:150px"><div style="font-size:30px;font-weight:900;color:'+(win?'#f0a91e':'#7a5a32')+'">'+(win?'冒险胜利！':retreat?'安全撤退':'冒险结束')+'</div><p class="note">坚持 '+mmss(tSurv)+' · 击败 '+RUN.kills+' 只史莱姆 · 等级 '+RUN.lv+'</p><div class="loot" id="lt"></div><p style="font-size:28px">金币 <b id="lg"></b> · 经验 +'+xp+'</p><div class="row" id="lr"></div></div>');
 const drawL=()=>{box.querySelector('#lt').innerHTML=loot.length?loot.map(([g,n])=>'<div style="border-color:'+RARC[GOOD[g].r]+'"><img src="'+ic('g_'+g)+'"><i>x'+n*mult+'</i></div>').join(''):'<p class="note">这次没有捡到商品</p>';box.querySelector('#lg').textContent='+'+(Math.round(RUN.gold*(retreat?0.5:1))+bonus)*mult};drawL();
 const row=box.querySelector('#lr');const take=el('<button class="btn">收下</button>');
 take.onclick=()=>{sfx('buy');const g2=(Math.round(RUN.gold*(retreat?0.5:1))+bonus)*mult;for(const [g,n] of loot)addGood(g,n*mult);S.coins+=g2;S.stats.earned+=g2;addXP(xp);const wasFirst=!S.firstRunDone;S.firstRunDone=1;if(S.tut<4)S.tut=4;track('run_end',{win,t:Math.round(tSurv),kills:RUN.kills});RUN=null;save();m.remove();buildHome();if(wasFirst)toast('战利品已放进仓库')};
 const wb=adBtn('看广告 宝箱转盘','result_wheel',()=>{wb.remove();spinWheel(r=>{if(r==='x2'){mult=2}else if(r==='gold'){RUN.gold+=100}else{const g=lootRoll(2);RUN.loot[g]=(RUN.loot[g]||0)+1;loot.splice(0,loot.length,...Object.entries(RUN.loot))}drawL()})},'sm');
 row.append(wb,take);const m=modal(win?'胜利结算':'结算',box,{close:false});if(win){burst(360,400,'#ffd34d',40,500);sfx('lvl')}}
function spinWheel(cb){const opts=[['战利品 x2','x2','#ffd56b'],['+100 金币','gold','#ffe9b0'],['稀有商品','rare','#e7b8f5'],['战利品 x2','x2','#ffd56b'],['+100 金币','gold','#ffe9b0'],['稀有商品','rare','#e7b8f5']];
 const idx=RI(0,5);const seg=360/opts.length;const box=el('<div class="center"><div class="wptr"></div><div class="wheel" style="background:conic-gradient('+opts.map((o,i)=>o[2]+' '+(i*seg)+'deg '+((i+1)*seg)+'deg').join(',')+')">'+opts.map((o,i)=>'<span style="transform:rotate('+(i*seg+seg/2)+'deg) translateY(-130px)">'+o[0]+'</span>').join('')+'</div></div>');
 const m=modal('宝箱转盘',box,{close:false});const wh=box.querySelector('.wheel');requestAnimationFrame(()=>requestAnimationFrame(()=>{wh.style.transform='rotate('+(360*5+360-(idx*seg+seg/2))+'deg)'}));sfx('card');
 setTimeout(()=>{sfx('lvl');toast('转到：'+opts[idx][0]+'！');m.remove();cb(opts[idx][1])},3300)}
// ================= 启动 =================
loadAll().then(()=>{document.getElementById('loading').remove();document.body.style.background=skin().fill[0];
 if(S.lastSeenVersion!==VER){S.lastSeenVersion=VER}
 checkSkins();buildHome();checkOffline();save();requestAnimationFrame(frame)});
