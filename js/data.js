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
 {id:'mushroom',n:'蘑菇森林',bg:'bg_mushroom',lv:1,hp:1,dmg:1,dens:1,arena:[362,640,255,140],fill:['#a8e6fb','#cdf3fb']},
 {id:'ruins',n:'云端遗迹',bg:'bg_ruins',lv:3,hp:1.8,dmg:1.15,dens:1.1,arena:[360,610,240,135],fill:['#a8e6fb','#d6f5fb']},
 {id:'crystal',n:'水晶洞窟',bg:'bg_crystal',lv:5,hp:2.8,dmg:1.35,dens:1.2,arena:[372,640,230,135],fill:['#a8e6fb','#d0f2fb']},
];
export const TAGS={claw:{n:'爪',c:'#e8774f',t:'猫爪爆发',d:'攻击 / 攻速 / 暴击，单体伤害最高'},star:{n:'星',c:'#e9b52a',t:'星星弹幕',d:'子弹 / 穿透 / 环绕星，清怪最快'},magic:{n:'魔',c:'#8f6be0',t:'元素魔法',d:'中毒 / 冰冻 / 闪电 / 冲击波，控场'},guard:{n:'护',c:'#5fae5a',t:'铁壁生存',d:'护盾 / 护甲 / 回复，最耐打'}};
// 流派效果：集齐 2 / 4 种同流派卡
export const SETS={claw:['攻速 +20%','暴击伤害 x3，攻击 +30%'],star:['子弹 +1','环绕星 +2，穿透 +1'],magic:['异常伤害 x2','闪电必定弹射，冲击波范围 +50%'],guard:['升级回复 15% 生命','受伤 -20%，每秒回复 +1']};
export const CARDS={
 atk:{n:'锋利猫爪',d:'攻击 +25%',ic:'up_attack',tag:'claw',r:0,max:8},
 spd:{n:'疾风猫步',d:'攻速 +20%，移速 +6%',ic:'up_speed',tag:'claw',r:0,max:8},
 hp:{n:'元气小鱼干',d:'生命上限 +25，并回复 25',ic:'up_health',tag:'guard',r:0,max:8},
 def:{n:'软垫护甲',d:'受到伤害 -12%',ic:'up_defense',tag:'guard',r:0,max:5},
 mag:{n:'招财磁铁',d:'拾取范围 +60%，金币 +15%',ic:'up_magnet',tag:'star',r:0,max:5},
 multi:{n:'星星分裂',d:'每次多发射 1 颗星星',ic:'up_multi',tag:'star',r:1,max:5},
 pierce:{n:'穿心星',d:'星星穿透 +1 个敌人',ic:'c_pierce',tag:'star',r:1,max:4},
 crit:{n:'幸运暴击',d:'暴击率 +12%',ic:'c_crit',tag:'claw',r:1,max:6},
 poison:{n:'毒果冻',d:'命中后中毒，3 秒持续伤害',ic:'c_poison',tag:'magic',r:1,max:6},
 frost:{n:'冰晶',d:'命中后减速 40%，叠加更久',ic:'c_frost',tag:'magic',r:1,max:5},
 leech:{n:'吸血爱心',d:'击杀回复 1 生命（每秒最多 1.5 / 2 / 2.5）',ic:'c_leech',tag:'guard',r:2,max:3},
 regen:{n:'猫薄荷茶',d:'每秒回复 +0.5 生命',ic:'g_potion_green',tag:'guard',r:0,max:5},
 heart:{n:'爱心果园',d:'回复爱心掉落 x2，每颗回复 +50%',ic:'g_potion_red',tag:'guard',r:1,max:2},
 pulse:{n:'震荡波',d:'每 3 秒向四周释放冲击波',ic:'c_pulse',tag:'magic',r:1,max:5},
 chain:{n:'连锁闪电',d:'25% 几率弹射闪电',ic:'c_chain',tag:'magic',r:2,max:4},
 orbit:{n:'环绕星',d:'身边多 1 颗旋转护身星',ic:'c_orbit',tag:'star',r:2,max:5},
 bomb:{n:'爆爆果实',d:'击杀 30% 几率爆炸',ic:'c_bomb',tag:'magic',r:2,max:3},
 shield:{n:'泡泡护盾',d:'每 8 秒获得一层护盾',ic:'s_shield',tag:'guard',r:2,max:3},
 nova:{n:'超新星',d:'星爆伤害 +60%，冷却 -25%',ic:'s_nova',tag:'star',r:3,max:2},
 king:{n:'猫王之爪',d:'攻击 +60%，子弹 +1',ic:'up_attack',tag:'claw',r:3,max:2},
 nine:{n:'九命猫',d:'倒下时复活一次（50% 生命）',ic:'up_health',tag:'guard',r:3,max:1},
 // 进化：evo=[主卡, 需要等级, 搭配卡]，条件满足后升级时必出
 meteor:{n:'流星雨',d:'进化！每 2 秒召唤 6 颗流星砸向敌人',ic:'s_nova',tag:'star',r:3,max:1,evo:['multi',4,'pierce']},
 aurora:{n:'极光冲击',d:'进化！冲击波范围 +60%、伤害 x2，并冻住敌人',ic:'c_pulse',tag:'magic',r:3,max:1,evo:['pulse',4,'frost']},
 godclaw:{n:'猫神之爪',d:'进化！每 4 次攻击挥出巨爪，范围 4 倍伤害',ic:'up_attack',tag:'claw',r:3,max:1,evo:['atk',5,'crit']},
 aegis:{n:'圣盾结界',d:'进化！护盾 3 秒充能，破盾时震退并伤害周围',ic:'s_shield',tag:'guard',r:3,max:1,evo:['shield',3,'def']},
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
export const TIERS=[{n:'普通',hp:1,dmg:1,dens:1,rw:1,c:'#8cc665'},{n:'噩梦',hp:2.2,dmg:1.5,dens:1.25,rw:1.8,c:'#b46be0'},{n:'深渊',hp:4.5,dmg:2.2,dens:1.5,rw:3,c:'#ef5b6c'}];
export const TALENTS={
 might:{n:'利爪修炼',ic:'up_attack',max:25,base:150,g:1.25,d:l=>'冒险攻击 +'+l*4+'%'},
 vit:{n:'元气体魄',ic:'up_health',max:25,base:150,g:1.25,d:l=>'冒险生命 +'+l*8},
 heal:{n:'自愈本能',ic:'g_potion_green',max:10,base:300,g:1.42,d:l=>'每秒回复 +'+(l*0.1).toFixed(1)},
 haste:{n:'轻盈猫步',ic:'up_speed',max:10,base:250,g:1.38,d:l=>'移速 +'+l*3+'%'},
 greed:{n:'招财猫铃',ic:'g_coin_pouch',max:20,base:200,g:1.3,d:l=>'冒险金币 +'+l*5+'%'},
 luck:{n:'幸运星',ic:'c_crit',max:10,base:400,g:1.45,d:l=>'升级时稀有卡概率 +'+l*2+'%'},
};
export const MODS=[{n:'狂暴日',d:'敌人移速 +30%',spd:1.3},{n:'精英日',d:'精英数量翻倍',elite:2},{n:'玻璃猫',d:'生命减半，攻击 +60%',hp:0.5,atk:1.6},{n:'史莱姆潮',d:'刷怪 +40%',dens:1.4}];
