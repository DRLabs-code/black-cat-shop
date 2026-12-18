import {GOODS,GOOD,RAR,RARC,BIOMES,TAGS,SETS,CARDS,UPS,DAILY,LV_UNLOCK,SKINS,NPCS,TIERS,TALENTS,MODS,CATS,CAT_MAX,catStage,STAGES,catCost} from './data.js?v=48';
// ===== 基础 =====
const W=720; let H=1280, SC=1, DPR=1;
const cv=document.getElementById('cv'), cx=cv.getContext('2d'), ui=document.getElementById('ui'), stage=document.getElementById('stage');
const R=(a,b)=>a+Math.random()*(b-a), RI=(a,b)=>Math.floor(R(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, now=()=>performance.now()/1000;
const wpick=(arr,wf)=>{let t=0;for(const x of arr)t+=wf(x);let r=Math.random()*t;for(const x of arr){r-=wf(x);if(r<=0)return x}return arr[arr.length-1]};
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const A='assets/',ASSET_V='48';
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
const IMGS='bg_home bg_sunset bg_night bg_mushroom bg_ruins bg_crystal tile_mushroom tile_ruins tile_crystal bg_sakura bg_snow bg_starlight bg_beach bg_mushshop bg_candy bg_steam bg_teahouse bg_coral tile_meadow tile_coral tile_autumn tile_snow tile_starlight'.split(' ').map(n=>[n,'jpg']).concat(('m_shroom m_bee m_gargoyle m_crab m_beetle m_ghost m_penguin m_astral b_shroom b_bee b_golem b_crab b_crystal b_pumpkin b_yeti b_astral cat_idle cat_walk cat_attack cat_happy cat_think cat_greet boss slime_green slime_pink slime_blue e_shooter e_charger e_splitter e_tank e_bomber e_summoner e_mini e_seed boat_small boat_medium boat_luxury npc_rabbit npc_fox npc_bear npc_rich_pig npc_haggler_raccoon npc_collector_owl c_pulse ui_14 n_fight n_elite n_event n_shop n_rest n_boss s_nova s_shield c_poison c_frost c_chain c_pierce c_crit c_leech c_orbit c_bomb up_attack up_speed up_health up_defense up_magnet up_multi').split(' ').concat(GOODS.map(g=>'g_'+g.id)).concat(CATS.flatMap(c=>[c.img,c.walk])).map(n=>[n,'png']));
const IMG={};
function loadAll(){let done=0;const tot=IMGS.length;return Promise.all(IMGS.map(([n,e])=>new Promise(res=>{const i=new Image();i.onload=i.onerror=()=>{done++;document.getElementById('lprog').style.width=(done/tot*100)+'%';res()};i.src=A+n+'.'+e+'?v='+ASSET_V;IMG[n]=i})))}
const ic=n=>A+n+'.png?v='+ASSET_V;

// ===== 存档（版本化）=====
const KEY='bcs_save_v', VER=3;
function defState(){return {v:VER,coins:30,xp:0,lvl:1,inv:{},shelves:[],up:{shelf:0,sign:0,ad:0,boat:0,train:0},codex:{},ads:0,adDay:{d:'',n:0},skin:'day',tut:0,daily:{d:'',k:0},seedDay:'',set:{snd:1,mus:1,vib:1},stats:{runs:0,wins:0,kills:0,sold:0,earned:0,best:0,daily:0},last:Date.now(),firstRunDone:0,cleared:[],bestT:[],tal:{might:0,vit:0,heal:0,haste:0,greed:0,luck:0},evo:{},seenE:{},ach:{},endBest:0,endTop:[],dch:{d:'',n:0,won:''},cat:'black',cats:{black:1},trial:'',catPos:[300,690],skinAds:{}}}
const MIGRATE={1:s=>{s.v=2;return s},2:s=>{const c=s.cleared||[],b=s.bestT||[];s.cleared=[c[0]||0,c[1]||0,c[1]||0,c[2]||0,c[2]||0];s.bestT=[b[0],undefined,b[1],undefined,b[2]];for(const sh of (s.shelves||[]))if(sh&&!sh.g)sh.n=0;s.v=3;return s}};// v2：cleared[i] 改为已通关难度数（旧值 1 = 普通已通关，兼容）
function load(){try{let s=JSON.parse(localStorage.getItem(KEY));if(!s||typeof s.v!=='number')return defState();while(s.v<VER&&MIGRATE[s.v])s=MIGRATE[s.v](s);const d=defState();for(const k in d)if(s[k]===undefined)s[k]=d[k];for(const k in d.up)if(s.up[k]===undefined)s.up[k]=0;for(const g of ['tal','stats'])for(const k in d[g])if(s[g][k]===undefined)s[g][k]=d[g][k];if(!s.cleared.length&&s.stats.wins>0)s.cleared=[1];return s}catch(e){return defState()}}
let S=load();
if(new URLSearchParams(location.search).get('unlock')==='all'){S.skins=S.skins||{};SKINS.forEach(sk=>{S['sk_'+sk.id]=1;S.skins[sk.id]=1});S.cats=S.cats||{};CATS.forEach(c=>{S.cats[c.id]=Math.max(S.cats[c.id]||0,1)})}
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
const interval=()=>R(10,20)*Math.pow(0.92,S.up.ad)*(1-0.08*S.up.boat)*(skin().bonus&&skin().bonus.cust?(1-skin().bonus.cust):1);
const upCost=(k,T=UPS,st='up')=>{const u=T[k],l=S[st][k];return u.cost?u.cost[l]:Math.round(u.base*Math.pow(u.g,l))};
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
const BGR={x:0,y:0,w:720,h:1280};
function bgToScreen(u,v){return [BGR.x+u*BGR.w,BGR.y+v*BGR.h]}
function screenToBg(x,y){return [(x-BGR.x)/BGR.w,(y-BGR.y)/BGR.h]}
const bgPt=(p,du=0,dv=0)=>bgToScreen(p[0]+du,p[1]+dv);
const catScr=()=>bgToScreen(HCAT.x/720,HCAT.y/1280);
function drawBg(img,fill,oy){if(!img||!img.width){cx.fillStyle=fill[0];cx.fillRect(0,0,W,H);return}BGR.x=0;BGR.y=oy;BGR.w=720;BGR.h=1280;const k=img.height/1280;if(oy>0)cx.drawImage(img,0,0,img.width,2*k,0,0,720,oy+1);cx.drawImage(img,0,oy,720,1280);if(oy+1280<H)cx.drawImage(img,0,img.height-2*k,img.width,2*k,0,oy+1279,720,H-oy-1279)}
function spr(img,x,y,h,flip,alpha,sx,sy){if(!img||!img.width)return;const s=h/img.height;const w=img.width*s;cx.save();cx.translate(x,y);if(flip)cx.scale(-1,1);cx.scale(sx||1,sy||1);if(alpha!=null)cx.globalAlpha=alpha;cx.drawImage(img,-w/2,-h,w,h);cx.restore()}
function sprX(img,x,y,h,sx,sy,rot,alpha){if(!img||!img.width)return;const s=h/img.height,w=img.width*s;cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);cx.scale(sx||1,sy||1);if(alpha!=null)cx.globalAlpha=alpha;cx.drawImage(img,-w/2,-h,w,h);cx.restore()}
function mkCatAnim(face){return {face:face||-1,fsc:-(face||-1),walk:false,dist:0,prevS:0,sq:0,lean:0}}
function stepCatAnim(a,vx,vy,dt,x,y,dustOn){
 const sp=Math.hypot(vx,vy);
 if(sp>38)a.walk=true;else if(sp<16)a.walk=false;
 if(Math.abs(vx)>18)a.face=vx>0?1:-1;
 const tf=-a.face;a.fsc+=(tf-a.fsc)*(1-Math.exp(-22*dt));
 const tl=a.walk?clamp(vx/320,-1,1)*0.095:0;a.lean+=(tl-a.lean)*(1-Math.exp(-14*dt));
 a.sq=Math.max(0,a.sq-dt*6.5);
 if(a.walk){
  a.dist+=sp*dt*0.052;
  const s=Math.sin(a.dist);
  if((a.prevS>0&&s<=0)||(a.prevS<0&&s>=0)){
   a.sq=1;
   if(dustOn&&parts.length<160)for(let i=0;i<2;i++)parts.push({x:x+R(-10,10),y:y-2+R(-3,3),vx:-vx*0.18+R(-22,22),vy:R(-36,-14),life:R(.2,.36),c:'rgba(246,236,214,.85)',r:R(3.5,6.5)});
  }
  a.prevS=s;
 }else{a.prevS=0}
}
function drawAnimCat(img,x,y,h,a,alpha,extraLift,extraRot,extraSq,shadowMul){
 const s=a.walk?Math.abs(Math.sin(a.dist)):0;
 const bob=a.walk?s*9:0;
 const lift=bob+(extraLift||0);
 const shR=30*(h/96)*(shadowMul||1)*clamp(1-lift*0.015,0.62,1.25);
 shadow(x,y,shR);
 let sx,sy;
 if(a.walk){
  const fsq=a.sq*0.10, st=(s-0.5)*0.07;
  sx=a.fsc*(1+fsq-st*0.5);sy=1-fsq+st;
 }else{
  const br=Math.sin(now()*3.1)*0.022, dsq=a.sq*0.11+(extraSq||0);
  sx=(a.fsc<0?-1:1)*Math.max(0.2,Math.abs(a.fsc))*(1-br+dsq);
  sy=1+br-dsq;
 }
 sprX(img,x,y-lift,h,sx,sy,a.lean+(extraRot||0),alpha);
}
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
const skDy=()=>0;
const CATRING=tr=>bgToScreen(tr.x/720,tr.y/1280)[1];
const HCAT={x:300,y:690,vx:0,vy:0,tx:null,ty:null,anim:mkCatAnim(-1),drag:false,pid:null,sx:0,sy:0,ox:0,oy:0,moved:false,dropSq:0,init:false,tapRing:null};
function clampPoly(x,y,P){
 let inside=false;
 for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside}
 if(inside)return [x,y];
 let best=null,bd=Infinity;
 for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,ay]=P[j],[bx,by]=P[i],dx=bx-ax,dy=by-ay;const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1),qx=ax+t*dx,qy=ay+t*dy,d=(qx-x)**2+(qy-y)**2;if(d<bd){bd=d;best=[qx,qy]}}
 return best;
}
function clampIsland(x,y){
 const wp=skin().wp;
 if(wp&&wp.length>2)return clampPoly(x,y,wp.map(p=>[p[0]*720,p[1]*1280]));
 const w=skin().walk||[0.5,0.5977,0.3264,0.0984],c0=bgPt(w);let cx0=c0[0]-BGR.x,cy0=c0[1]-BGR.y;const rx=w[2]*BGR.w,ry=w[3]*BGR.h;
 let dx=x-cx0,dy0=y-cy0;
 const m=Math.abs(dx)/rx+Math.abs(dy0)/ry;
 if(m>1){dx/=m;dy0/=m}
 let nx=cx0+dx,ny=cy0+dy0;
 return [clamp(nx,cx0-rx+15,cx0+rx-15),clamp(ny,cy0-ry+10,cy0+ry-5)];
}
function initHomeCat(){
 let p=Array.isArray(S.catPos)&&S.catPos.length===2?S.catPos:null;
 if(p&&(p[0]>1.5||p[1]>1.5))p=[p[0]/720,p[1]/1280];
 if(!p)p=[HOMEP.cat[0]/720,HOMEP.cat[1]/1280];
 p=[p[0]*720,p[1]*1280];
 const [cx1,cy1]=clampIsland(p[0],p[1]);
 HCAT.x=cx1;HCAT.y=cy1;HCAT.vx=HCAT.vy=0;HCAT.tx=HCAT.ty=null;HCAT.init=true;
}
function newCustomer(forceType){const b=S.up.boat;const type=forceType||wpick(['normal','rich','haggler','collector'],k=>({normal:70,rich:8+b*5,haggler:12,collector:6+b*4})[k]);
 const kind=type==='normal'?pick(['rabbit','fox','bear']):type;let want=null;
 if(type==='collector'){const pool=GOODS.filter(g=>g.r>=1&&(S.codex[g.id]||g.b===0));want=pick(pool).id;const st=stocked();if(st.length&&Math.random()<0.5){const rs=st.filter(s=>GOOD[s.g].r>=1);if(rs.length)want=pick(rs).g}}
 const oy=homeY();cust.push({type,kind,want,st:'fly',t:0,x:820,y:bgToScreen(0,760/1280)[1],bx:820,by:bgToScreen(0,760/1280)[1],ph:R(0,6),bubble:null,mul:1,boat:['boat_small','boat_medium','boat_luxury'][S.up.boat]});track('customer',{type})}
function homeFrame(dt){const sk=skin();const oy=homeY();drawBg(IMG[sk.bg],sk.fill,oy);
 // 刷顾客
 if(mode==='home'&&S.tut>=4){spawnT-=dt;const lim=rushT>0?4:3;if(rushT>0)rushT-=dt;if(spawnT<=0&&cust.length<lim){newCustomer();spawnT=rushT>0?R(2.5,4):interval()}}
 const ents=[];
 for(let i=cust.length-1;i>=0;i--){const c=cust[i];c.t+=dt;const dk=sk.dock||[HOMEP.dock[0]/720,HOMEP.dock[1]/1280],pr=sk.pier||[HOMEP.pier[0]/720,HOMEP.pier[1]/1280],wk=sk.walk||[0.5,0.5977,0.3264,0.0984];const D=bgPt(dk),P=bgPt(pr),C=bgPt(wk,((cust.indexOf(c)%2)*46-20)/720,-45/1280);
  if(c.st==='fly'){const k=Math.min(1,c.t/2.4),e=1-Math.pow(1-k,3);c.bx=820+(D[0]-820)*e;c.by=bgToScreen(0,0.5)[1]+(D[1]-bgToScreen(0,0.5)[1])*e;c.x=c.bx;c.y=c.by-40;if(k>=1){c.st='walk';c.t=0}}
  else if(c.st==='walk'){const k=Math.min(1,c.t/2.2);c.x=P[0]+(C[0]-P[0])*k;c.y=P[1]+(C[1]-P[1])*k;if(k>=1){c.st='arrive';c.t=0;arrive(c)}}
  else if(c.st==='arrive'){if(c.wait)c.t=0;if(c.t>1.4&&!c.wait){c.st='back';c.t=0}}
  else if(c.st==='back'){const k=Math.min(1,c.t/2);c.x=C[0]+(P[0]-C[0])*k;c.y=C[1]+(P[1]-C[1])*k;if(k>=1){c.st='leave';c.t=0}}
  else if(c.st==='leave'){const k=Math.min(1,c.t/2.4),e=k*k;c.bx=D[0]-(D[0]+260)*e;c.by=D[1]-300*e;if(k>=1){cust.splice(i,1);continue}}
  const bakedBoat=false;
  const bob=Math.sin(now()*2+c.ph)*6;
  if(!bakedBoat)ents.push({y:c.by+1,d:()=>{shadow(c.bx,c.by+70,60);spr(IMG[c.boat],c.bx,c.by+bob+50,c.boat==='boat_luxury'?250:c.boat==='boat_medium'?210:170)}});
  if(c.st!=='fly'&&c.st!=='leave'){const step=(c.st==='walk'||c.st==='back')?Math.abs(Math.sin(c.t*9))*6:0;ents.push({y:c.y,d:()=>{shadow(c.x,c.y,26);spr(IMG[NPCS[c.kind].img],c.x,c.y-step,110,c.st==='back')}})}
  else if(c.st==='fly'&&!bakedBoat){ents.push({y:c.by+2,d:()=>spr(IMG[NPCS[c.kind].img],c.bx-6,c.by+bob+8,84)})}
  if(c.bubble&&c.st==='arrive'){ents.push({y:9999,d:()=>drawBubble(c)})}
 }
 // 猫咪（拖拽 / 点击移动 / 自然步态）
 if(!HCAT.init)initHomeCat();
 catMood.t-=dt;if(catMood.t<=0)catMood.s='idle';
 HCAT.dropSq=Math.max(0,HCAT.dropSq-dt*4.5);
 if(HCAT.drag){HCAT.vx=HCAT.vy=0;HCAT.anim.walk=false}
 else{
  let tvx=0,tvy=0;
  if(HCAT.tx!=null){
   const dx=HCAT.tx-HCAT.x,dy=HCAT.ty-HCAT.y,d=Math.hypot(dx,dy);
   if(d<8){HCAT.x=HCAT.tx;HCAT.y=HCAT.ty;HCAT.tx=HCAT.ty=null;S.catPos=[+(HCAT.x/720).toFixed(4),+(HCAT.y/1280).toFixed(4)];save()}
   else{const sp=Math.min(210,Math.max(65,d*4.2));tvx=dx/d*sp;tvy=dy/d*sp}
  }
  const smv=1-Math.exp(-((tvx||tvy)?14:12)*dt);
  HCAT.vx+=(tvx-HCAT.vx)*smv;HCAT.vy+=(tvy-HCAT.vy)*smv;
  if(Math.hypot(HCAT.vx,HCAT.vy)<4&&!tvx&&!tvy)HCAT.vx=HCAT.vy=0;
  const [nx,ny]=clampIsland(HCAT.x+HCAT.vx*dt,HCAT.y+HCAT.vy*dt);
  HCAT.x=nx;HCAT.y=ny;
 }
 stepCatAnim(HCAT.anim,HCAT.vx,HCAT.vy,dt,catScr()[0],catScr()[1],true);
 if(HCAT.tapRing){HCAT.tapRing.t+=dt;const tr=HCAT.tapRing;if(tr.t>0.45)HCAT.tapRing=null;else{cx.save();cx.globalAlpha=1-tr.t/0.45;cx.strokeStyle='#fff8dc';cx.lineWidth=3.5;cx.beginPath();cx.ellipse(bgToScreen(tr.x/720,tr.y/1280)[0],CATRING(tr),14+tr.t*48,(14+tr.t*48)*0.48,0,0,7);cx.stroke();cx.restore()}}
 const cMoodKey=catMood.s==='happy'?'cat_happy':catMood.s==='greet'?'cat_greet':'cat_idle';
 const ci=HCAT.anim.walk?catImg('cat_walk'):catImg(cMoodKey);
 ents.push({y:catScr()[1],d:()=>{const hh=100*catScale()*(1+Math.max(0,pet)*0.22);const lift=(HCAT.drag?20:0)+(pet>0?Math.sin(pet/0.6*3.14)*38:0);const rot=HCAT.drag?Math.sin(now()*18)*0.14:0;drawAnimCat(ci,catScr()[0],catScr()[1],hh,HCAT.anim,1,lift,rot,HCAT.dropSq*0.16,HCAT.drag?1.16:1);drawCatDeco(catScr()[0],catScr()[1]-lift,hh)}});
 ents.push({y:bgToScreen(0,722/1280)[1],d:()=>drawDisplayShelf()});if(pet>0)pet-=dt;
 ents.sort((a,b)=>a.y-b.y).forEach(e=>e.d());
 for(let i=hearts.length-1;i>=0;i--){const h=hearts[i];h.life-=dt;if(h.life<=0){hearts.splice(i,1);continue}h.y+=h.vy*dt;cx.globalAlpha=Math.min(1,h.life*2);cx.font='32px sans-serif';cx.textAlign='center';cx.fillText('❤️',h.x,h.y)}cx.globalAlpha=1;
 if(catMood.s==='idle'&&!cust.length&&!HCAT.anim.walk&&!HCAT.drag){cx.font='900 26px sans-serif';cx.fillStyle='#fff';cx.strokeStyle='#4f4022';cx.lineWidth=5;const z=(now()%3)/3;cx.globalAlpha=1-z;cx.strokeText('Z',catScr()[0]+40+z*20,catScr()[1]-110-z*40);cx.fillText('Z',catScr()[0]+40+z*20,catScr()[1]-110-z*40);cx.globalAlpha=1}
 ambient(dt,sk);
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
 if(!last){c.bubble={t:'货架空了…',c:'#ef5b6c'};return}hops.push({g:last,x:bgToScreen(140/720,0)[0],y:bgToScreen(0,620/1280)[1],tx:c.x,ty:c.y-60,t:0});
 S.coins+=total;S.stats.earned+=total;addXP(n);c.bubble={g:last,t:'+'+total+(c.mul>1?' x'+c.mul.toFixed(1):''),c:c.mul>1?'#e8774f':'#c07a10'};catMood={s:'happy',t:1.2};
 sfx('buy');vib(15);coinFly(c.x,c.y-80,Math.min(8,3+Math.floor(total/30)));floatText(c.x,c.y-200,'+'+total,'#ffd34d',40);
 if(c.type==='haggler')floatText(c.x,c.y-240,'砍价成交 x2','#fff',26);if(c.type==='rich')floatText(c.x,c.y-240,'大客户!','#fff',26);
 if(S.tut===5){S.tut=6;tutStep()}save();refreshHome()}
function coinFly(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+R(-30,30),y:y+R(-20,20),vx:R(-160,160),vy:R(-420,-220),life:R(.5,.8),c:'#f4c542',r:R(7,11)});setTimeout(()=>sfx('coin'),150)}

// ---- 家园 UI ----
function buildHome(){ui.innerHTML='';mode='home';initHomeCat();const t=safeT(),b=safeB();
 homeUI=el('<div class="pass" style="position:absolute;inset:0"></div>');ui.appendChild(homeUI);
 const hud=el('<div class="hud" style="top:'+(t+14)+'px"><div class="lv" id="hlv"></div><div><div style="font-size:20px;font-weight:900;color:#fff;text-shadow:0 2px 0 #4f4022">等级</div><div class="xpbar"><b id="hxp"></b></div></div><div class="pill" id="hcoin"><img src="'+ic('g_coin_pouch')+'"><span></span></div><div style="flex:1"></div><button class="ib" id="hset" style="font-size:40px">⚙</button></div>');homeUI.appendChild(hud);
 hud.querySelector('#hset').onclick=()=>{sfx('click');openSettings()};
 const side=el('<div class="side" style="top:'+(t+130)+'px"></div>');
 const mk=(icn,lbl,fn,id)=>{const x=el('<button class="ib" '+(id?'id="'+id+'"':'')+'><img src="'+ic(icn)+'"><span class="lbl">'+lbl+'</span></button>');x.onclick=()=>{sfx('click');fn()};return x};
 side.append(mk('cat_orange','猫咪屋',openCats,'bcat'),mk('ui_14','店铺升级',openUpgrades,'bup'),mk('g_scroll','图鉴',openCodex,'bcodex'),mk('n_shop','场景皮肤',openSkins,'bskin'),mk('n_event','每日礼包',openDaily,'bdaily'));homeUI.appendChild(side);
 const sidel=el('<div class="sidel" style="top:'+(t+130)+'px"></div>');sidel.append(mk('up_attack','猫猫天赋',()=>openUpgrades(TALENTS,'tal','猫猫天赋'),'btal'),mk('g_key_gold','成就',openAch,'bach'),mk('g_star_wand','神秘种子',openSeed,'bseed'),mk('boat_small','顾客高峰',openRush,'brush'));homeUI.appendChild(sidel);
 const shop=el('<div class="panel awn shop" style="bottom:'+(b+150)+'px"><div class="ptitle">猫猫的货架</div><div class="slots" id="slots"></div><div class="bar"><span class="note" id="inv"></span><button class="btn sm" id="stock">一键智能上架</button></div></div>');homeUI.appendChild(shop);
 shop.querySelector('#stock').onclick=()=>{const m=stockAll();if(m){sfx('pick');toast('上架了 '+m+' 件商品');if(S.tut===4){S.tut=5;spawnT=1.5;tutStep()}save()}else{sfx('bad');toast(invCount()?'货架满了，升级货架可以放更多':'仓库空了，去冒险带回战利品')}refreshHome()};
 const go=el('<div class="row" style="position:absolute;left:0;right:0;bottom:'+(b+30)+'px"><button class="btn go" id="go">出发冒险</button></div>');homeUI.appendChild(go);
 go.querySelector('#go').onclick=()=>{sfx('click');openBiome()};
 refreshHome();tutStep()}
const SHK=['panel','border','border2','awn1','awn2','awnedge','t1','t2','tbd','slot1','slot2','slotbd'];
function applyShelfTheme(){const sk=skin(),u=sk.ui,rs=document.body.style;SHK.forEach((k,i)=>u?rs.setProperty('--sh-'+k,u[i]):rs.removeProperty('--sh-'+k));const dk=sk.id==='night'||sk.id==='starlight';[['ink','#fff1d6'],['price','#ffd66e'],['count','#ffe9c2'],['note','#f3e2c4']].forEach(([k,v])=>dk?rs.setProperty('--sh-'+k,v):rs.removeProperty('--sh-'+k))}
function refreshHome(){if(mode!=='home'||!homeUI)return;homeUI.classList.toggle('dark',!!skin().dark);applyShelfTheme();normShelves();const q=s=>homeUI.querySelector(s);
 q('#hlv').textContent=S.lvl;q('#hxp').style.width=(S.xp/xpNeed(S.lvl)*100)+'%';q('#hcoin span').textContent=fmt(S.coins);
 const sl=q('#slots');sl.innerHTML='';S.shelves.forEach((s,i)=>{const d=el(s&&s.n>0?'<button class="slot"><span class="pr">'+salePrice(s.g)+'</span><img src="'+ic('g_'+s.g)+'"><span class="c">x'+s.n+'</span></button>':'<button class="slot empty"><span class="note">空</span></button>');
  d.onclick=()=>{sfx('click');openSlot(i)};sl.appendChild(d)});
 for(let i=S.shelves.length;i<6;i++)sl.appendChild(el('<div class="slot lock"><span class="note">🔒</span></div>'));
 q('#inv').textContent='仓库 '+invCount()+' 件';
 const canUp=Object.keys(UPS).some(k=>S.up[k]<UPS[k].max&&S.coins>=upCost(k));setDot(q('#bup'),canUp);setDot(q('#bdaily'),S.daily.d!==today());setDot(q('#bseed'),S.seedDay!==today()&&Ads.ok());setDot(q('#bcodex'),newCodex>0);
 q('#bseed').style.display=q('#brush').style.display=Ads.ok()?'':'none';q('#btal').style.display=q('#bach').style.display=S.firstRunDone?'':'none';setDot(q('#bach'),achReady());setDot(q('#btal'),Object.keys(TALENTS).some(k=>S.tal[k]<TALENTS[k].max&&S.coins>=upCost(k,TALENTS,'tal')));
 q('#bskin').style.display=S.firstRunDone?'':'none';q('#bdaily').style.display=S.tut>=99?'':'none';q('#bup').style.display=S.tut>=6?'':'none';
}
function setDot(b,on){if(!b)return;let d=b.querySelector('.dot');if(on&&!d)b.appendChild(el('<i class="dot"></i>'));if(!on&&d)d.remove()}
let homeTickT=0,dailyShown=false;function homeTick(dt){if(!dailyShown&&S.tut>=100&&S.daily.d!==today()&&!ui.querySelector('.mask')){dailyShown=true;openDaily()}homeTickT-=dt;if(homeTickT<=0){homeTickT=1;refreshHomeLite()}if(lvlQ.length&&!ui.querySelector('.mask')){const [l,c]=lvlQ.shift();showLevelUp(l,c)}}
function refreshHomeLite(){const q=s=>homeUI.querySelector(s);if(!q('#hlv'))return;q('#hlv').textContent=S.lvl;q('#hxp').style.width=(S.xp/xpNeed(S.lvl)*100)+'%';q('#hcoin span').textContent=fmt(S.coins);const ok=Ads.ok();if(q('#bseed').style.display===(ok?'none':''))refreshHome()}
function showLevelUp(l,c){burst(360,500,'#ffd34d',30,400);modal('升级啦！','<div class="center"><div style="font-size:90px;font-weight:900;color:#f0a91e">Lv.'+l+'</div><p style="font-size:28px">奖励 '+c+' 金币</p>'+(LV_UNLOCK[l]?'<p style="font-size:28px;color:#8f5ce0;font-weight:900">'+LV_UNLOCK[l]+'</p>':'')+'</div>');checkSkins();refreshHome()}

function openUpgrades(T,st,title){T=T||UPS;st=st||'up';const box=el('<div class="list"></div>');const m=modal(title||'店铺升级',box);
 const draw=()=>{box.innerHTML='';for(const k in T){const u=T[k],l=S[st][k],max=l>=u.max;const c=max?0:upCost(k,T,st);const perk=u.perk&&u.perk(l)?'<br><span style="color:#8f5ce0">冒险加成：'+u.perk(l)+'</span>':'';
  const li=el('<div class="li"><img src="'+ic(u.ic)+'"><div class="t"><b>'+u.n+'</b> Lv.'+l+'<br>'+u.d(l)+perk+'</div></div>');
  const b=el('<button class="btn sm"'+(max||S.coins<c?' disabled':'')+'>'+(max?'已满级':'<img src="'+ic('g_coin_pouch')+'" style="height:40px">'+fmt(c))+'</button>');
  b.onclick=()=>{if(max||S.coins<c){sfx('bad');return}S.coins-=c;S[st][k]++;sfx('lvl');burst(360,400,'#ffd34d',20);track('upgrade',{k,l:S[st][k]});normShelves();if(S.tut===6){S.tut=99;tutStep()}save();draw();refreshHome()};li.appendChild(b);box.appendChild(li)}
  box.appendChild(el('<p class="note center">'+(st==='up'?'店铺越好：顾客越多越有钱，黑猫冒险也越强':'天赋永久生效：卖货赚金币 → 练天赋 → 挑战更高难度')+'</p>'))};draw()}
function openCodex(){newCodex=0;const box=el('<div><div class="row" style="margin-bottom:10px"></div><div></div></div>');const tabs=box.firstChild,body=box.lastChild;
 const T=[['商品',()=>{const n=Object.keys(S.codex).length;const g=el('<div><p class="center" style="font-size:26px">已收集 '+n+' / '+GOODS.length+'</p><div class="grid"></div></div>');const grid=g.querySelector('.grid');
  GOODS.forEach(x=>{const k=S.codex[x.id];grid.appendChild(el('<div class="cell '+(k?'':'unk')+'"><img src="'+ic('g_'+x.id)+'"><div>'+(k?x.n:'？？？')+'</div><div style="color:'+RARC[x.r]+'">'+RAR[x.r]+'</div><div class="note">'+(k?x.p+' 金币':BIOMES[x.b].n)+'</div></div>'))});return g}],
  ['敌人',()=>{const ks=Object.keys(ENEMY);const g=el('<div><p class="center" style="font-size:26px">已遇见 '+ks.filter(k=>S.seenE[k]).length+' / '+ks.length+'</p><div class="grid"></div></div>');
  ks.forEach(k=>{const E=ENEMY[k],sn=S.seenE[k];g.lastChild.appendChild(el('<div class="cell '+(sn?'':'unk')+'"><img src="'+ic(E.img||k)+'"><div>'+(sn?E.n:'？？？')+'</div><div class="note" style="font-size:18px">'+(sn?(E.d||'普通史莱姆'):'继续冒险解锁')+'</div></div>'))});return g}],
  ['流派进化',guideBox]];
 const show=i2=>{tabs.innerHTML='';T.forEach((t,i3)=>{const b=el('<button class="btn sm'+(i3===i2?'':' cream')+'">'+t[0]+'</button>');b.onclick=()=>{sfx('click');show(i3)};tabs.appendChild(b)});body.innerHTML='';body.appendChild(T[i2][1]())};show(0);
 modal('图鉴',box);refreshHome()}
// 流派 + 进化说明：让玩家知道该凑什么
function guideBox(){const g=el('<div class="list"></div>');
 for(const t in TAGS){const tg=TAGS[t];const cs=Object.keys(CARDS).filter(k=>CARDS[k].tag===t&&!CARDS[k].evo);const ev=Object.keys(CARDS).filter(k=>CARDS[k].tag===t&&CARDS[k].evo);
  g.appendChild(el('<div class="li" style="display:block;border-left:12px solid '+tg.c+'"><b style="color:'+tg.c+';font-size:28px">'+tg.n+' · '+tg.t+'</b> <span class="note">'+tg.d+'</span><div style="font-size:21px;margin:6px 0">集齐 2 种：'+SETS[t][0]+'<br>集齐 4 种：'+SETS[t][1]+'</div><div>'+cs.map(k=>'<img src="'+ic(CARDS[k].ic)+'" title="'+CARDS[k].n+'" style="height:44px;margin-right:4px">').join('')+'</div>'+
   ev.map(k=>{const c=CARDS[k],e=c.evo;return '<div style="font-size:21px;margin-top:6px;color:#8f5ce0">'+(S.evo[k]?'✓ ':'🔒 ')+'<b>进化 · '+c.n+'</b>：'+CARDS[e[0]].n+' Lv'+e[1]+' + '+CARDS[e[2]].n+'<br><span class="note">'+c.d.replace('进化！','')+'</span></div>'}).join('')+'</div>'))}
 return g}
function openGuide(){modal('流派 & 进化图鉴',guideBox())}
// ---- 成就 ----
const maxCl=()=>S.cleared.reduce((a,x)=>Math.max(a,x||0),0);
const ACH=[['k1','史莱姆猎手','累计击败 1000 只',()=>S.stats.kills,1000,150],['k2','史莱姆克星','累计击败 10000 只',()=>S.stats.kills,10000,800],['k3','史莱姆噩梦','累计击败 50000 只',()=>S.stats.kills,50000,3000],
 ['w1','初次凯旋','通关任意章节',()=>S.stats.wins,1,100],['w2','常胜黑猫','通关 20 次',()=>S.stats.wins,20,1000],
 ['t1','噩梦行者','通关任意噩梦难度',()=>maxCl()>=2?1:0,1,800],['t2','深渊之主','通关任意深渊难度',()=>maxCl()>=3?1:0,1,2500],['t3','全境征服','9 个难度全部通关',()=>S.cleared.reduce((a,x)=>a+(x||0),0),9,8000],
 ['e1','无尽 10 分钟','无尽模式坚持 10 分钟',()=>Math.floor(S.endBest/60),10,600],['e2','无尽 20 分钟','无尽模式坚持 20 分钟',()=>Math.floor(S.endBest/60),20,2000],['e3','无尽 30 分钟','无尽模式坚持 30 分钟',()=>Math.floor(S.endBest/60),30,6000],
 ['v1','初次进化','获得任意一种进化',()=>Object.keys(S.evo).length,1,300],['v2','进化大师','解锁全部 4 种进化',()=>Object.keys(S.evo).length,4,2000],
 ['m1','怪物学者','遇见全部 10 种敌人',()=>Object.keys(S.seenE).length,10,800],
 ['d1','每日挑战者','完成每日挑战 1 次',()=>S.stats.daily,1,200],['d2','挑战达人','完成每日挑战 7 次',()=>S.stats.daily,7,1500],
 ['s1','小有名气','卖出 300 件商品',()=>S.stats.sold,300,500],['s2','杂货铺传奇','卖出 3000 件商品',()=>S.stats.sold,3000,3000]];
const achReady=()=>ACH.some(a=>!S.ach[a[0]]&&a[3]()>=a[4]);
function openAch(){const box=el('<div class="list"></div>');const m=modal('成就',box);const draw=()=>{box.innerHTML='';box.appendChild(el('<p class="center note">已完成 '+ACH.filter(a=>S.ach[a[0]]).length+' / '+ACH.length+'</p>'));
 for(const a of ACH){const v=Math.min(a[3](),a[4]),done=S.ach[a[0]],ok=!done&&v>=a[4];const li=el('<div class="li"><div class="t"><b>'+a[1]+'</b> <span class="note">'+a[2]+'</span><div class="xpbar" style="width:100%;margin-top:6px"><b style="width:'+(v/a[4]*100)+'%"></b></div><span class="note">'+fmt(v)+' / '+fmt(a[4])+'</span></div></div>');
  const b=el('<button class="btn sm'+(ok?'':' cream')+'"'+(ok?'':' disabled')+'>'+(done?'已领取':'<img src="'+ic('g_coin_pouch')+'" style="height:36px">'+fmt(a[5]))+'</button>');b.onclick=()=>{if(!ok)return;S.ach[a[0]]=1;S.coins+=a[5];sfx('buy');track('ach',{id:a[0]});save();draw();refreshHome()};li.appendChild(b);box.appendChild(li)}};draw()}
function skinAdProg(s){const m=(S.skinAds&&S.skinAds[s.id])||0;return Math.max(m,S.ads||0)}
function skinChOk(s){return s.clear==null||(S.cleared[s.clear]||0)>=1}
function checkSkins(){for(const s of SKINS){if(s.ads&&!(S['sk_'+s.id])&&skinChOk(s)&&skinAdProg(s)>=s.ads){S['sk_'+s.id]=1;toast('解锁新皮肤：'+s.n+'！');save()}}}
function openSkins(){const box=el('<div class="list"></div>');const m=modal('场景皮肤（12 套）',box);const draw=()=>{box.innerHTML='';box.appendChild(el('<p class="center note">金币 '+fmt(S.coins)+' · 累计广告 '+S.ads+' 次 · 进度永久保留</p>'));
 SKINS.forEach(s=>{const own=s.id==='day'||!!S['sk_'+s.id],chOk=skinChOk(s),prog=s.ads?Math.min(skinAdProg(s),s.ads):0;
  const rb='<span style="display:inline-block;padding:2px 10px;border-radius:12px;font-size:18px;font-weight:900;color:#fff;background:'+RARC[s.r||0]+';margin-right:6px">'+RAR[s.r||0]+'</span>';
  const bn=s.bonus&&s.bonus.cust?'<span style="display:inline-block;padding:2px 8px;border-radius:12px;font-size:17px;font-weight:900;color:#fff;background:#f0a91e">+5% 客流</span>':'';
  const info=own?(s.bonus?'已拥有 · 装备后顾客到店频率 +5%':'已拥有 · 全主题店铺与货架'):(!chOk?'需先通关第 '+(s.clear+1)+' 章解锁':'看广告 '+prog+'/'+s.ads+' 次 或 '+fmt(s.c)+' 金币');
  const li=el('<div class="li" style="gap:12px"><img src="'+A+s.bg+'.jpg?v='+ASSET_V+'" style="width:84px;height:146px;object-fit:cover;border-radius:14px;flex:none"><div class="t" style="min-width:0"><div>'+rb+bn+'</div><b style="font-size:25px">'+s.n+'</b><br><span class="note" style="font-size:20px">'+info+'</span></div></div>');
  const col=el('<div style="display:flex;flex-direction:column;gap:8px;flex:none"></div>');
  if(own){
   const b=el('<button class="btn sm'+(S.skin===s.id?' cream':'')+'" style="min-width:116px"'+(S.skin===s.id?' disabled':'')+'>'+(S.skin===s.id?'使用中':'使用')+'</button>');
   b.onclick=()=>{S.skin=s.id;sfx('card');save();document.body.style.background=s.fill[0];initHomeCat();refreshHome();draw()};col.appendChild(b);
  }else{
   const bc=el('<button class="btn sm cream" style="min-width:128px;font-size:21px;padding:0 14px"'+(chOk&&S.coins>=s.c?'':' disabled')+'>'+(chOk?fmt(s.c)+' 金币':'未解锁')+'</button>');
   bc.onclick=()=>{if(!chOk||S.coins<s.c)return;S.coins-=s.c;S['sk_'+s.id]=1;S.skin=s.id;sfx('lvl');toast('解锁 '+s.n);save();document.body.style.background=s.fill[0];initHomeCat();refreshHome();draw()};col.appendChild(bc);
   if(chOk&&s.ads){
    const ba=el('<button class="btn sm ad" style="min-width:128px;font-size:20px;padding:0 14px">广告 '+prog+'/'+s.ads+'</button>');
    ba.onclick=async()=>{sfx('click');const ok=await Ads.show('skin_'+s.id);if(!ok)return;S.skinAds=S.skinAds||{};S.skinAds[s.id]=Math.max(S.skinAds[s.id]||0,S.ads);if(skinAdProg(s)>=s.ads){S['sk_'+s.id]=1;S.skin=s.id;toast('解锁 '+s.n+'！');document.body.style.background=s.fill[0];initHomeCat();refreshHome()}save();draw()};
    col.appendChild(ba);
   }
  }
  li.appendChild(col);box.appendChild(li)})};draw()}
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
function daySeed(){let h=2166136261;for(const ch of today())h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
const dailyMod=()=>MODS[daySeed()%MODS.length];
function dailyBiome(){const n=Math.max(1,BIOMES.filter((b,i)=>chapOpen(i)).length);return BIOMES[(daySeed()>>>3)%n]}
function openBiome(){const box=el('<div class="list"></div>');
 BIOMES.forEach((bm,i)=>{const lock=!chapOpen(i);const cl=S.cleared[i]||0;const best=S.bestT[i];
  const li=el('<div class="li"><div style="width:104px;height:104px;border-radius:16px;flex:none;background:url('+A+bm.tile+'.jpg?v='+ASSET_V+') center/cover;border:3px solid #d1905d;display:flex;align-items:center;justify-content:center;overflow:hidden'+(lock?';filter:grayscale(1)':'')+'"><img src="'+ic(bm.icon||'m_bigshroom')+'" style="width:86px;height:86px;object-fit:contain"></div><div class="t"><b>第 '+(i+1)+' 章 · '+bm.n+'</b><br><span class="note">'+(lock?'通关第 '+i+' 章解锁':(cl?'已通关 '+TIERS[cl-1].n+' ✓ ':'')+(best?'最佳 '+mmss(best):'坚持 8 分钟，打败首领'))+'</span><div class="row tiers" style="justify-content:flex-start;gap:8px;margin-top:6px;flex-wrap:nowrap"></div></div></div>');
  const tr=li.querySelector('.tiers');
  TIERS.forEach((T,t)=>{const tl=lock||cl<t;const b=el('<button class="btn sm" style="background:'+T.c+';font-size:22px;padding:0 12px;min-width:0;height:54px"'+(tl?' disabled':'')+'>'+(tl?'🔒':'')+T.n+'</button>');b.onclick=()=>{if(tl)return;sfx('click');m.remove();startRun(bm,t)};tr.appendChild(b)});
  box.appendChild(li)});
 // 每日挑战：通关第 1 章解锁；每天免费 1 次，看广告再挑战
 const dOpen=(S.cleared[0]||0)>=1,dm=dailyMod(),dd=S.dch.d===today()?S.dch:{n:0,won:''};
 const dl=el('<div class="li"><img src="'+ic('g_star_wand')+'" style="width:104px;height:104px;object-fit:contain'+(dOpen?'':';filter:grayscale(1)')+'"><div class="t"><b>每日挑战 · '+dm.n+'</b><br><span class="note">'+(dOpen?dm.d+' · 5 分钟 · '+dailyBiome().n+'<br>奖励：300 金币 + 神秘种子':'通关第 1 章解锁')+'</span></div></div>');
 if(!dOpen)dl.appendChild(el('<button class="btn sm" disabled>🔒</button>'));else if(dd.won===today())dl.appendChild(el('<button class="btn sm" disabled>已完成</button>'));
 else if(dd.n<1){const b=el('<button class="btn sm">挑战</button>');b.onclick=()=>{sfx('click');m.remove();startRun(dailyBiome(),0,'daily')};dl.appendChild(b)}
 else{const ab=adBtn('看广告 再挑战','daily_retry',()=>{m.remove();startRun(dailyBiome(),0,'daily')},'sm');dl.appendChild(ab);if(ab.style.display==='none')dl.appendChild(el('<button class="btn sm" disabled>明天再来</button>'))}
 box.appendChild(dl);
 // 无尽模式：通关第 3 章解锁
 const eOpen=(S.cleared[2]||0)>=1;const el2=el('<div class="li"><img src="'+A+'bg_crystal.jpg?v='+ASSET_V+'" style="width:104px;height:104px;object-fit:cover;border-radius:16px'+(eOpen?'':';filter:grayscale(1)')+'"><div class="t"><b>无尽模式</b><br><span class="note">'+(eOpen?'越来越强，能撑多久？最佳 '+mmss(S.endBest)+(S.endTop.length?'<br>排行 '+S.endTop.slice(0,3).map((r,k)=>(k+1)+'. '+mmss(r.t)).join('  '):''):'通关第 3 章解锁')+'</span></div></div>');
 const eb=el('<button class="btn sm"'+(eOpen?'':' disabled')+'>'+(eOpen?'出发':'🔒')+'</button>');eb.onclick=()=>{if(!eOpen)return;sfx('click');m.remove();startRun(BIOMES[4],0,'endless')};el2.appendChild(eb);box.appendChild(el2);
 const perks=[];if(S.up.train)perks.push('攻击/生命 +'+S.up.train*8+'%');if(S.up.sign)perks.push('金币 +'+S.up.sign*8+'%');if(S.up.boat)perks.push('开局'+(S.up.boat>1?'稀有':'普通')+'卡');if(S.tal.might||S.tal.vit)perks.push('天赋已生效');
 box.appendChild(el('<p class="note center">店铺带来的冒险加成：'+(perks.length?perks.join('，'):'暂无（升级店铺获得）')+'</p>'));
 const gb=el('<button class="btn cream sm">流派 & 进化图鉴</button>');gb.onclick=()=>{sfx('click');openGuide()};const gr=el('<div class="row"></div>');gr.appendChild(gb);box.appendChild(gr);
 const m=modal('选择章节',box);if(S.tut===0){S.tut=1;save()}}
let RUN=null;
function startRun(bm,tier,kind){tier=tier||0;kind=kind||'normal';const first=!S.firstRunDone;const tr=S.up.train,tl=S.tal;const mod=kind==='daily'?dailyMod():null;
 const hp0=Math.round((140+tr*8+tl.vit*8)*(mod&&mod.hp||1));
 RUN={bm,bi:BIOMES.indexOf(bm),tier,kind,mod,first,dur:first?180:kind==='endless'?1e9:kind==='daily'?300:480,hp:hp0,maxhp:hp0,cards:{},gold:0,loot:{},kills:0,revived:0,picks:0,sincEpic:0,t0:now(),lv:1,xp:0,seed:kind==='daily'?daySeed():RI(1,1e9),ls:0,lsT:0};
 if(kind==='daily'){if(S.dch.d!==today())S.dch={d:today(),n:0,won:''};S.dch.n++}
 if(S.up.boat){const pool=Object.keys(CARDS).filter(k=>CARDS[k].r===(S.up.boat>1?1:0)&&!CARDS[k].evo);addCard(pick(pool))}
 applyCat();S.stats.runs++;track('run_start',{bm:bm.id,first,tier,kind});save();startBattle()}
function addCard(k){RUN.cards[k]=(RUN.cards[k]||0)+1;if(k==='hp'){RUN.maxhp+=25;RUN.hp=Math.min(RUN.maxhp,RUN.hp+25)}if(CARDS[k].evo&&!S.evo[k]){S.evo[k]=1;save()}if(B)B.st=stats()}
function tagCount(t){let n=0;for(const k in RUN.cards)if(CARDS[k].tag===t)n++;return n}// 流派按「种类数」计，鼓励凑不同卡
const setLv=t=>{const n=tagCount(t);return n>=4?2:n>=2?1:0};
function cardsRow(){const ks=Object.keys(RUN.cards).sort((a,b)=>(CARDS[a].evo?2:WEAP.has(a)?0:1)-(CARDS[b].evo?2:WEAP.has(b)?0:1));const z=Math.max(26,Math.min(38,Math.floor(470/Math.max(1,ks.length))-3));let h='<div class="ups">';for(const k of ks){const c=CARDS[k];h+='<div class="up" style="width:'+z+'px;height:'+z+'px;border-color:'+(c.evo?'#8f5ce0':RARC[c.r])+'"><img src="'+ic(c.ic)+'"><i>'+RUN.cards[k]+'</i></div>'}h+='<span class="tagrow">';for(const t in TAGS){const n=tagCount(t);if(n>=2)h+='<span class="tagc on" style="background:'+TAGS[t].c+'">'+TAGS[t].n+n+'</span>'}return h+'</span></div>'}
// ---- 卡牌三选一 ----
const WEAP=new Set(['multi','pierce','poison','frost','pulse','chain','orbit','bomb','nova','king']);
const SLOTS=6;
const slotCnt=w=>Object.keys(RUN.cards).filter(k=>!CARDS[k].evo&&WEAP.has(k)===w).length;
const PS={$coin:{n:'小金库',d:'获得 80 金币',ic:'g_coin_pouch',fn:()=>{RUN.gold+=80}},$heal:{n:'鱼干大餐',d:'回复 40% 生命',ic:'up_health',fn:()=>{RUN.hp=Math.min(RUN.maxhp,RUN.hp+RUN.maxhp*0.4)}},$stat:{n:'猫猫点心',d:'攻击 +3%（最多 +45%）',ic:'up_attack',fn:()=>{RUN.bonus=Math.min(0.45,(RUN.bonus||0)+0.03)}}};
const evoOf=k=>Object.keys(CARDS).find(e=>{const v=CARDS[e].evo;return v&&(v[0]===k||v[2]===k)});
const evoReady=()=>Object.keys(CARDS).filter(k=>{const e=CARDS[k].evo;return e&&!RUN.cards[k]&&(RUN.cards[e[0]]||0)>=e[1]&&RUN.cards[e[2]]});
function rollCards(bonus){bonus+=S.tal.luck*2;const nw=slotCnt(true),np=slotCnt(false);const ks=Object.keys(CARDS).filter(k=>!CARDS[k].evo&&(RUN.cards[k]||0)<CARDS[k].max&&(RUN.cards[k]||(WEAP.has(k)?nw:np)<SLOTS));const out=evoReady().slice(0,1);// 可进化时必出
 for(let i=out.length;i<3;i++){let rr=wpick([0,1,2,3],r=>[60,28+bonus,9+bonus,2+bonus/2][r]);if(i===2&&RUN.sincEpic>=3)rr=Math.max(rr,2);
  let pool=ks.filter(k=>CARDS[k].r===rr&&!out.includes(k));if(!pool.length)pool=ks.filter(k=>!out.includes(k));if(!pool.length)break;
  // 同流派偏好：已有流派的卡 1.8 倍权重，鼓励成型
  out.push(wpick(pool,k=>1+(tagCount(CARDS[k].tag)?0.8:0)))}
 for(const k in PS){if(out.length>=3)break;out.push(k)}// 栏位满且全部满级：给金币/回血/小属性
 return out}
function cardChoice(bonus,title,done){const ch=rollCards(bonus);const box=el('<div><div class="cards"></div><div class="row"></div><p class="note center">同流派集齐 2 / 4 种卡触发效果 · 凑齐配方可进化</p></div>');
 const draw=()=>{const cs=box.firstChild;cs.innerHTML='';ch.forEach(k=>{if(k[0]==='$'){const c=PS[k];const d=el('<button class="card" style="border-color:#c8b88a"><span class="rr" style="background:#b8a47a">补给</span><img src="'+ic(c.ic)+'"><div class="cn">'+c.n+'</div><div class="cd">'+c.d+'</div><div class="cd sl">技能栏已满</div></button>');d.onclick=()=>{sfx('card');c.fn();m.remove();done()};cs.appendChild(d);return}
  const c=CARDS[k],tg=TAGS[c.tag],n=tagCount(c.tag),nn=RUN.cards[k]?n:n+1,ev=evoOf(k),wk=WEAP.has(k);const d=el('<button class="card '+(c.r===3?'leg':'')+'" style="border-color:'+RARC[c.r]+';box-shadow:inset 0 14px 0 '+tg.c+'"><span class="rr" style="background:'+(c.evo?'#8f5ce0':RARC[c.r])+'">'+(c.evo?'进化':RAR[c.r])+'</span>'+(RUN.cards[k]?'<span class="st">Lv'+RUN.cards[k]+'→'+(RUN.cards[k]+1)+'</span>':'')+'<img src="'+ic(c.ic)+'"><div class="cn">'+c.n+'</div><div class="cd">'+c.d+'</div><span class="tg" style="background:'+tg.c+'">'+tg.n+' '+nn+(nn>=4?'':nn>=2?'/4':'/2')+'</span>'+(c.evo?'':'<div class="cd sl">'+(wk?'武器栏 ':'被动栏 ')+(RUN.cards[k]?'':'新增 ')+(slotCnt(wk)+(RUN.cards[k]?0:1))+'/'+SLOTS+'</div>')+((!RUN.cards[k]&&(nn===2||nn===4))?'<div class="cd" style="color:'+tg.c+';font-weight:900;margin-top:6px">激活：'+SETS[c.tag][nn===4?1:0]+'</div>':'')+(ev&&!RUN.cards[ev]?'<div class="cd" style="color:#8f5ce0;margin-top:4px">⇢ 可进化：'+CARDS[ev].n+'</div>':'')+'</button>');
  d.onclick=()=>{sfx('card');const had=RUN.cards[k];addCard(k);RUN.picks++;RUN.sincEpic=c.r>=2?0:RUN.sincEpic+1;if(c.evo)setTimeout(()=>banner('进化！',c.n),300);else if(!had&&(tagCount(c.tag)===2||tagCount(c.tag)===4))setTimeout(()=>banner('流派激活！',TAGS[c.tag].t+'：'+SETS[c.tag][tagCount(c.tag)>=4?1:0]),300);track('card_pick',{k,r:c.r});m.remove();done()};cs.appendChild(d)})};
 draw();const row=box.children[1];
 const rf=adBtn('看广告 刷新','card_refresh',()=>{const nn=rollCards(bonus+6);ch.splice(0,3,...nn);draw()},'sm');row.appendChild(rf);
 const sk=el('<button class="btn cream sm">跳过 +15 金币</button>');sk.onclick=()=>{RUN.gold+=15;m.remove();done()};row.appendChild(sk);
 const m=modal(title||'选择强化',box,{close:false})}
// ================= 战斗：无尽地图 · 限时生存 =================
function stats(){const c=k=>RUN.cards[k]||0;const tr=S.up.train,tl=S.tal,mod=RUN.mod||{};
 const dr=(x,k)=>x<=k?x:k+(x-k)*0.5;// 递减收益：超过阈值后只算一半
 return {dmg:12*(1+0.08*tr)*(1+0.04*tl.might)*(1+(RUN.bonus||0))*(mod.atk||1)*(RUN.catAtk||1)*dr(1+0.25*c('atk')+0.6*c('king'),2.2)*(setLv('claw')>=2?1.3:1),rate:Math.min(6,1.7*(1+0.2*c('spd'))*(setLv('claw')>=1?1.2:1)),spd:260*(1+(RUN.cat&&RUN.cat.spd||0))*(1+0.06*c('spd'))*(1+0.03*tl.haste),
  shots:Math.min(7,1+c('multi')+c('king')+(setLv('star')>=1?1:0)),pierce:c('pierce')+(setLv('star')>=2?1:0),crit:0.05+0.12*c('crit'),critM:(setLv('claw')>=2?3:2)+(RUN.cat&&RUN.cat.critM||0),poison:c('poison'),frost:c('frost'),chain:c('chain'),chainAll:setLv('magic')>=2,statusM:setLv('magic')>=1?2:1,
  leech:c('leech'),orbit:c('orbit')+(setLv('star')>=2?2:0),bomb:c('bomb'),shield:c('shield'),def:Math.min(0.6,0.12*c('def')+(setLv('guard')>=2?0.2:0)),mag:150*(1+0.6*c('mag')),goldM:(1+0.15*c('mag')+(RUN.cat&&RUN.cat.gold||0))*(1+0.08*S.up.sign)*(1+0.05*tl.greed)*TIERS[RUN.tier].rw,
  regen:Math.min(4,0.35+(RUN.cat&&RUN.cat.regen||0)+0.1*tl.heal+0.5*c('regen')+(setLv('guard')>=2?1:0)),heart:c('heart'),
  novaM:1+0.6*c('nova'),novaCd:9*(1-0.25*c('nova')),pulse:c('pulse'),pulseR:(setLv('magic')>=2?1.5:1)*(c('aurora')?1.6:1),aurora:c('aurora'),meteor:c('meteor'),godclaw:c('godclaw'),aegis:c('aegis')}}
const ENEMY={slime_green:{n:'青苹果史莱姆',hp:12,spd:70,dmg:5,h:58,xp:1,col:'#9be36b'},slime_pink:{n:'草莓史莱姆',hp:26,spd:52,dmg:6,h:64,xp:2,col:'#ff9ec0'},slime_blue:{n:'水滴史莱姆',hp:9,spd:108,dmg:4,h:56,xp:1,col:'#7cc8ff'},
 charger:{n:'冲冲角角',d:'停下瞄准后直线冲刺，横移躲开',hp:24,spd:60,dmg:7,h:66,xp:3,col:'#ff7a7a',img:'e_charger'},
 splitter:{n:'分裂果冻',d:'被打败会分裂成 2 只小果冻',hp:32,spd:46,dmg:5,h:78,xp:2,col:'#ffe066',img:'e_splitter'},
 mini:{n:'小黄果冻',d:'分裂果冻和幽灵法师的小跟班',hp:7,spd:110,dmg:3,h:42,xp:1,col:'#ffe066',img:'e_mini'},
 bomber:{n:'炸弹橙',d:'贴近后点燃引线，快离开红圈',hp:14,spd:118,dmg:24,h:62,xp:2,col:'#ffa64d',img:'e_bomber'},
 shooter:{n:'蘑菇炮手',d:'保持距离发射种子弹，躲到障碍物后面',hp:18,spd:62,dmg:7,h:64,xp:3,col:'#ff9a3c',img:'e_shooter'},
 tank:{n:'橡果盾卫',d:'减伤 50% 且推不动，用异常伤害磨掉',hp:95,spd:36,dmg:8,h:82,xp:6,col:'#6fd6c0',img:'e_tank',armor:0.5},
 summoner:{n:'幽灵法师',d:'远处不断召唤小果冻，优先击杀',hp:36,spd:50,dmg:5,h:76,xp:5,col:'#c9a8ff',img:'e_summoner'},
 shroom:{n:'蘑菇小兵',hp:13,spd:66,dmg:5,h:62,xp:1,img:'m_shroom',col:'#ff8a7a'},bee:{n:'花田蜜蜂',hp:9,spd:112,dmg:4,h:58,xp:1,img:'m_bee',col:'#ffd34d'},gargoyle:{n:'石像鬼',hp:30,spd:50,dmg:7,h:72,xp:2,img:'m_gargoyle',col:'#c9c2b0'},crab:{n:'珊瑚寄居蟹',hp:22,spd:60,dmg:6,h:64,xp:2,img:'m_crab',col:'#ff9a7a',armor:0.2},
 beetle:{n:'晶甲甲虫',hp:28,spd:56,dmg:6,h:64,xp:2,img:'m_beetle',col:'#b46be0',armor:0.25},ghost:{n:'南瓜帽幽灵',hp:11,spd:100,dmg:5,h:66,xp:1,img:'m_ghost',col:'#ffffff'},penguin:{n:'冰原企鹅',hp:16,spd:96,dmg:6,h:66,xp:2,img:'m_penguin',col:'#8fd8ff'},astral:{n:'星辉灵球',hp:14,spd:104,dmg:6,h:62,xp:2,img:'m_astral',col:'#ffe9a8'}};
// 新敌人登场时间（秒），按 章节+难度 0/1/2；权重
const INTRO={charger:[60,60,40],splitter:[100,100,60],bomber:[150,160,100],shooter:[1e9,90,60],tank:[1e9,200,120],summoner:[1e9,1e9,180]};
const NEWW={charger:0.8,splitter:1,bomber:0.9,shooter:0.6,tank:0.6,summoner:0.35};
const SOLID={m_bigshroom:1,m_rock:1,m_stump:1,r_block:1,r_column:1,r_pillar:1,c2_boulder:1,c2_geode:1,c2_mossrock:1,
 gd_windmill:1,gd_hive:1,gd_fence:1,gd_hay:1,gd_arch:1,cr_pink:1,cr_tube:1,cr_palm:1,cr_boat:1,cr_castle:1,
 au_tree:1,au_stump:1,au_scarecrow:1,au_lantern:1,sn_pine:1,sn_snowman:1,sn_crystal:1,sn_igloo:1,sn_rock:1,sn_sign:1,
 st_pillar:1,st_crystal:1,st_armillary:1,st_orb:1,st_fountain:1,st_tree:1};
const WALL={mushroom:['m_rock','m_stump','m_bigshroom'],garden:['gd_fence','gd_hay','gd_hive'],ruins:['r_block','r_column','r_pillar'],
 coral:['cr_pink','cr_tube','cr_castle'],crystal:['c2_boulder','c2_rock','c2_mossrock'],autumn:['au_tree','au_stump','au_lantern'],
 snow:['sn_rock','sn_pine','sn_crystal'],star:['st_pillar','st_crystal','st_orb']};
// 每分钟：刷怪速度(只/秒)，绿/粉/蓝 权重
const WAVES=[[0.7,[1,0,0]],[1.0,[3,1,0]],[1.35,[2,1,1]],[1.8,[2,2,2]],[2.7,[1,2,2]],[3.3,[1,3,3]],[3.9,[1,3,4]],[4.5,[1,4,4]]];
const CAP=150, CAMY=0.52, TILE=384, CHUNK=360;
const PH={m_bigshroom:150,m_brownshrooms:62,m_fern:58,m_flowers:52,m_grass:46,m_orangeshrooms:64,m_rock:72,m_stump:80,
 gd_windmill:172,gd_hive:86,gd_sunflower:84,gd_tulip:56,gd_lavender:66,gd_fence:74,gd_hay:84,gd_bush:92,gd_arch:128,
 r_arch:150,r_block:84,r_cloud:50,r_column:136,r_fallen:70,r_lantern:100,r_pillar:146,r_pot:66,r_rubble:60,
 cr_pink:112,cr_tube:104,cr_clam:70,cr_palm:160,cr_boat:92,cr_shells:52,cr_castle:152,cr_anemone:66,
 c2_aqua:86,c2_boulder:92,c2_geode:90,c2_lantern:100,c2_mossrock:80,c2_pink:84,c2_rock:66,c2_trio:92,
 au_tree:164,au_redbush:76,au_pumpkins:66,au_jack:70,au_leaves:44,au_stump:84,au_scarecrow:122,au_lantern:104,
 sn_pine:170,sn_snowman:112,sn_crystal:112,sn_igloo:122,sn_rock:74,sn_sled:72,sn_bush:80,sn_sign:100,
 st_pillar:150,st_crystal:108,st_wand:92,st_armillary:122,st_orb:102,st_moon:104,st_fountain:138,st_tree:156};
const propH=(n,r,wall)=>PH[n]?(wall?PH[n]*(0.95+r()*0.1):PH[n]*(0.9+r()*0.2)):(SOLID[n]?80+r()*40:55+r()*60);
const PROPS={
 mushroom:'m_bigshroom m_brownshrooms m_fern m_flowers m_grass m_orangeshrooms m_rock m_stump',
 garden:'gd_windmill gd_hive gd_sunflower gd_tulip gd_lavender gd_fence gd_hay gd_bush gd_arch',
 ruins:'r_arch r_block r_cloud r_column r_fallen r_lantern r_pillar r_pot r_rubble',
 coral:'cr_pink cr_tube cr_clam cr_palm cr_boat cr_shells cr_castle cr_anemone',
 crystal:'c2_aqua c2_boulder c2_geode c2_lantern c2_mossrock c2_pink c2_rock c2_trio',
 autumn:'au_tree au_redbush au_pumpkins au_jack au_leaves au_stump au_scarecrow au_lantern',
 snow:'sn_pine sn_snowman sn_crystal sn_igloo sn_rock sn_sled sn_bush sn_sign',
 star:'st_pillar st_crystal st_wand st_armillary st_orb st_moon st_fountain st_tree'
};
const DOTS={
 mushroom:['#fff6f0','#ffc2d6','#fff2a8'],garden:['#ffe866','#ff9ec4','#c4a0ff'],
 ruins:['#9bc46a','#f7d7e2','#ffffff'],coral:['#ffb8cc','#9ff0f0','#fff3c4'],
 crystal:['#ffd1f0','#bdf2ff','#e9d6ff'],autumn:['#ff9f43','#ff6b4a','#ffd369'],
 snow:['#ffffff','#cceeff','#e6f7ff'],star:['#ffe680','#c9a8ff','#8fe8ff']
};
const PIMG={};function pimg(n){if(!PIMG[n]){PIMG[n]=new Image();PIMG[n].src=ic(n)}return PIMG[n]}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const GROUND={
 mushroom:{patch:['#c6ec86','#86c75c','#e3f09a','#a9dc74'],path:['#efdcae','#b9925f'],pond:['#8fd8f0','#e2f8ff'],stone:'#e9e2cf'},
 garden:{patch:['#d8f59a','#ffe89e','#b4e882','#f4f8b8'],path:['#f5e4b8','#c49a5c'],pond:['#8ce2f7','#e4fbff'],stone:'#f4ebd4'},
 ruins:{patch:['#fff0c8','#dcc28e','#bfe08a','#f3d9a8'],path:['#f2e2bd','#b9925f'],pond:['#bfe08a','#8fbf5a'],stone:'#efe4cc'},
 coral:{patch:['#f7e6bd','#a8ebe8','#ffd4c8','#e8f5d4'],path:['#f6e5be','#c7a26c'],pond:['#6bd8e8','#d4faff'],stone:'#f2e6d0'},
 crystal:{patch:['#f1dcff','#c7a6f2','#c4f2e4','#ffd6ef'],path:['#e6d4fa','#9c7cc8'],pond:['#9ff0f0','#e8ffff'],stone:'#d9c8f2'},
 autumn:{patch:['#f7c57c','#e89b5a','#ffd88e','#d98a4e'],path:['#e6be8a','#9c6638'],pond:['#8ec4d6','#d6eff7'],stone:'#d9b68c'},
 snow:{patch:['#e8f6ff','#cce8fa','#ffffff','#d4ecfc'],path:['#dcecf7','#8fb0c9'],pond:['#8cd2f2','#e8f8ff'],stone:'#d8e6f2'},
 star:{patch:['#3e2c78','#5a3d9c','#2c2060','#6b48b5'],path:['#4a3880','#8f76c9'],pond:['#7c5ce6','#d6c4ff'],stone:'#6d5b9e'}
};
const BLOB={};function blob(c){if(!BLOB[c]){const o=document.createElement('canvas');o.width=o.height=128;const g=o.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,c);gr.addColorStop(0.6,c);gr.addColorStop(1,c+'00');g.fillStyle=gr;g.fillRect(0,0,128,128);BLOB[c]=o}return BLOB[c]}
function chunk(i,j){const k=i+','+j;let c=B.chunks.get(k);if(c)return c;const r=rng((RUN.seed^(i*73856093)^(j*19349663))>>>0);const id=RUN.bm.pk,G=GROUND[id];const names=PROPS[id].split(' ');const X=()=>i*CHUNK+r()*CHUNK,Y=()=>j*CHUNK+r()*CHUNK;c={p:[],d:[],pa:[],st:[],po:null};
 const np=2+Math.floor(r()*3);for(let q=0;q<np;q++)c.pa.push({x:X(),y:Y(),rx:90+r()*130,ry:50+r()*70,c:G.patch[Math.floor(r()*4)],a:(id==='star'?0.14+r()*0.12:0.32+r()*0.26)});
 if(r()<0.16){c.po={x:i*CHUNK+90+r()*180,y:j*CHUNK+90+r()*180,rx:60+r()*50,ry:30+r()*22}}
 if(r()<0.35){let x=X(),y=Y();const dx=r()*2-1,dy=(r()*2-1)*0.5;for(let q=0;q<6;q++){c.st.push({x,y,rx:15+r()*7,ry:8+r()*4});x+=dx*46+r()*10;y+=dy*46+r()*8}}
 const nc=2+Math.floor(r()*3);for(let q=0;q<nc;q++){const fx=X(),fy=Y(),col=DOTS[id][Math.floor(r()*3)];for(let z=0;z<7;z++)c.d.push({x:fx+(r()-0.5)*60,y:fy+(r()-0.5)*34,c:col,r:3+r()*3})}
 const n=2+Math.floor(r()*4);for(let q=0;q<n;q++){const x=X(),y=Y();if(Math.abs(x)<130&&Math.abs(y)<130)continue;if(c.po&&Math.abs(x-c.po.x)<c.po.rx+30&&Math.abs(y-c.po.y)<c.po.ry+40)continue;const nm=names[Math.floor(r()*names.length)];c.p.push({x,y,n:nm,h:propH(nm,r)})}
 if(!c.po&&r()<0.22){const a=r()*3.14,mx=i*CHUNK+CHUNK/2,my=j*CHUNK+CHUNK/2,g=1+Math.floor(r()*3),WL=WALL[id];let wn;for(let q=0;q<5;q++){if(q===g)continue;const t=(q-2)*80;c.p.push({x:mx+Math.cos(a)*t,y:my+Math.sin(a)*t*0.6,n:(wn=WL[Math.floor(r()*3)]),h:propH(wn,r,1)})}}
 c.s=[];for(const p of c.p)if(SOLID[p.n]&&Math.hypot(p.x,p.y)>230)c.s.push({x:p.x,y:p.y-4,rx:p.h*0.3,k:1.8,p});
 if(c.po&&Math.hypot(c.po.x,c.po.y)>230)c.s.push({x:c.po.x,y:c.po.y,rx:c.po.rx+2,k:c.po.rx/c.po.ry,water:1,po:c.po});
 if(B.chunks.size>400)B.chunks.clear();B.chunks.set(k,c);return c}
function drawGround(ch,G){for(const a of ch.pa){cx.globalAlpha=a.a;cx.drawImage(blob(a.c),a.x-a.rx,a.y-a.ry,a.rx*2,a.ry*2)}cx.globalAlpha=1;
 if(ch.po&&!ch.po.gone){const o=ch.po;cx.fillStyle='rgba(79,64,34,.15)';cx.beginPath();cx.ellipse(o.x,o.y+6,o.rx+8,o.ry+6,0,0,7);cx.fill();cx.fillStyle=G.pond[1];cx.beginPath();cx.ellipse(o.x,o.y,o.rx+6,o.ry+5,0,0,7);cx.fill();cx.fillStyle=G.pond[0];cx.strokeStyle='#4f4022';cx.lineWidth=2;cx.beginPath();cx.ellipse(o.x,o.y,o.rx,o.ry,0,0,7);cx.fill();cx.stroke();cx.fillStyle='rgba(255,255,255,.55)';cx.beginPath();cx.ellipse(o.x-o.rx*0.35,o.y-o.ry*0.3,o.rx*0.3,o.ry*0.18,0,0,7);cx.fill()}
 cx.lineWidth=2;cx.strokeStyle='rgba(79,64,34,.55)';for(const t of ch.st){cx.fillStyle='rgba(79,64,34,.14)';cx.beginPath();cx.ellipse(t.x,t.y+3,t.rx,t.ry,0,0,7);cx.fill();cx.fillStyle=G.stone;cx.beginPath();cx.ellipse(t.x,t.y,t.rx,t.ry,0,0,7);cx.fill();cx.stroke()}
 for(const d of ch.d){cx.fillStyle=d.c;cx.beginPath();cx.arc(d.x,d.y,d.r,0,7);cx.fill()}cx.fillStyle='#fff6c0';for(const d of ch.d){cx.fillRect(d.x-1,d.y-1,2,2)}}
function buildObs(){const o=B.obs;o.length=0;const c=B.cam;const i0=Math.floor((c.x-W/2-300)/CHUNK),i1=Math.floor((c.x+W/2+300)/CHUNK),j0=Math.floor((c.y-H*CAMY-300)/CHUNK),j1=Math.floor((c.y+H+300)/CHUNK);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const s2 of chunk(i,j).s)if(!s2.gone)o.push(s2)}
// 椭圆障碍物推出；proj=子弹只检测不推（水面不挡子弹）
function solid(o,r,proj){for(const s2 of B.obs){if(proj&&s2.water)continue;const R2=s2.rx+r,dx=o.x-s2.x;if(dx>R2||dx<-R2)continue;const dy=(o.y-s2.y)*s2.k;if(dy>R2||dy<-R2)continue;const d2=dx*dx+dy*dy;if(d2<R2*R2){if(proj)return s2;const d=Math.sqrt(d2)||1,pp=R2-d;o.x+=dx/d*pp;o.y+=dy/d*pp/s2.k;o.nx=dx/d;o.ny=dy/d;return s2}}return null}
function endlessEvents(){const ev=[];for(let t=60;t<3600;t+=180)ev.push([t,'shrine']);for(let t=90;t<3600;t+=120)ev.push([t,'elite']);for(let t=150;t<3600;t+=90)ev.push([t,'swarm']);for(let t=300;t<3600;t+=300)ev.push([t,'boss2']);return ev.sort((a,b)=>a[0]-b[0])}
function startBattle(){mode='battle';ui.innerHTML='';homeUI=null;parts.length=0;floats.length=0;
 B={cat:{x:0,y:0,vx:0,vy:0,face:1,inv:0,atk:0,shot:0,sh:0,shT:8},cam:{x:0,y:0},en:[],pr:[],pk:[],free:[],obs:[],ep:[],met:[],clock:0,shotN:0,metT:2,zaps:[],chunks:new Map(),orbA:0,st:stats(),t:0,acc:0,paused:false,nova:0,guard:0,joy:null,boss:null,bossOn:false,arena:null,endT:-1,lvQ:0,pulseT:3,
  events:RUN.first?[[60,'shrine'],[75,'elite'],[110,'swarm']]:RUN.kind==='endless'?endlessEvents():[[60,'shrine'],[100,'elite'],[150,'swarm'],[165,'shrine'],[200,'elite'],[240,'swarm'],[270,'shrine'],[300,'elite'],[360,'swarm'],[390,'shrine'],[400,'elite'],[450,'swarm']].filter(e=>e[0]<RUN.dur),tut:RUN.first};
 B.need=xpNeed2(1);buildBattleUI();banner(RUN.kind==='endless'?'无尽模式':RUN.kind==='daily'?'每日挑战 · '+RUN.mod.n:'第 '+(RUN.bi+1)+' 章 · '+RUN.bm.n+(RUN.tier?' · '+TIERS[RUN.tier].n:''),RUN.kind==='endless'?'能撑多久就撑多久！':RUN.kind==='daily'?RUN.mod.d:'坚持 '+mmss(RUN.dur)+'，打败首领！')}
const xpNeed2=l=>Math.round(5+l*3+l*l*0.3+l*l*l*0.012);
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
 const gd=el('<button class="btn cream">流派 & 进化图鉴</button>');gd.onclick=()=>openGuide();box.append(c,gd,s,q,el(skillList()));const m=modal('暂停',box,{close:false})}
function skillList(){const row=k=>{const c=CARDS[k];return '<div style="display:flex;align-items:center;gap:8px;width:48%"><img src="'+ic(c.ic)+'" style="height:44px"><span style="font-size:21px;font-weight:800">'+c.n+' <b style="color:'+(c.evo?'#8f5ce0':'#c07a10')+'">Lv'+RUN.cards[k]+(c.max?'/'+c.max:'')+'</b></span></div>'};
 const ks=Object.keys(RUN.cards),ev=ks.filter(k=>CARDS[k].evo),w=ks.filter(k=>!CARDS[k].evo&&WEAP.has(k)),p=ks.filter(k=>!CARDS[k].evo&&!WEAP.has(k));const sec=(t,a)=>a.length?'<div style="font-size:22px;font-weight:900;margin:8px 0 2px">'+t+'</div><div style="display:flex;flex-wrap:wrap;gap:6px 2%">'+a.map(row).join('')+'</div>':'';
 let ch='';for(const t in TAGS){const n=tagCount(t);ch+='<span class="tagc on" style="background:'+TAGS[t].c+';opacity:'+(n?1:.4)+';font-size:20px;padding:3px 10px;margin-right:6px">'+TAGS[t].n+' '+n+(n>=4?' ★★':n>=2?' ★':'')+'</span>'}
 return '<div style="text-align:left">'+sec('武器 '+w.length+'/'+SLOTS,w)+sec('被动 '+p.length+'/'+SLOTS,p)+sec('进化',ev)+'<div style="margin-top:10px">'+ch+'</div><div class="note center" style="margin-top:8px">'+cardsSummary()+'</div></div>'}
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
const ci=()=>RUN.kind==='endless'?2:Math.min(2,Math.floor(RUN.bi/2)+RUN.tier);
const c1late=()=>RUN.bi===0&&RUN.tier===0&&RUN.kind==='normal'&&!RUN.first&&B.t>180;
const exo=(m,b)=>RUN.kind==='endless'&&m>10?Math.pow(b,m-10):1;// 无尽 10 分钟后指数增长
function hpScale(){const m=B.t/60;return RUN.bm.hp*TIERS[RUN.tier].hp*(1+0.12*m+0.07*m*m)*exo(m,1.18)*(RUN.first?0.5:1)}
function newEnemy(type,x,y,o){const E=ENEMY[type];const e=B.free.pop()||{};const hm=hpScale(),m=B.t/60;
 Object.assign(e,{type,x,y,hp:E.hp*hm,max:E.hp*hm,spd:E.spd*R(.9,1.1)*(1+0.03*m)*(RUN.mod&&RUN.mod.spd||1),dmg:E.dmg*RUN.bm.dmg*TIERS[RUN.tier].dmg*(1+0.06*m+0.03*m*m)*exo(m,1.1)*(c1late()?1+0.3*(m-3):1)*(RUN.first?0.6:1),h:E.h,xp:E.xp,armor:E.armor||0,elite:0,boss:0,mini:0,spawn:0.35,slow:0,poison:0,pt:0,hit:0,sq:R(0,6),orbCd:0,dash:0,dashT:0,state:'',act:R(0.5,2),dx:0,dy:0,nx:0,ny:0,cast:0});if(o)Object.assign(e,o);B.en.push(e);
 if(!S.seenE[type]){S.seenE[type]=1;if(E.d&&type!=='mini')banner('新敌人：'+E.n,E.d)}return e}
function spawnAround(n,type,radius){const c=B.cat;for(let i=0;i<n&&B.en.length<CAP;i++){const a=Math.random()*6.283,r=radius||Math.hypot(W,H)/2+60;newEnemy(type||mixType(),c.x+Math.cos(a)*r,c.y+Math.sin(a)*r*0.9)}}
function mixType(){const w=WAVES[minute()][1];const ks=RUN.bm.mobs.slice(),ws=w.slice(),c2=ci();
 if(!RUN.first)for(const k in INTRO)if(B.t>=INTRO[k][c2]){ks.push(k);ws.push(NEWW[k]*(1+minute()*0.15))}
 let t=Math.random()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<ks.length;i++){t-=ws[i];if(t<=0)return ks[i]}return ks[0]}
const bodyType=()=>{const t=mixType();return t==='bomber'||t==='summoner'||t==='mini'||t==='shooter'?RUN.bm.mobs[1]:t};
function runEvent(kind){const c=B.cat;if(kind==='swarm'){const n=RUN.first?10:Math.round((14+minute()*3)*TIERS[RUN.tier].dens),t=bodyType();for(let i=0;i<n&&B.en.length<CAP;i++){const a=i/n*6.283;newEnemy(t,c.x+Math.cos(a)*460,c.y+Math.sin(a)*420)}banner('怪物包围！','冲出去！');sfx('boss')}
 else if(kind==='elite'||kind==='boss2'){const big=kind==='boss2';for(let q=0;q<(big?1:((RUN.mod&&RUN.mod.elite)||1)+(RUN.kind==='endless'?Math.floor(B.t/600):0));q++){const a=Math.random()*6.283;const e=newEnemy(big?'slime_green':bodyType(),c.x+Math.cos(a)*520,c.y+Math.sin(a)*480);e.elite=1;e.mini=big?1:0;e.hp=e.max=e.max*(big?40:6);e.h=big?150:e.h*1.6;e.spd=big?55:e.spd*0.85;e.dmg*=big?2:0.75;e.dash=4;e.xp=big?40:12;e.armor=0;B.boss=e}
  BUI.boss.style.display='';BUI.bn.textContent=big?'首领分身 · '+RUN.bm.bn:'精英 · '+RUN.bm.el;banner(big?'首领分身来袭！':'精英出现！','打倒它掉落宝箱')}
 else if(kind==='shrine'){const a=Math.random()*6.283;B.pk.push({k:'shrine',x:c.x+Math.cos(a)*560,y:c.y+Math.sin(a)*500,vx:0,vy:0,z:0});toast('附近出现了许愿神龛 ✨')}}
function startBoss(){B.bossOn=true;const c=B.cat;for(const e of B.en){if(!e.boss&&!e.elite){burst(e.x,e.y-20,'#9be36b',3);B.pk.push({k:'xp',v:e.xp,x:e.x,y:e.y,vx:0,vy:0,z:0})}}B.en=B.en.filter(e=>e.elite);
 B.arena={x:c.x,y:c.y,r:380};buildObs();for(const s2 of B.obs)if(Math.hypot(s2.x-c.x,(s2.y-c.y)/0.62)<380+s2.rx+40){s2.gone=1;if(s2.p)s2.p.gone=1;if(s2.po)s2.po.gone=1;burst(s2.x,s2.y-30,'#fff',8)}// 首领场地清空障碍，免得被卡
 const hp=1300*RUN.bm.hp*TIERS[RUN.tier].hp*(RUN.first?0.4:1);B.boss=newEnemy('slime_green',c.x,c.y-260,{type:'boss',boss:1,hp,max:hp,spd:46,dmg:18*RUN.bm.dmg*TIERS[RUN.tier].dmg*(RUN.first?0.6:1),h:190,state:'chase',act:3,xp:0});
 BUI.boss.style.display='';BUI.bn.textContent='首领 · '+RUN.bm.bn;sfx('boss');banner('首领来袭！',RUN.bm.bn);shake=10}
function nearest(x,y,skip,maxd){let b=null,bd=(maxd||560)**2;for(const e of B.en){if(e.spawn>0||e.hp<=0||(skip&&skip.includes(e)))continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;b=e}}return b}
function damage(e,d,crit,src){if(e.hp<=0)return;if(e.armor)d*=1-e.armor;e.hp-=d;e.hit=0.12;if(floats.length<40||crit)floatText(e.x+R(-14,14),e.y-e.h-10,Math.round(d)+(crit?'!':''),crit?'#ffd34d':src==='poison'?'#9be36b':src==='zap'?'#fff27a':'#fff',crit?46:30);if(crit)hitstop=Math.max(hitstop,0.03);if(e.hp<=0)kill(e)}
function drop(k,x,y,o){if(B.pk.length>260&&k==='xp'){const p=B.pk[Math.floor(Math.random()*B.pk.length)];if(p.k==='xp'){p.v+=o.v;return}}B.pk.push(Object.assign({k,x:x+R(-16,16),y:y+R(-10,10),vx:R(-90,90),vy:R(-240,-120),z:0},o))}
function kill(e){const st=B.st;RUN.kills++;S.stats.kills++;if(Math.random()<0.5||e.elite||e.boss)sfx('kill');burst(e.x,e.y-e.h/2,e.boss||e.mini?'#b48cff':(ENEMY[e.type]||ENEMY.slime_green).col,e.boss?40:e.elite?20:6);
 // 吸血：每击杀 1 点，每秒上限 1.5/2/2.5（v0.2 无上限导致一张卡通关）
 if(st.leech){if(B.clock-RUN.lsT>=1){RUN.lsT=B.clock;RUN.ls=0}const cap=1+0.5*st.leech;if(RUN.ls<cap){const h=Math.min(1,cap-RUN.ls);RUN.ls+=h;RUN.hp=Math.min(RUN.maxhp,RUN.hp+h)}}
 if(e.type==='splitter'&&!e.elite)for(let q=0;q<2;q++)newEnemy('mini',e.x+(q?24:-24),e.y+R(-8,8),{spawn:0.05});
 if(st.bomb&&Math.random()<0.3*st.bomb){B.ring={x:e.x,y:e.y-20,t:0,r:110};for(const o of B.en)if(o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<110)damage(o,st.dmg*0.9,false);shake=Math.max(shake,3)}
 drop('xp',e.x,e.y,{v:e.xp});if(Math.random()<0.25)drop('gold',e.x,e.y,{v:Math.max(1,Math.round(RI(1,2)*st.goldM))});
 if(Math.random()<0.02*st.dropM)drop('good',e.x,e.y,{g:lootRoll(0)});if(Math.random()<0.006*(1+st.heart))drop('heart',e.x,e.y,{});if(Math.random()<0.004)drop('mag',e.x,e.y,{});
 if(e.mini)for(let i=0;i<3;i++)drop('good',e.x,e.y,{g:lootRoll(1)});if(e.elite){drop('chest',e.x,e.y,{});drop('good',e.x,e.y,{g:lootRoll(1)});for(let i=0;i<10;i++)drop('gold',e.x,e.y,{v:2});hitstop=0.15;shake=12;if(B.boss===e){BUI.boss.style.display='none';B.boss=null}}
 if(e.boss){for(let i=0;i<20;i++)drop('gold',e.x,e.y,{v:3});for(let i=0;i<3;i++)drop('good',e.x,e.y,{g:lootRoll(2)});hitstop=0.2;shake=16;BUI.boss.style.display='none';B.boss=null;B.endT=0;B.win=true;for(const p of B.pk)p.auto=1;sfx('lvl')}}
function lootRoll(minR){const bi=RUN.bi;const pool=GOODS.filter(g=>g.b<=bi&&g.r>=minR&&(g.b===bi||Math.random()<0.4));return wpick(pool.length?pool:GOODS.filter(g=>g.b===bi),g=>[60,30,9,2.5][g.r]*(g.b===bi?1:0.5)).id}
function addLoot(g,n){RUN.loot[g]=(RUN.loot[g]||0)+n}
function hurt(d,src){const c=B.cat;if(c.inv>0||B.endT>=0)return;if(c.sh>0){c.sh=0;c.inv=0.6;floatText(c.x,c.y-110,'护盾!','#9fe0ff',32);sfx('pick');if(B.st.aegis){B.ring={x:c.x,y:c.y-30,t:0,r:170,c:'#9fe0ff'};for(const e of B.en){const dd=Math.hypot(e.x-c.x,e.y-c.y);if(dd<170){damage(e,B.st.dmg*3,false);if(!e.boss){e.x+=(e.x-c.x)/(dd||1)*120;e.y+=(e.y-c.y)/(dd||1)*120}}}}return}d*=1-B.st.def;RUN.hp-=d;c.inv=1.0;shake=5;hitstop=0.04;sfx('hurt');vib(40);floatText(c.x,c.y-110,'-'+Math.round(d),'#ff6b7a',36);
 if(RUN.hp<=0){if(RUN.cards.nine&&!RUN.nineUsed){RUN.nineUsed=1;RUN.hp=RUN.maxhp*0.5;c.inv=2;banner('九命猫！','复活了');return}RUN.hp=0;B.endT=0;B.dead=true}}
function gainXP(v){RUN.xp+=v;while(RUN.xp>=B.need){RUN.xp-=B.need;RUN.lv++;B.need=xpNeed2(RUN.lv);B.lvQ++}}
function openShrine(){B.paused=true;const box=el('<div class="center"><img src="'+ic('n_event')+'" style="height:130px"><p style="font-size:28px">神龛闪着微光：「选一份祝福吧」</p><div class="list"></div></div>');const l=box.lastChild;
 const a=el('<button class="btn">稀有强化卡（三选一）</button>');a.onclick=()=>{m.remove();cardChoice(22,'神龛的祝福',resume)};
 const h=el('<button class="btn cream">回复 50% 生命</button>');h.onclick=()=>{RUN.hp=Math.min(RUN.maxhp,RUN.hp+RUN.maxhp*0.5);sfx('pick');m.remove();resume()};l.append(a,h);const m=modal('许愿神龛',box,{close:false});track('shrine',{})}
function resume(){if(B){B.paused=false;lastT=now();BUI.cards.innerHTML=cardsRow()}}
function battleFrame(dt){if(B.paused)dt=0;const st=B.st,c=B.cat;B.clock+=dt;buildObs();
 // 计时 / 事件 / 刷怪
 if(B.endT<0&&!B.tut&&dt>0){if(!B.bossOn){B.t+=dt;while(B.events.length&&B.t>=B.events[0][0])runEvent(B.events.shift()[1]);
   const mm=B.t/60,rate=WAVES[minute()][0]*RUN.bm.dens*TIERS[RUN.tier].dens*(RUN.mod&&RUN.mod.dens||1)*(RUN.first?0.75:1)*(mm>8?1+(RUN.kind==='endless'?0.2:0.12)*(mm-8):1)*(c1late()?1+0.3*(mm-3):1);B.acc+=rate*dt;while(B.acc>=1){B.acc--;if(B.en.length<CAP)spawnAround(1)}
   if(B.t>=RUN.dur)startBoss()}}
 if(B.lvQ>0&&!B.paused&&B.endT<0&&!ui.querySelector('.mask')){B.paused=true;sfx('lvl');burst(c.x,c.y-50,'#7fd4ff',20,300);cardChoice(0,'升级！Lv.'+(RUN.lv-B.lvQ+1),()=>{B.lvQ--;if(setLv('guard')>=1)RUN.hp=Math.min(RUN.maxhp,RUN.hp+RUN.maxhp*0.15);resume()})}
 // 移动 + 镜头（死区 + 平滑）
 if(!c.anim)c.anim=mkCatAnim(c.face||-1);
 let tvx=0,tvy=0;
 if(B.joy&&B.endT<0&&dt>0){let dx=B.joy.x-B.joy.ox,dy=B.joy.y-B.joy.oy;const d=Math.hypot(dx,dy);if(d>80){B.joy.ox=B.joy.x-dx/d*80;B.joy.oy=B.joy.y-dy/d*80}const k=Math.min(1,d/50);if(d>6){tvx=dx/d*st.spd*k;tvy=dy/d*st.spd*k}}
 if(dt>0){const smv=1-Math.exp(-((tvx||tvy)?14:11)*dt);c.vx+=(tvx-c.vx)*smv;c.vy+=(tvy-c.vy)*smv;if(Math.hypot(c.vx,c.vy)<4&&!tvx&&!tvy)c.vx=c.vy=0;
  c.x+=c.vx*dt;c.y+=c.vy*dt;solid(c,24);inRing(c);
  stepCatAnim(c.anim,c.vx,c.vy,dt,c.x,c.y,true);c.face=c.anim.face}
 const cam=B.cam,dzx=50,dzy=70;let tx=cam.x,ty=cam.y;if(c.x-cam.x>dzx)tx=c.x-dzx;if(c.x-cam.x<-dzx)tx=c.x+dzx;if(c.y-cam.y>dzy)ty=c.y-dzy;if(c.y-cam.y<-dzy)ty=c.y+dzy;const sm=1-Math.exp(-7*(dt||0.016));cam.x+=(tx-cam.x)*sm;cam.y+=(ty-cam.y)*sm;
 c.inv=Math.max(0,c.inv-dt);c.bub=Math.max(0,(c.bub||0)-dt);if(B.endT<0)RUN.hp=Math.min(RUN.maxhp,RUN.hp+st.regen*dt);B.nova=Math.max(0,B.nova-dt);B.guard=Math.max(0,B.guard-dt);
 if(st.shield){c.shT-=dt;if(c.shT<=0&&!c.sh){c.sh=1;c.shT=st.aegis?3:8/st.shield}}
 // 震荡波
 if(st.pulse&&B.endT<0){B.pulseT-=dt;if(B.pulseT<=0){B.pulseT=3;const r=(150+20*st.pulse)*st.pulseR;B.ring={x:c.x,y:c.y-30,t:0,r,c:st.aurora?'#b9f3ff':'#9fe0ff'};for(const e of B.en)if(e.spawn<=0&&Math.hypot(e.x-c.x,(e.y-c.y)/0.7)<r){damage(e,st.dmg*0.8*st.pulse*(st.aurora?2:1),false);if(st.aurora)e.slow=2}}}
 // 进化：流星雨
 if(st.meteor&&B.endT<0&&dt>0){B.metT-=dt;if(B.metT<=0){B.metT=2;for(let q=0;q<6&&B.en.length;q++){const t=B.en[Math.floor(Math.random()*B.en.length)];if(Math.hypot(t.x-c.x,t.y-c.y)<560)B.met.push({x:t.x+R(-20,20),y:t.y+R(-10,10),t:0.45})}}}
 for(let i=B.met.length-1;i>=0;i--){const mt=B.met[i];mt.t-=dt;if(mt.t<=0){B.met.splice(i,1);burst(mt.x,mt.y-10,'#ffd34d',8,260);for(const e of B.en)if(e.spawn<=0&&Math.hypot(e.x-mt.x,(e.y-mt.y)/0.7)<80)damage(e,st.dmg*2.2,false)}}
 // 射击
 c.atk-=dt;c.shot=Math.max(0,c.shot-dt);if(c.atk<=0&&B.endT<0&&dt>0){const tg=nearest(c.x,c.y);if(tg){c.atk=1/st.rate;c.shot=0.15;sfx('shoot');const base=Math.atan2(tg.y-tg.h/2-(c.y-50),tg.x-c.x);c.face=tg.x>c.x?1:-1;B.shotN++;
   if(st.godclaw&&B.shotN%4===0){B.slash={x:c.x,y:c.y-40,a:base,t:0.28};shake=Math.max(shake,4);const ux=Math.cos(base),uy=Math.sin(base);for(const e of B.en){const ex=e.x-c.x,ey=e.y-e.h/2-(c.y-40);if(e.spawn<=0&&ex*ex+ey*ey<190*190&&ex*ux+ey*uy>-20)damage(e,st.dmg*4,true)}}
   for(let i=0;i<st.shots;i++){const a=base+(i-(st.shots-1)/2)*0.16;const p=B.prFree&&B.prFree.pop()||{};p.x=c.x;p.y=c.y-50;p.vx=Math.cos(a)*740;p.vy=Math.sin(a)*740;p.life=1;p.p=st.pierce;p.hit=p.hit||[];p.hit.length=0;B.pr.push(p)}}}
 // 子弹（原地压缩数组，避免 GC）
 B.prFree=B.prFree||[];let j=0;for(let i=0;i<B.pr.length;i++){const p=B.pr[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;let gone=p.life<=0;
  if(!gone)for(const e of B.en){if(e.spawn>0||e.hp<=0||p.hit.includes(e))continue;if(Math.abs(p.x-e.x)<e.h*0.5&&Math.abs(p.y-(e.y-e.h*0.45))<e.h*0.5){p.hit.push(e);const cr=Math.random()<st.crit;let d=st.dmg*(cr?st.critM:1);
    if(st.frost&&e.slow>0)d*=1+0.15*st.statusM;damage(e,d,cr);if(Math.random()<0.4)sfx('hit');if(!e.boss&&!e.armor){e.x+=p.vx*0.012;e.y+=p.vy*0.012}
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
  const d=Math.sqrt(d2)||1;let m=sp,ux=dx/d,uy=dy/d;
  if(e.elite){e.dash-=dt;if(e.dash<0.6&&e.dash>0)m=0;if(e.dash<=0){e.dash=4;e.dashT=0.3}if(e.dashT>0){e.dashT-=dt;m=sp*4}}
  else if(e.type==='charger'){e.act-=dt;if(e.state==='wind'){m=0;if(e.act<=0){e.state='dash';e.act=0.5}}else if(e.state==='dash'){m=520*(e.slow>0?0.6:1);ux=e.dx;uy=e.dy;if(e.act<=0){e.state='';e.act=R(3,4.5)}}else if(e.act<=0&&d<420){e.state='wind';e.act=0.8;e.dx=ux;e.dy=uy}}
  else if(e.type==='shooter'||e.type==='summoner'){const want=e.type==='shooter'?300:380;if(d<want-50){ux=-ux;uy=-uy}else if(d<want+50){const t=ux;ux=-uy*0.5;uy=t*0.5}e.act-=dt;e.cast=Math.max(0,(e.cast||0)-dt);
   if(e.act<=0&&d<640&&B.endT<0){if(e.type==='shooter'){e.act=R(3,4);B.ep.push({x:e.x,y:e.y-e.h*0.45,vx:dx/d*230,vy:dy/d*230,life:3,dmg:e.dmg*0.6})}else{e.act=5;e.cast=0.6;for(let q=0;q<3&&B.en.length<CAP;q++){const a=Math.random()*6.283;newEnemy('mini',e.x+Math.cos(a)*60,e.y+Math.sin(a)*40)}}}}
  else if(e.type==='bomber'){if(e.state==='fuse'){m=0;e.act-=dt;if(e.act<=0&&B.endT<0){B.ring={x:e.x,y:e.y-10,t:0,r:120,c:'#ff7a3c'};burst(e.x,e.y-20,'#ffa64d',22,420);shake=Math.max(shake,8);sfx('boss');if(Math.hypot(c.x-e.x,(c.y-e.y)/0.6)<120)hurt(e.dmg,'bomb');for(const o of B.en)if(o!==e&&!o.boss&&Math.hypot(o.x-e.x,(o.y-e.y)/0.6)<120)damage(o,30,false);e.hp=0;kill(e);continue}}else if(d<95){e.state='fuse';e.act=0.75}}
  e.x+=ux*m*dt;e.y+=uy*m*dt;
  // 障碍物：推出 + 沿切线绕行；冲刺撞墙会停下
  const hs=solid(e,e.h*0.3);if(hs){if(e.state==='dash'){e.state='';e.act=1.5;e.hit=0.2}else if(m>0){const tx=-e.ny,ty=e.nx,sg=(tx*dx+ty*dy)>=0?1:-1;e.x+=tx*sg*m*dt;e.y+=ty*sg*m*dt}}
  if(d<400)for(const o of B.en){if(o===e||o.hp<=0)continue;const ox=e.x-o.x;if(ox>60||ox<-60)continue;const oy3=e.y-o.y;if(oy3>60||oy3<-60)continue;const od=Math.hypot(ox,oy3);const mn=(e.h+o.h)*0.33;if(od<mn&&od>0){const w2=o.armor&&!e.armor?0.9:e.armor?0.1:0.5;e.x+=ox/od*(mn-od)*w2;e.y+=oy3/od*(mn-od)*w2}}
  if(B.arena)inRing(e);if(d<e.h*0.45+26){const hit=c.inv<=0;hurt(e.dmg,e.elite?'elite':e.type+(e.state==='dash'?'_dash':''));if(hit){const kb=e.elite?150:e.armor?0:40;e.x-=dx/d*kb;e.y-=dy/d*kb;e.dashT=0;if(e.state==='dash'){e.state='';e.act=2}}}}
 // 敌方子弹：障碍物能挡
 {let q=0;for(let i=0;i<B.ep.length;i++){const pp=B.ep[i];pp.x+=pp.vx*dt;pp.y+=pp.vy*dt;pp.life-=dt;let gone=pp.life<=0||B.endT>=0||(dt>0&&solid({x:pp.x,y:pp.y+30},6,1));if(!gone&&Math.abs(pp.x-c.x)<24&&Math.abs(pp.y-(c.y-40))<40){hurt(pp.dmg,'seed');gone=true}if(!gone)B.ep[q++]=pp}B.ep.length=q}
 let k2=0;for(let i=0;i<B.en.length;i++){const e=B.en[i];if(e.hp>0)B.en[k2++]=e;else B.free.push(e)}B.en.length=k2;
 // 拾取
 k2=0;for(let i=0;i<B.pk.length;i++){const p=B.pk[i];let keep=true;if(p.vy||p.z<0){p.vy+=900*dt;p.z+=p.vy*dt;p.x+=p.vx*dt;if(p.z>=0){p.z=0;p.vy=0;p.vx=0}}
  const dx=c.x-p.x,dy=c.y-p.y,d=Math.hypot(dx,dy);const pull=p.k!=='shrine'&&p.k!=='chest'&&(d<st.mag||p.auto);if(pull){const kk=Math.min(1,(p.auto?950:520)*dt/(d||1));p.x+=dx*kk;p.y+=dy*kk}else if(p.k==='xp'&&d<st.mag*3){const kk=Math.min(1,110*dt/(d||1));p.x+=dx*kk;p.y+=dy*kk}
  if(d<40&&dt>0){keep=false;if(p.k==='xp'){gainXP(p.v);if(Math.random()<0.3)sfx('pick')}else if(p.k==='gold'){RUN.gold+=p.v;if(Math.random()<0.5)sfx('coin')}else if(p.k==='good'){addLoot(p.g,1);sfx('pick');floatText(c.x,c.y-130,'+'+GOOD[p.g].n,'#fff',26)}
   else if(p.k==='heart'){const hh=Math.round(20*(1+0.5*st.heart));RUN.hp=Math.min(RUN.maxhp,RUN.hp+hh);floatText(c.x,c.y-130,'+'+hh,'#7be37b',32);sfx('pick')}else if(p.k==='mag'){for(const q of B.pk)if(q.k==='xp'||q.k==='gold')q.auto=1;floatText(c.x,c.y-130,'全屏吸取!','#fff',30);sfx('nova')}
   else if(p.k==='chest'){const n=RI(1,2);for(let q=0;q<n;q++){const g=lootRoll(Math.random()<0.5?1:0);addLoot(g,1);floatText(c.x,c.y-130-q*36,'+'+GOOD[g].n,'#ffd34d',30)}RUN.gold+=20;sfx('buy');burst(c.x,c.y-40,'#ffd34d',20)}
   else if(p.k==='shrine'){openShrine()}}
  if(keep)B.pk[k2++]=p}B.pk.length=k2;
 // ===== 绘制（世界坐标）=====
 cx.save();const ox=Math.round(W/2-cam.x),oy=Math.round(H*CAMY-cam.y);cx.translate(ox,oy);
 const L=cam.x-W/2,T=cam.y-H*CAMY,tile=IMG[RUN.bm.tile];
 if(tile&&tile.width){for(let x=Math.floor(L/TILE)*TILE;x<L+W;x+=TILE)for(let y=Math.floor(T/TILE)*TILE;y<T+H;y+=TILE)cx.drawImage(tile,x,y,TILE+1,TILE+1)}else{cx.fillStyle=RUN.bm.fill[0];cx.fillRect(L,T,W,H)}
 const ents=[];
 for(let i=Math.floor(L/CHUNK)-1;i<=Math.floor((L+W)/CHUNK);i++)for(let jj=Math.floor(T/CHUNK)-1;jj<=Math.floor((T+H)/CHUNK)+1;jj++){const ch=chunk(i,jj);drawGround(ch,GROUND[RUN.bm.pk]);
  for(const p of ch.p){if(p.gone||p.x<L-150||p.x>L+W+150||p.y<T-40||p.y>T+H+200)continue;ents.push({y:p.y,d:()=>{const near=p.y>c.y&&p.y-c.y<p.h&&Math.abs(p.x-c.x)<70;shadow(p.x,p.y-4,p.h*0.38);spr(pimg(p.n),p.x,p.y,p.h,false,near?0.5:1)}})}}
 if(B.arena){const a=B.arena;cx.save();cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=10;cx.setLineDash([26,18]);cx.lineDashOffset=-B.t*40;cx.beginPath();cx.ellipse(a.x,a.y,a.r,a.r*0.62,0,0,7);cx.stroke();cx.setLineDash([]);cx.strokeStyle='rgba(183,122,129,.6)';cx.lineWidth=4;cx.beginPath();cx.ellipse(a.x,a.y,a.r+10,a.r*0.62+8,0,0,7);cx.stroke();cx.restore()}
 for(const e of B.en){if(e.x<L-120||e.x>L+W+120||e.y<T-40||e.y>T+H+220)continue;ents.push({y:e.y,d:()=>drawEnemy(e)})}
 for(const p of B.pk){if(p.x<L-40||p.x>L+W+40||p.y<T-40||p.y>T+H+40)continue;ents.push({y:p.y,d:()=>drawPk(p)})}
 const anim=c.anim||(c.anim=mkCatAnim(c.face||-1));const rcat=RUN.cat||curCat();
 const ci=anim.walk?catImg('cat_walk',rcat):(c.shot>0&&rcat.id==='black'?IMG.cat_attack:catImg('cat_idle',rcat));
 ents.push({y:c.y,d:()=>{const ch=96*(RUN.cat?STAGES[catStage(Math.max(1,catLv(RUN.cat.id)))].s:1);drawAnimCat(ci,c.x,c.y,ch,anim,c.inv>0&&!c.bub?(Math.floor(now()*20)%2?0.4:1):1);
  if(c.sh||c.bub){cx.strokeStyle='rgba(120,210,255,.9)';cx.fillStyle='rgba(160,225,255,.22)';cx.lineWidth=4;cx.beginPath();cx.ellipse(c.x,c.y-48,62,66,0,0,7);cx.fill();cx.stroke()}
  cx.fillStyle='rgba(79,64,34,.55)';cx.fillRect(c.x-34,c.y+12,68,9);cx.fillStyle='#ef5b6c';cx.fillRect(c.x-33,c.y+13,66*Math.max(0,RUN.hp/RUN.maxhp),7)}});
 ents.sort((a,b)=>a.y-b.y);for(const e of ents)e.d();
 for(const [x,y] of orbs)star(x,y,14,'#ffd34d');
 for(const p of B.pr)star(p.x,p.y,11,'#fff27a');
 const seed=IMG.e_seed;if(seed&&seed.width)for(const p of B.ep)cx.drawImage(seed,p.x-14,p.y-20,28,40);
 for(const mt of B.met){const k=mt.t/0.45;cx.globalAlpha=0.35;cx.fillStyle='#ffd34d';cx.beginPath();cx.ellipse(mt.x,mt.y,60*(1-k)+20,(60*(1-k)+20)*0.6,0,0,7);cx.fill();cx.globalAlpha=1;star(mt.x+90*k,mt.y-420*k,22,'#ffd34d')}
 if(B.slash){const sl=B.slash;sl.t-=dt;cx.globalAlpha=Math.max(0,sl.t/0.28);cx.strokeStyle='#fff3b0';cx.lineWidth=26;cx.beginPath();cx.arc(sl.x,sl.y,150,sl.a-1.1,sl.a+1.1);cx.stroke();cx.strokeStyle='#e8774f';cx.lineWidth=8;cx.beginPath();cx.arc(sl.x,sl.y,170,sl.a-1,sl.a+1);cx.stroke();cx.globalAlpha=1;if(sl.t<=0)B.slash=null}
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
 setTxt('t',BUI.time,B.bossOn?'首领战':RUN.kind==='endless'?mmss(B.t):mmss(RUN.dur-B.t));BUI.xp.style.width=(RUN.xp/B.need*100)+'%';setTxt('lv',BUI.lv,'Lv.'+RUN.lv);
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
 const sq=Math.sin(e.sq)*0.06;
 if(e.state==='wind'){cx.strokeStyle='rgba(239,91,108,'+(0.35+0.25*Math.sin(now()*30))+')';cx.lineWidth=18;cx.lineCap='round';cx.beginPath();cx.moveTo(e.x,e.y-8);cx.lineTo(e.x+e.dx*300,e.y-8+e.dy*300);cx.stroke();cx.lineCap='butt'}
 if(e.state==='fuse'){cx.globalAlpha=0.25+0.25*Math.sin(now()*28);cx.fillStyle='#ef5b6c';cx.beginPath();cx.ellipse(e.x,e.y,120,72,0,0,7);cx.fill();cx.globalAlpha=1;cx.strokeStyle='#ef5b6c';cx.lineWidth=3;cx.beginPath();cx.ellipse(e.x,e.y,120,72,0,0,7);cx.stroke()}
 if(e.cast>0){cx.globalAlpha=e.cast;cx.fillStyle='#d6b0ff';cx.beginPath();cx.ellipse(e.x,e.y,70,30,0,0,7);cx.fill();cx.globalAlpha=1}
 shadow(e.x,e.y,e.h*0.42);
 if(e.elite){cx.strokeStyle='rgba(239,91,108,'+(0.5+0.3*Math.sin(now()*8))+')';cx.lineWidth=6;cx.beginPath();cx.ellipse(e.x,e.y,e.h*0.6,e.h*0.22,0,0,7);cx.stroke()}
 if(e.boss)drawTele();spr(IMG[e.boss||e.mini?RUN.bm.boss:(ENEMY[e.type]&&ENEMY[e.type].img)||e.type],e.x,e.y,e.h,false,null,1+sq+(e.hit>0?0.12:0),1-sq-(e.hit>0?0.1:0));
 if(e.hit>0){cx.globalAlpha=e.hit*4;cx.fillStyle='#fff';cx.beginPath();cx.ellipse(e.x,e.y-e.h*0.4,e.h*0.35,e.h*0.3,0,0,7);cx.fill();cx.globalAlpha=1}
 if(e.slow>0){cx.globalAlpha=0.35;cx.fillStyle='#8fd8ff';cx.beginPath();cx.ellipse(e.x,e.y-e.h*0.35,e.h*0.42,e.h*0.36,0,0,7);cx.fill();cx.globalAlpha=1}
 if(e.poison>0&&Math.random()<0.06&&parts.length<120)parts.push({x:e.x+R(-15,15),y:e.y-e.h*0.6,vx:0,vy:-60,life:0.5,c:'#9be36b',r:5});
 if(e.elite){cx.fillStyle='#ef5b6c';cx.beginPath();cx.moveTo(e.x-24,e.y-e.h*0.86);cx.lineTo(e.x-14,e.y-e.h*1.05);cx.lineTo(e.x-6,e.y-e.h*0.88);cx.moveTo(e.x+24,e.y-e.h*0.86);cx.lineTo(e.x+14,e.y-e.h*1.05);cx.lineTo(e.x+6,e.y-e.h*0.88);cx.fill()}
 if(!e.boss&&!e.elite&&e.hp<e.max){cx.fillStyle='rgba(79,64,34,.6)';cx.fillRect(e.x-26,e.y-e.h-14,52,8);cx.fillStyle='#ef5b6c';cx.fillRect(e.x-25,e.y-e.h-13,50*e.hp/e.max,6)}}
function bossAI(e,dt,sp){const c=B.cat;e.act-=dt;if(B.endT>=0)return;bossTele(e,dt);
 if(e.state==='chase'){const dx=c.x-e.x,dy=c.y-e.y,d=Math.hypot(dx,dy)||1;e.x+=dx/d*sp*dt;e.y+=dy/d*sp*dt;if(d<70)hurt(e.dmg);
  if(e.act<=0&&RUN.bm.atk.includes('slam')){const half=e.hp<e.max*0.5;if(Math.random()<0.5){e.state='windup';e.act=0.9;B.slam={x:c.x,y:c.y}}else{for(let i=0;i<(half?5:3);i++){const a=i*2.1+R(0,1);newEnemy(pick(RUN.bm.mobs),e.x+Math.cos(a)*90,e.y+Math.sin(a)*50)}floatText(e.x,e.y-210,'召唤！','#d6b0ff',34);e.act=half?2.6:3.6}}}
 else if(e.state==='windup'){e.sq+=dt*20;if(e.act<=0){e.x=B.slam.x;e.y=B.slam.y;shake=14;hitstop=0.08;sfx('boss');burst(e.x,e.y,'#d6b0ff',24,400);const dx=(c.x-e.x)/150,dy=(c.y-e.y)/90;if(dx*dx+dy*dy<1)hurt(e.dmg*1.6);B.slam=null;e.state='chase';e.act=e.hp<e.max*0.5?2.4:3.4}}}
function deathScreen(){const box=el('<div class="center"><img src="'+ic('cat_think')+'" style="height:160px"><p style="font-size:28px">黑猫体力耗尽了……<br>坚持了 '+mmss(B.t)+'，战利品会保留带回家</p><div class="row"></div></div>');const row=box.lastChild;
 if(!RUN.revived){row.appendChild(adBtn('看广告 复活','revive',()=>{RUN.revived=1;RUN.hp=RUN.maxhp*0.6;m.remove();B.paused=false;lastT=now();B.endT=-1;B.ended=0;B.dead=false;B.cat.inv=3;B.cat.bub=3;for(const e of B.en){if(e.boss)continue;const d=Math.hypot(e.x-B.cat.x,e.y-B.cat.y);if(d<260){e.x+=(e.x-B.cat.x)/(d||1)*200;e.y+=(e.y-B.cat.y)/(d||1)*160}}banner('复活！')}))}
 const end=el('<button class="btn cream">结算回家</button>');end.onclick=()=>{m.remove();endRun(false)};row.appendChild(end);B.paused=true;const m=modal('冒险结束',box,{close:false});track('death',{t:Math.round(B.t)})}
// ---- 结算 ----
function endRun(win,retreat){const tSurv=B?B.t:0;const bm0=RUN.bm;mode='map';B=null;ui.innerHTML='';parts.length=0;floats.length=0;const bi=RUN.bi;
 const rw=TIERS[RUN.tier].rw,kind=RUN.kind;const bonus=win?Math.round((80+bi*40)*rw)+(kind==='daily'?300:0):0;let rec='';const xp=Math.round(tSurv/8)+RUN.lv*2+(win?30:0);
 const mins=Math.floor(tSurv/60*rw);for(let i=0;i<mins;i++)addLoot(lootRoll(0),1);// 每坚持 1 分钟带回 1 件商品
  if(win&&kind==='daily'){S.stats.daily++;S.dch.won=today();S.stats.wins++;for(let i=0;i<RI(1,3);i++)addLoot(lootRoll(Math.random()<0.4?2:0),1)}// 神秘种子奖励
 else if(win){S.stats.wins++;addLoot(lootRoll(bi>=2||RUN.tier?3:2),1);const was=S.cleared[bi]||0;if(was<RUN.tier+1){S.cleared[bi]=RUN.tier+1;setTimeout(()=>toast(!was&&BIOMES[bi+1]?'解锁第 '+(bi+2)+' 章：'+BIOMES[bi+1].n+'！':TIERS[RUN.tier+1]?'解锁 '+bm0.n+' · '+TIERS[RUN.tier+1].n+' 难度！':'全难度通关！'),600)}}
 if(kind==='endless'){const t=Math.round(tSurv);if(t>S.endBest){S.endBest=t;rec='新纪录！'}S.endTop.push({t,k:RUN.kills,lv:RUN.lv,d:today()});S.endTop.sort((a,b)=>b.t-a.t);S.endTop.length=Math.min(5,S.endTop.length)}
 if(kind==='normal')S.bestT[bi]=Math.max(S.bestT[bi]||0,Math.round(tSurv));S.stats.best=Math.max(S.stats.best,Math.round(tSurv));
 const loot=Object.entries(RUN.loot);let mult=1;
 const box=el('<div class="center"><img src="'+ic(win?'cat_happy':'cat_idle')+'" style="height:150px"><div style="font-size:30px;font-weight:900;color:'+(win?'#f0a91e':'#7a5a32')+'">'+(win?'冒险胜利！':retreat?'安全撤退':'冒险结束')+(rec?' · '+rec:'')+'</div><p class="note">'+(kind==='endless'?'无尽 ':kind==='daily'?'每日挑战 ':RUN.tier?TIERS[RUN.tier].n+' ':'')+'坚持 '+mmss(tSurv)+' · 击败 '+RUN.kills+' 只史莱姆 · 等级 '+RUN.lv+'</p><div class="loot" id="lt"></div><p style="font-size:28px">金币 <b id="lg"></b> · 经验 +'+xp+'</p><div class="row" id="lr"></div></div>');
 const drawL=()=>{box.querySelector('#lt').innerHTML=loot.length?loot.map(([g,n])=>'<div style="border-color:'+RARC[GOOD[g].r]+'"><img src="'+ic('g_'+g)+'"><i>x'+n*mult+'</i></div>').join(''):'<p class="note">这次没有捡到商品</p>';box.querySelector('#lg').textContent='+'+(Math.round(RUN.gold*(retreat?0.5:1))+bonus)*mult};drawL();
 const row=box.querySelector('#lr');const take=el('<button class="btn">收下</button>');
 take.onclick=()=>{sfx('buy');const g2=(Math.round(RUN.gold*(retreat?0.5:1))+bonus)*mult;for(const [g,n] of loot)addGood(g,n*mult);S.coins+=g2;S.stats.earned+=g2;addXP(xp);const wasFirst=!S.firstRunDone;S.firstRunDone=1;if(S.tut<4)S.tut=4;track('run_end',{win,t:Math.round(tSurv),kills:RUN.kills,tier:RUN.tier,kind:RUN.kind});if(achReady())setTimeout(()=>toast('有成就可以领取啦 🏆'),900);RUN=null;save();m.remove();buildHome();if(wasFirst)toast('战利品已放进仓库')};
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

// ===== v0.4：猫咪屋 / 货架选择 / 场景粒子 / 首领招式 =====
const curCat=()=>CATS.find(c=>c.id===S.cat)||CATS[0];
const catLv=id=>S.cats[id]||0;
function catImg(moodImg,catObj){const c=catObj||curCat();if(moodImg==='cat_walk')return IMG[c.walk]||pimg(c.walk);return c.id==='black'?(IMG[moodImg]||IMG.cat_idle):(IMG[c.img]||pimg(c.img))}
function catScale(){return STAGES[catStage(catLv(curCat().id)||1)].s}
function drawCatDeco(x,y,h){const st=catStage(catLv(curCat().id)||1),t=now();
 if(st===2){cx.globalAlpha=0.28+0.12*Math.sin(t*3);cx.fillStyle='#ffd34d';cx.beginPath();cx.ellipse(x,y,h*0.48,h*0.16,0,0,7);cx.fill();cx.globalAlpha=1}
 else if(st===1){for(let i=0;i<3;i++){const a=t*2+i*2.1;cx.fillStyle='#fff6b0';cx.globalAlpha=0.55+0.35*Math.sin(t*5+i);cx.beginPath();cx.arc(x+Math.cos(a)*h*0.42,y-h*0.55+Math.sin(a)*h*0.2,3,0,7);cx.fill()}cx.globalAlpha=1}}
let pet=0;const hearts=[];
cv.addEventListener('pointerdown',ev=>{
 if(mode!=='home'||ui.querySelector('.mask'))return;
 const [x,y]=toLocal(ev);
 if(Math.abs(x-catScr()[0])<62&&y<catScr()[1]+18&&y>catScr()[1]-125){
  HCAT.pid=ev.pointerId;HCAT.sx=x;HCAT.sy=y;HCAT.ox=catScr()[0]-x;HCAT.oy=catScr()[1]-y;HCAT.moved=false;HCAT.drag=false;HCAT.tx=HCAT.ty=null;
  try{cv.setPointerCapture(ev.pointerId)}catch(e){}
  ev.preventDefault();return;
 }
 const [bu,bv]=screenToBg(x,y),ly=bv*1280,lx=bu*720,dy=skDy();
 if(ly>540+dy&&ly<1060+dy&&lx>30&&lx<700){
  const [tx,ty]=clampIsland(lx,ly);
  HCAT.tx=tx;HCAT.ty=ty;HCAT.tapRing={x:tx,y:ty,t:0};sfx('click');
 }
});
addEventListener('pointermove',ev=>{
 if(mode!=='home'||HCAT.pid!==ev.pointerId)return;
 const [x,y]=toLocal(ev);
 if(!HCAT.moved&&Math.hypot(x-HCAT.sx,y-HCAT.sy)>8){HCAT.moved=true;HCAT.drag=true;sfx('pick')}
 if(HCAT.drag){const b=screenToBg(x+HCAT.ox,y+HCAT.oy);const [nx,ny]=clampIsland(b[0]*720,b[1]*1280);HCAT.x=nx;HCAT.y=ny;ev.preventDefault()}
});
function endHomeCat(ev){
 if(HCAT.pid!==ev.pointerId)return;
 const oy=homeY();
 if(HCAT.drag){
  HCAT.drag=false;HCAT.dropSq=1;sfx('click');
  S.catPos=[+(HCAT.x/720).toFixed(4),+(HCAT.y/1280).toFixed(4)];save();
  for(let i=0;i<5;i++)parts.push({x:catScr()[0]+R(-16,16),y:catScr()[1]-2,vx:R(-45,45),vy:R(-40,-15),life:R(.2,.38),c:'rgba(246,236,214,.9)',r:R(4,7)});
 }else{
  pet=0.6;catMood={s:'happy',t:1.2};sfx('buy');vib(10);
  for(let i=0;i<5;i++)hearts.push({x:catScr()[0]+R(-30,30),y:catScr()[1]-100,vy:R(-90,-50),life:1.2});
  S.pets=(S.pets||0)+1;save();
 }
 HCAT.pid=null;
}
addEventListener('pointerup',endHomeCat);addEventListener('pointercancel',endHomeCat);
const AMB=[];
function ambient(dt,sk){
 const fx=sk.fx,n={fly:5,leaf:7,star:8,petal:8,snow:8,mote:8,bubble:8,steam:6,sparkle:8,spore:7}[fx]||0;
 while(AMB.length<n)AMB.push({x:R(40,W-40),y:R(80,H-240),v:R(.55,1),ph:R(0,6.28),r:R(0,6.28)});
 if(AMB.length>n)AMB.length=n;
 const t=now();
 cx.save();
 for(const p of AMB){
  if(fx==='star'){
   p.x+=Math.cos(t*0.55+p.ph)*dt*14;p.y+=Math.sin(t*0.8+p.ph)*dt*10;
   const a=0.25+0.65*Math.pow(0.5+0.5*Math.sin(t*2.2+p.ph),2);
   cx.globalAlpha=a*0.28;cx.fillStyle='#e8ff9c';cx.beginPath();cx.arc(p.x,p.y,8,0,7);cx.fill();
   cx.globalAlpha=a;cx.fillStyle='#f6ffd0';cx.beginPath();cx.arc(p.x,p.y,2.6,0,7);cx.fill();
  }else if(fx==='mote'){
   p.y-=dt*10*p.v;if(p.y<60){p.y=H-260;p.x=R(40,W-40)}
   const a=0.2+0.75*Math.pow(0.5+0.5*Math.sin(t*2.6+p.ph),2),s=4+p.v*3.5;
   cx.globalAlpha=a;cx.fillStyle='#fff6c8';
   cx.beginPath();cx.moveTo(p.x,p.y-s);cx.lineTo(p.x+s*0.28,p.y-s*0.28);cx.lineTo(p.x+s,p.y);cx.lineTo(p.x+s*0.28,p.y+s*0.28);cx.lineTo(p.x,p.y+s);cx.lineTo(p.x-s*0.28,p.y+s*0.28);cx.lineTo(p.x-s,p.y);cx.lineTo(p.x-s*0.28,p.y-s*0.28);cx.closePath();cx.fill();
  }else if(fx==='petal'){
   p.y+=dt*34*p.v;p.x+=Math.sin(t*1.1+p.ph)*dt*24-dt*8;p.r+=dt*1.4*p.v;
   if(p.y>H-180){p.y=60;p.x=R(40,W-40)}
   cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.globalAlpha=0.82;cx.fillStyle=p.v>0.75?'#ffc2d8':'#ff9ec0';
   cx.beginPath();cx.moveTo(0,-6);cx.bezierCurveTo(6,-4,6,5,0,7);cx.bezierCurveTo(-6,5,-6,-4,0,-6);cx.fill();cx.restore();
  }else if(fx==='snow'){
   p.y+=dt*36*p.v;p.x+=Math.sin(t*0.9+p.ph)*dt*18;
   if(p.y>H-180){p.y=60;p.x=R(40,W-40)}
   const r=2.5+p.v*2;cx.globalAlpha=0.85;cx.strokeStyle='#fff';cx.lineWidth=1.5;
   cx.beginPath();for(let k=0;k<3;k++){const an=k*1.047+p.ph;cx.moveTo(p.x-Math.cos(an)*r,p.y-Math.sin(an)*r);cx.lineTo(p.x+Math.cos(an)*r,p.y+Math.sin(an)*r)}cx.stroke();
  }else if(fx==='leaf'){
   p.y-=dt*14*p.v;p.x+=Math.sin(t*0.8+p.ph)*dt*12;
   if(p.y<80){p.y=H-240;p.x=R(50,W-50)}
   const a=0.35+0.45*Math.sin(t*2+p.ph);
   cx.globalAlpha=a*0.3;cx.fillStyle='#ffd27a';cx.beginPath();cx.arc(p.x,p.y,6.5,0,7);cx.fill();
   cx.globalAlpha=a;cx.fillStyle='#fff3c4';cx.beginPath();cx.arc(p.x,p.y,2.2,0,7);cx.fill();
  }else if(fx==='bubble'){
   p.y-=dt*26*p.v;p.x+=Math.sin(t*1.4+p.ph)*dt*12;
   if(p.y<80){p.y=H-220;p.x=R(50,W-50)}
   const r=3+p.v*4;cx.globalAlpha=0.55;cx.strokeStyle='#e8fbff';cx.lineWidth=1.6;cx.beginPath();cx.arc(p.x,p.y,r,0,7);cx.stroke();
   cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x-r*0.35,p.y-r*0.35,r*0.28,0,7);cx.fill();
  }else if(fx==='steam'){
   p.y-=dt*20*p.v;p.x+=dt*10;
   if(p.y<80||p.x>W-40){p.y=R(420,620);p.x=R(240,520)}
   cx.globalAlpha=0.22*(1-Math.abs((p.y-300)/350));cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x,p.y,5+p.v*5,0,7);cx.fill();
  }else if(fx==='sparkle'){
   p.y-=dt*12*p.v;if(p.y<80){p.y=H-240;p.x=R(40,W-40)}
   const a=0.3+0.6*Math.pow(0.5+0.5*Math.sin(t*3+p.ph),2),s=3.5+p.v*3;
   cx.globalAlpha=a;cx.fillStyle=p.v>0.75?'#ffd6ec':'#fff5b8';
   cx.beginPath();cx.moveTo(p.x,p.y-s);cx.lineTo(p.x+s*0.3,p.y-s*0.3);cx.lineTo(p.x+s,p.y);cx.lineTo(p.x+s*0.3,p.y+s*0.3);cx.lineTo(p.x,p.y+s);cx.lineTo(p.x-s*0.3,p.y+s*0.3);cx.lineTo(p.x-s,p.y);cx.lineTo(p.x-s*0.3,p.y-s*0.3);cx.closePath();cx.fill();
  }else if(fx==='spore'){
   p.y-=dt*12*p.v;p.x+=Math.sin(t*1.1+p.ph)*dt*14;
   if(p.y<100){p.y=H-240;p.x=R(50,W-50)}
   const a=0.35+0.45*Math.sin(t*2.4+p.ph);
   cx.globalAlpha=a;cx.fillStyle=p.v>0.75?'#d4ff9e':'#fff3b0';cx.beginPath();cx.arc(p.x,p.y,2.5,0,7);cx.fill();
  }else if(fx==='fly'){
   p.x+=dt*14*p.v;p.y+=Math.sin(t*0.9+p.ph)*dt*8;
   if(p.x>W-30){p.x=30;p.y=R(120,H-360)}
   const a=0.25+0.3*Math.sin(t*1.8+p.ph);
   cx.globalAlpha=a;cx.fillStyle='#fffdf0';cx.beginPath();cx.arc(p.x,p.y,2.2,0,7);cx.fill();
  }
 }
 cx.restore();
}
// 左侧木制三层展示架：覆盖背景固有货架，实时展示已上架商品
const hops=[];
function drawShelfItem(sx,sy,slot,idx,h=44){
 if(!slot||slot.n<=0)return;
 const g=GOOD[slot.g],im=gimg(slot.g);
 cx.fillStyle='rgba(35,20,10,0.32)';cx.beginPath();cx.ellipse(sx,sy+1,17*h/44,5.5*h/44,0,0,7);cx.fill();
 if(g&&g.r>=2){cx.save();cx.globalAlpha=0.22+0.16*Math.sin(now()*4+idx);cx.fillStyle=RARC[g.r];cx.beginPath();cx.ellipse(sx,sy-20,19,19,0,0,7);cx.fill();cx.restore()}
 if(im&&im.width){const w=h*im.width/im.height,t=skin().tint;if(t&&t!=='none'&&'filter' in cx)cx.filter=t;cx.drawImage(im,sx-w/2,sy-h,w,h);cx.filter='none'}
}
function shelfSlots(sh){const s=sh.slots;if(s.length!==6)return s;const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];return s.concat([mid(s[2],s[3]),mid(s[0],s[1]),mid(s[4],s[5])])}
function drawDisplayShelf(){
 const sh=skin().shelf,st=S.shelves;
 cx.save();
 const sl=shelfSlots(sh),many=st.length>6,hh=many?36:44;
 sl.forEach(([u,v],idx)=>{const [sx,sy]=bgToScreen(u,v);drawShelfItem(sx,sy,st[idx],idx,hh)});
 cx.restore();
 for(let i=hops.length-1;i>=0;i--){const h=hops[i];h.t+=1/60;const k=h.t/0.8;if(k>=1){hops.splice(i,1);continue}spr(gimg(h.g),h.x+(h.tx-h.x)*k,h.y+(h.ty-h.y)*k-Math.sin(k*3.14)*80,44,false,1-k*0.6)}
}
function openSlot(i){const s=S.shelves[i];const box=el('<div class="list"></div>');const m=modal(s&&s.n>0?'货架第 '+(i+1)+' 格':'选择上架商品',box);
 const pickList=(title)=>{box.innerHTML='';const ids=Object.keys(S.inv).filter(k=>S.inv[k]>0).sort((a,b)=>GOOD[b].p-GOOD[a].p);if(!ids.length){box.appendChild(el('<p class="center note">仓库空了，去冒险带回战利品吧</p>'));return}
  if(title)box.appendChild(el('<p class="center note">'+title+'</p>'));
  for(const id of ids){const g=GOOD[id];const li=el('<div class="li"><img src="'+ic('g_'+id)+'" style="width:80px;height:80px;object-fit:contain"><div class="t"><b style="color:'+RARC[g.r]+'">'+g.n+'</b><br><span class="note">'+RAR[g.r]+' · 售价约 '+salePrice(id)+' · 仓库 x'+S.inv[id]+'</span></div></div>');
   const b=el('<button class="btn sm">上架</button>');b.onclick=()=>{const cur=S.shelves[i];if(cur&&cur.n>0)S.inv[cur.g]=(S.inv[cur.g]||0)+cur.n;const k=Math.min(capN(),S.inv[id]);S.shelves[i]={g:id,n:k};S.inv[id]-=k;if(S.inv[id]<=0)delete S.inv[id];sfx('pick');toast('上架 '+g.n+' x'+k);if(S.tut===4){S.tut=5;spawnT=1.5;tutStep()}save();m.remove();refreshHome()};li.appendChild(b);box.appendChild(li)}};
 if(!(s&&s.n>0)){pickList();return}
 const g=GOOD[s.g];box.appendChild(el('<div class="center"><img src="'+ic('g_'+s.g)+'" style="width:120px;height:120px;object-fit:contain"><p><b style="color:'+RARC[g.r]+'">'+g.n+'</b> x'+s.n+' / '+capN()+'</p></div>'));
 const row=el('<div class="row"></div>');const bt=(t,f,c)=>{const b=el('<button class="btn sm'+(c?' cream':'')+'">'+t+'</button>');b.onclick=()=>{sfx('click');f()};row.appendChild(b)};
 bt('下架',()=>{S.inv[s.g]=(S.inv[s.g]||0)+s.n;S.shelves[i]=null;toast('已下架，回到仓库');save();m.remove();refreshHome()},1);
 bt('补货',()=>{const k=Math.min(capN()-s.n,S.inv[s.g]||0);if(!k){toast('仓库里没有更多「'+g.n+'」了');return}s.n+=k;S.inv[s.g]-=k;if(S.inv[s.g]<=0)delete S.inv[s.g];toast('补货 +'+k);save();m.remove();refreshHome()});
 bt('换货',()=>pickList('选一件替换「'+g.n+'」（原商品回到仓库）'));box.appendChild(row)}
function openCats(){const box=el('<div class="list"></div>');const m=modal('猫咪屋',box);const draw=()=>{box.innerHTML='';box.appendChild(el('<p class="center note">金币 '+fmt(S.coins)+' · 选一只猫出发冒险，花金币培养它长大</p>'));
 CATS.forEach(c=>{const lv=catLv(c.id),own=lv>0,st=STAGES[catStage(lv||1)];
  const li=el('<div class="li" style="gap:12px"><img src="'+ic(c.img)+'" style="width:82px;height:82px;object-fit:contain;flex:none"><div class="t" style="min-width:0"><b style="color:'+c.c+'">'+c.n+'</b> '+(own?'Lv.'+lv+' · '+st.n:'')+'<br><span class="note" style="font-size:21px">'+c.sk+'：'+c.d+'</span></div></div>');
  const col=el('<div style="display:flex;flex-direction:column;gap:6px"></div>');const bt=(t,f,cls,dis)=>{const b=el('<button class="btn sm'+(cls?' '+cls:'')+'"'+(dis?' disabled':'')+' style="min-width:120px;font-size:22px">'+t+'</button>');b.onclick=()=>{if(dis)return;sfx('click');f()};col.appendChild(b)};
  if(own){bt(S.cat===c.id?'出战中':'出战',()=>{S.cat=c.id;save();draw()},S.cat===c.id?'cream':'',S.cat===c.id);
   if(lv<CAT_MAX){const k=catCost(lv);bt('培养 '+fmt(k),()=>{if(S.coins<k){toast('金币不够');sfx('bad');return}S.coins-=k;S.cats[c.id]=lv+1;const ns=catStage(lv+1);if(ns>catStage(lv))banner(c.n+' 长大了！','成为 '+STAGES[ns].n);sfx('lvl');save();draw();refreshHome()},'',S.coins<k)}else bt('已满级',()=>{},'cream',1)}
  else{const okC=!c.clear||(S.cleared[c.clear]||0)>=1;const adOk=c.ads&&S.ads>=c.ads;
   if(adOk)bt('免费领取',()=>{S.cats[c.id]=1;S.cat=c.id;save();draw()});
   else bt(okC?fmt(c.cost)+' 金币':'通关第 '+(c.clear+1)+' 章',()=>{if(S.coins<c.cost){toast('金币不够');sfx('bad');return}S.coins-=c.cost;S.cats[c.id]=1;S.cat=c.id;sfx('lvl');banner('新伙伴：'+c.n,c.sk);save();draw();refreshHome()},'',!okC||S.coins<c.cost);
   if(c.ads)col.appendChild(el('<span class="note" style="font-size:18px">或看广告 '+Math.min(S.ads,c.ads)+'/'+c.ads+'</span>'));
   const ab=adBtn('试用 1 局','cat_trial',()=>{S.trial=c.id;toast('下一局使用 '+c.n+'（试用）');save();draw()},'sm');col.appendChild(ab)}
  li.appendChild(col);box.appendChild(li)})};draw()}
// 首领招式：先画危险区，再落下伤害
function bossTele(e,dt){const T=B.tele||(B.tele=[]),c=B.cat;
 for(let i=T.length-1;i>=0;i--){const t=T[i];t.t-=dt;if(t.t<=0){T.splice(i,1);burst(t.x,t.y,RUN.bm.bc,10,300);shake=Math.max(shake,6);
  if(t.k==='c'){const dx=(c.x-t.x)/t.r,dy=(c.y-t.y)/(t.r*0.6);if(dx*dx+dy*dy<1)hurt(e.dmg*1.2)}
  else{const px=c.x-t.x,py=c.y-t.y,u=px*t.dx+py*t.dy,v=Math.abs(px*t.dy-py*t.dx);if(u>0&&u<t.len&&v<t.w)hurt(e.dmg*1.2)}}}
 if(e.atkT===undefined)e.atkT=2.5;e.atkT-=dt;if(e.atkT>0)return;const half=e.hp<e.max*0.5;e.atkT=half?2.6:3.6;const a=pick(RUN.bm.atk),D=1.1;
 if(a==='ring'){T.push({k:'c',x:e.x,y:e.y,r:half?300:230,t:D});floatText(e.x,e.y-220,RUN.bm.id==='snow'?'冰霜新星！':'孢子环！',RUN.bm.bc,32)}
 else if(a==='rain'||a==='tele'){if(a==='tele'){e.x=c.x+R(-260,260);e.y=c.y+R(-220,220);burst(e.x,e.y-80,'#b46be0',20,300);floatText(e.x,e.y-220,'瞬移！','#b46be0',32)}for(let i=0;i<(half?7:5);i++)T.push({k:'c',x:c.x+R(-200,200),y:c.y+R(-180,180),r:70,t:D+i*0.12})}
 else if(a==='cross'||a==='spiral'){const n=a==='spiral'?8:4,o=a==='spiral'?R(0,1):(Math.random()<0.5?0:0.785);for(let i=0;i<n;i++){const an=o+i*6.283/n;T.push({k:'l',x:e.x,y:e.y,dx:Math.cos(an),dy:Math.sin(an),len:700,w:28,t:D})}floatText(e.x,e.y-220,a==='spiral'?'星旋！':'晶光十字！',RUN.bm.bc,32)}
 else if(a==='dash'){const dx=c.x-e.x,dy=c.y-e.y,d=Math.hypot(dx,dy)||1;T.push({k:'l',x:e.x,y:e.y,dx:dx/d,dy:dy/d,len:Math.min(600,d+150),w:40,t:D,dash:e});setTimeout(()=>{if(B&&e.hp>0){e.x+=dx/d*Math.min(450,d);e.y+=dy/d*Math.min(450,d)}},D*1000);for(let i=0;i<3;i++)newEnemy(RUN.bm.mobs[0],e.x+R(-80,80),e.y+R(-50,50))}
 else if(a==='slam'){T.push({k:'c',x:c.x,y:c.y,r:150,t:D});T.push({k:'c',x:c.x,y:c.y,r:320,t:D+0.5})}
 else if(a==='summon'){for(let i=0;i<(half?5:3);i++){const an=i*2.1+R(0,1);newEnemy(pick(RUN.bm.mobs),e.x+Math.cos(an)*90,e.y+Math.sin(an)*50)}floatText(e.x,e.y-210,'召唤！','#d6b0ff',34)}}
function drawTele(){const T=B.tele;if(!T)return;const p=0.35+0.25*Math.sin(now()*25);cx.fillStyle='rgba(239,91,108,'+p*0.5+')';cx.strokeStyle='rgba(239,91,108,.9)';cx.lineWidth=3;
 for(const t of T){if(t.k==='c'){cx.beginPath();cx.ellipse(t.x,t.y,t.r,t.r*0.6,0,0,7);cx.fill();cx.stroke()}else{cx.save();cx.translate(t.x,t.y);cx.rotate(Math.atan2(t.dy,t.dx));cx.fillRect(0,-t.w,t.len,t.w*2);cx.strokeRect(0,-t.w,t.len,t.w*2);cx.restore()}}}
function applyCat(){let c=curCat();if(S.trial){c=CATS.find(x=>x.id===S.trial)||c;S.trial='';RUN.trial=c.id}RUN.cat=c;const lv=Math.max(1,catLv(c.id));RUN.catAtk=1+0.05*(lv-1);const add=6*(lv-1);RUN.maxhp+=add;RUN.hp+=add;for(const k of c.cards)addCard(k)}
if(location.hash==='#qa')window.QA={startRun:(i,t)=>startRun(BIOMES[i],t||0),boss:()=>startBoss(),cats:openCats,slot:openSlot,skins:openSkins,biome:openBiome,S:()=>S,HCAT:()=>HCAT,B:()=>B,catScreen:()=>catScr(),bg:()=>({...BGR}),oy:()=>homeY(),skins:()=>SKINS,setSkin:id=>{S.skin=id;initHomeCat();refreshHome()},stockDemo:()=>{S.up.shelf=3;S.shelves=[{g:'mushroom',n:7},{g:'potion_blue',n:2},{g:'coin_pouch',n:3},{g:'gem_blue',n:4},{g:'star_wand',n:1},null];refreshHome()},joy:(dx,dy)=>{if(B)B.joy={ox:360,oy:800,x:360+dx,y:800+dy,id:99}},joyOff:()=>{if(B)B.joy=null}};
