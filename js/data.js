// 静态数据：商品、卡牌、关卡、升级、事件
export const GOODS=[
 {id:'mushroom',n:'香菇',p:8,r:0,b:0},{id:'jelly_green',n:'青苹果冻',p:10,r:0,b:0},{id:'potion_green',n:'草药水',p:18,r:1,b:0},{id:'sword',n:'勇者小剑',p:70,r:2,b:0},
 {id:'jelly_pink',n:'草莓果冻',p:14,r:0,b:1},{id:'potion_red',n:'红莓药水',p:22,r:1,b:1},{id:'scroll',n:'云端古卷',p:36,r:1,b:1},{id:'key_gold',n:'金钥匙',p:60,r:2,b:1},
 {id:'potion_blue',n:'星露药水',p:26,r:1,b:2},{id:'coin_pouch',n:'招财钱袋',p:48,r:1,b:2},{id:'gem_blue',n:'晶洞蓝宝',p:95,r:2,b:2},{id:'star_wand',n:'星星魔杖',p:140,r:3,b:2},
];
export const GOOD=Object.fromEntries(GOODS.map(g=>[g.id,g]));
export const RAR=['普通','稀有','史诗','传说'];
export const RARC=['#9aa38a','#4fa3e8','#b46be0','#f0a91e'];
export const BIOMES=[
 {id:'mushroom',n:'蘑菇森林',bg:'bg_mushroom',lv:1,hp:1,arena:[362,640,255,140],fill:['#a8e6fb','#cdf3fb']},
 {id:'ruins',n:'云端遗迹',bg:'bg_ruins',lv:3,hp:1.7,arena:[360,610,240,135],fill:['#a8e6fb','#d6f5fb']},
 {id:'crystal',n:'水晶洞窟',bg:'bg_crystal',lv:5,hp:2.6,arena:[372,640,230,135],fill:['#a8e6fb','#d0f2fb']},
];
export const TAGS={claw:{n:'爪',c:'#e8774f'},star:{n:'星',c:'#e9b52a'},magic:{n:'魔',c:'#8f6be0'},guard:{n:'护',c:'#5fae5a'},luck:{n:'运',c:'#e86fa8'}};
export const SETS={
 claw:['攻速 +25%','攻击 +50%'],star:['子弹 +1','环绕星 +2'],magic:['异常伤害 x2','闪电必定弹射'],guard:['每次升级回复 10% 生命','受伤再 -25%'],luck:['暴击伤害 x3','掉落 +50%'],
};
export const CARDS={
 atk:{n:'锋利猫爪',d:'攻击 +25%',ic:'up_attack',tag:'claw',r:0,max:8},
 spd:{n:'疾风猫步',d:'攻速 +20%，移速 +6%',ic:'up_speed',tag:'claw',r:0,max:8},
 hp:{n:'元气小鱼干',d:'生命上限 +25，并回复 25',ic:'up_health',tag:'guard',r:0,max:8},
 def:{n:'软垫护甲',d:'受到伤害 -12%',ic:'up_defense',tag:'guard',r:0,max:5},
 mag:{n:'招财磁铁',d:'拾取范围 +60%，金币 +15%',ic:'up_magnet',tag:'luck',r:0,max:5},
 multi:{n:'星星分裂',d:'每次多发射 1 颗星星',ic:'up_multi',tag:'star',r:1,max:5},
 pierce:{n:'穿心星',d:'星星穿透 +1 个敌人',ic:'c_pierce',tag:'star',r:1,max:4},
 crit:{n:'幸运暴击',d:'暴击率 +12%',ic:'c_crit',tag:'luck',r:1,max:6},
 poison:{n:'毒果冻',d:'命中后中毒，3 秒持续伤害',ic:'c_poison',tag:'magic',r:1,max:6},
 frost:{n:'冰晶',d:'命中后减速 40%，叠加更久',ic:'c_frost',tag:'magic',r:1,max:5},
 leech:{n:'吸血爱心',d:'每击杀回复 2 生命',ic:'c_leech',tag:'guard',r:1,max:5},
 pulse:{n:'震荡波',d:'每 3 秒向四周释放冲击波',ic:'c_pulse',tag:'magic',r:1,max:5},
 chain:{n:'连锁闪电',d:'25% 几率弹射闪电',ic:'c_chain',tag:'magic',r:2,max:4},
 orbit:{n:'环绕星',d:'身边多 1 颗旋转护身星',ic:'c_orbit',tag:'star',r:2,max:5},
 bomb:{n:'爆爆果实',d:'击杀 30% 几率爆炸',ic:'c_bomb',tag:'luck',r:2,max:3},
 shield:{n:'泡泡护盾',d:'每 8 秒获得一层护盾',ic:'s_shield',tag:'guard',r:2,max:3},
 nova:{n:'超新星',d:'星爆伤害 +60%，冷却 -25%',ic:'s_nova',tag:'star',r:3,max:2},
 king:{n:'猫王之爪',d:'攻击 +60%，子弹 +1',ic:'up_attack',tag:'claw',r:3,max:2},
 nine:{n:'九命猫',d:'倒下时复活一次（50% 生命）',ic:'up_health',tag:'guard',r:3,max:1},
};
export const UPS={
 shelf:{n:'货架扩建',ic:'ui_14',max:8,base:60,g:1.7,d:l=>'货架 '+(3+Math.ceil(l/2))+' 格 · 每格 '+(5+l*2)+' 件',perk:''},
 sign:{n:'闪亮招牌',ic:'g_coin_pouch',max:15,base:80,g:1.55,d:l=>'售价 +'+(l*12)+'%',perk:l=>'冒险金币 +'+(l*8)+'%'},
 ad:{n:'飞船广告牌',ic:'g_scroll',max:10,base:100,g:1.6,d:l=>'顾客频率 +'+Math.round((1/Math.pow(0.92,l)-1)*100)+'%',perk:''},
 boat:{n:'码头飞船',ic:'boat_small',max:2,cost:[400,2200],d:l=>['小飞船','中型飞船','豪华飞船'][l]+' · 特殊顾客更常来',perk:l=>l?('冒险开局 '+(l>1?'稀有':'普通')+'卡 x1'):'' },
 train:{n:'猫猫训练',ic:'cat_attack',max:20,base:120,g:1.5,d:l=>'冒险 攻击 +'+(l*8)+'% 生命 +'+(l*8),perk:l=>''},
};
export const DAILY=[{c:60},{g:2},{c:120},{g:3},{c:200},{g:4,rare:1},{c:400,g:2,rare:1}];
export const LV_UNLOCK={3:'解锁新关卡：云端遗迹',5:'解锁新关卡：水晶洞窟',8:'解锁皮肤：夜色茶屋'};
export const SKINS=[
 {id:'day',n:'晴空花园',bg:'bg_home',fill:['#a5e9fc','#c9f6fd'],need:'默认'},
 {id:'sunset',n:'黄昏树屋',bg:'bg_sunset',fill:['#f4b48e','#f9c9a7'],ads:5,need:'累计看 5 次广告'},
 {id:'night',n:'夜色茶屋',bg:'bg_night',fill:['#3d2f7c','#6a4fb0'],ads:10,lv:8,need:'累计看 10 次广告 或 达到 8 级'},
];
export const NPCS={
 rabbit:{img:'npc_rabbit',n:'兔兔'},fox:{img:'npc_fox',n:'狐狸'},bear:{img:'npc_bear',n:'小熊'},
 rich:{img:'npc_rich_pig',n:'富豪猪',tag:'有钱大客'},haggler:{img:'npc_haggler_raccoon',n:'浣熊',tag:'砍价高手'},collector:{img:'npc_collector_owl',n:'猫头鹰',tag:'收藏家'},
};
