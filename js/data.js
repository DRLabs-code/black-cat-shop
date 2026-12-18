// 静态数据：商品、卡牌、关卡、升级、事件
export const GOODS=[
 {id:'mushroom',n:'香菇',p:8,r:0,b:0},{id:'jelly_green',n:'青苹果冻',p:10,r:0,b:0},{id:'potion_green',n:'草药水',p:18,r:1,b:0},{id:'sword',n:'勇者小剑',p:70,r:2,b:0},
 {id:'jelly_pink',n:'草莓果冻',p:14,r:0,b:2},{id:'potion_red',n:'红莓药水',p:22,r:1,b:2},{id:'scroll',n:'云端古卷',p:36,r:1,b:2},{id:'key_gold',n:'金钥匙',p:60,r:2,b:2},
 {id:'potion_blue',n:'星露药水',p:26,r:1,b:4},{id:'coin_pouch',n:'招财钱袋',p:48,r:1,b:4},{id:'gem_blue',n:'晶洞蓝宝',p:95,r:2,b:4},{id:'star_wand',n:'星星魔杖',p:140,r:3,b:4},
];

export const GOOD={};
export const RAR=['普通','稀有','史诗','传说'];
export const RARC=['#9aa38a','#4fa3e8','#b46be0','#f0a91e'];
export const BIOMES=[
 {id:'mushroom',pk:'mushroom',tile:'tile_mushroom',icon:'m_bigshroom',n:'蘑菇森林',bg:'bg_mushroom',hp:1,dmg:1,dens:1,fill:['#a8e6fb','#cdf3fb'],mobs:['shroom','slime_green','slime_blue'],boss:'b_shroom',bn:'蘑菇国王',el:'暴走蘑菇',atk:['ring','summon'],bc:'#c9a8ff'},
 {id:'garden',pk:'garden',tile:'tile_meadow',icon:'gd_windmill',n:'阳光花田',bg:'bg_home',hp:1.35,dmg:1.08,dens:1.05,fill:['#bdf0a8','#e3f9cf'],mobs:['bee','shroom','slime_pink'],boss:'b_bee',bn:'蜂后女王',el:'毒针蜂卫',atk:['dash','summon'],bc:'#ffd34d'},
 {id:'ruins',pk:'ruins',tile:'tile_ruins',icon:'r_arch',n:'云端遗迹',bg:'bg_ruins',hp:1.8,dmg:1.15,dens:1.1,fill:['#a8e6fb','#d6f5fb'],mobs:['gargoyle','slime_green','bee'],boss:'b_golem',bn:'遗迹石像王',el:'石像守卫',atk:['slam','ring'],bc:'#d9c8a0'},
 {id:'coral',pk:'coral',tile:'tile_coral',icon:'cr_pink',n:'珊瑚海湾',bg:'bg_ruins',hp:2.3,dmg:1.25,dens:1.15,fill:['#9ff0f0','#e8ffff'],mobs:['crab','ghost','slime_blue'],boss:'b_crab',bn:'珊瑚蟹皇',el:'铁钳寄居蟹',atk:['rain','summon'],bc:'#8fd8f0'},
 {id:'crystal',pk:'crystal',tile:'tile_crystal',icon:'c2_trio',n:'水晶洞窟',bg:'bg_crystal',hp:2.8,dmg:1.35,dens:1.2,fill:['#a8e6fb','#d0f2fb'],mobs:['beetle','gargoyle','slime_blue'],boss:'b_crystal',bn:'晶簇巨灵',el:'晶甲甲虫',atk:['cross','ring'],bc:'#c7a6f2'},
 {id:'autumn',pk:'autumn',tile:'tile_autumn',icon:'au_tree',n:'琥珀秋林',bg:'bg_sunset',hp:3.4,dmg:1.45,dens:1.25,fill:['#f4b48e','#f9c9a7'],mobs:['ghost','shroom','beetle'],boss:'b_pumpkin',bn:'南瓜魔术师',el:'南瓜幽灵',atk:['tele','rain'],bc:'#ffa64d'},
 {id:'snow',pk:'snow',tile:'tile_snow',icon:'sn_igloo',n:'霜雪冰原',bg:'bg_snow',hp:4.1,dmg:1.55,dens:1.3,fill:['#dff3ff','#f4fbff'],mobs:['penguin','ghost','crab'],boss:'b_yeti',bn:'雪怪大王',el:'冰原企鹅长',atk:['ring','rain'],bc:'#bfe6ff'},
 {id:'star',pk:'star',tile:'tile_starlight',icon:'st_fountain',n:'星穹圣殿',bg:'bg_starlight',hp:5,dmg:1.7,dens:1.35,fill:['#261c54','#4a348c'],mobs:['astral','ghost','beetle'],boss:'b_astral',bn:'星穹法王',el:'星辉使徒',atk:['rain','spiral','cross'],bc:'#ffe066'},
];
export const TAGS={claw:{n:'爪',c:'#e8774f',t:'猫爪爆发',d:'攻击 / 攻速 / 暴击，单体伤害最高'},star:{n:'星',c:'#e9b52a',t:'星星弹幕',d:'子弹 / 穿透 / 环绕星，清怪最快'},magic:{n:'魔',c:'#8f6be0',t:'元素魔法',d:'中毒 / 冰冻 / 闪电 / 冲击波，控场'},guard:{n:'护',c:'#5fae5a',t:'铁壁生存',d:'护盾 / 护甲 / 回复，最耐打'}};
// 流派效果：集齐 2 / 4 种同流派卡
export const SETS={claw:['攻速 +20%','暴击伤害 x3，攻击 +30%'],star:['子弹 +1','环绕星 +2，穿透 +1'],magic:['异常伤害 x2','闪电必定弹射，冲击波范围 +50%'],guard:['升级回复 15% 生命','受伤 -20%，每秒回复 +1']};
export const CARDS={
 atk:{n:'锋利猫爪',d:'攻击 +25%',ic:'up_attack',tag:'claw',r:0,max:5},
 spd:{n:'疾风猫步',d:'攻速 +20%，移速 +6%',ic:'up_speed',tag:'claw',r:0,max:5},
 hp:{n:'元气小鱼干',d:'生命上限 +25，并回复 25',ic:'up_health',tag:'guard',r:0,max:5},
 def:{n:'软垫护甲',d:'受到伤害 -12%',ic:'up_defense',tag:'guard',r:0,max:5},
 mag:{n:'招财磁铁',d:'拾取范围 +60%，金币 +15%',ic:'up_magnet',tag:'star',r:0,max:5},
 multi:{n:'星星分裂',d:'每次多发射 1 颗星星',ic:'up_multi',tag:'star',r:1,max:5},
 pierce:{n:'穿心星',d:'星星穿透 +1 个敌人',ic:'c_pierce',tag:'star',r:1,max:4},
 crit:{n:'幸运暴击',d:'暴击率 +12%',ic:'c_crit',tag:'claw',r:1,max:5},
 poison:{n:'毒果冻',d:'命中后中毒，3 秒持续伤害',ic:'c_poison',tag:'magic',r:1,max:5},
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
export const LV_UNLOCK={8:'解锁皮肤：夜色茶屋'};
export const SKINS=[
 {id:'day',n:'晴空花园',r:0,bg:'bg_home',fill:['#a5e9fc','#c9f6fd'],need:'默认拥有',fx:'fly',
  dock:[0.6528,0.7812],pier:[0.4861,0.707],walk:[0.5,0.5977,0.3264,0.0984],wp:[[0.4583,0.4844],[0.6528,0.4883],[0.8333,0.5391],[0.875,0.5938],[0.7778,0.6484],[0.6528,0.6836],[0.5208,0.7016],[0.3958,0.6953],[0.2639,0.6523],[0.1667,0.6016],[0.125,0.5469]],
  tint:'none',shelf:{slots:[[0.1278,0.4672],[0.1972,0.4578],[0.1278,0.5328],[0.1972,0.5234],[0.1278,0.5703],[0.1972,0.5609]]}},
 {id:'sunset',n:'黄昏 · 地中海咖啡屋',r:0,bg:'bg_sunset',fill:['#e6897a','#9b8091'],c:3000,ads:5,need:'3,000 金币 或 看 5 次广告',fx:'leaf',dark:1,
  dock:[0.2083,0.7734],pier:[0.3333,0.6875],walk:[0.5,0.582,0.2986,0.0898],wp:[[0.3333,0.4688],[0.5833,0.4609],[0.7778,0.5156],[0.7222,0.6016],[0.6111,0.6719],[0.5139,0.7125],[0.4028,0.707],[0.2083,0.625],[0.1528,0.5391]],
  tint:'sepia(.18) saturate(1.05)',ui:['#fff6ea','#e0a070','#b8744a','#f2a36b','#ffd9a8','#c9784a','#f6b27a','#e08a4e','#b8652f','#fff0d8','#f8dcb4','#d9925a'],shelf:{slots:[[0.2083,0.3945],[0.2917,0.3812],[0.2083,0.4359],[0.2917,0.4219],[0.2083,0.4766],[0.2917,0.4625]]}},
 {id:'night',n:'夜色 · 夜市灯笼铺',r:0,bg:'bg_night',fill:['#00144b','#001445'],c:3000,ads:5,need:'3,000 金币 或 看 5 次广告',fx:'star',dark:1,
  dock:[0.2014,0.7148],pier:[0.3333,0.6445],walk:[0.5069,0.543,0.2917,0.0859],wp:[[0.3472,0.4766],[0.6111,0.4766],[0.6667,0.5469],[0.6111,0.625],[0.5,0.6875],[0.4167,0.6992],[0.2986,0.6875],[0.1806,0.7266],[0.1111,0.7695],[0.0347,0.7617],[0.0278,0.7148],[0.1528,0.6602],[0.2639,0.6406],[0.2778,0.5469]],
  tint:'sepia(.22) brightness(.94) saturate(1.05)',ui:['#2a2f5c','#c8924a','#8a5e2c','#e0a24e','#8a5a2a','#6e4520','#f0b85a','#c8842e','#8a5a1e','#3a3f74','#2c3060','#d8a050'],shelf:{slots:[[0.1778,0.3719],[0.2444,0.3656],[0.1778,0.4281],[0.2444,0.4219],[0.1778,0.4625],[0.2444,0.4562]]}},
 {id:'beach',n:'海边 · 冰淇淋小屋',r:0,bg:'bg_beach',fill:['#3cb9fb','#62d3fd'],c:3000,ads:5,need:'3,000 金币 或 看 5 次广告',fx:'leaf',
  dock:[0.6111,0.6875],pier:[0.4861,0.6641],walk:[0.3958,0.5586,0.1389,0.0609],wp:[[0.2083,0.4688],[0.5833,0.4688],[0.5556,0.5312],[0.4583,0.5625],[0.4167,0.6172],[0.4167,0.6719],[0.5278,0.7188],[0.5972,0.7539],[0.6319,0.7891],[0.5972,0.8125],[0.4444,0.8187],[0.2778,0.8008],[0.1667,0.75],[0.1111,0.6875],[0.125,0.5312]],
  tint:'none',ui:['#fffaf0','#e8c28a','#c49a62','#8fd8f2','#fff4dc','#5fb4d6','#7fd0ee','#4fb0d8','#2f8ab4','#fff6e2','#f6e6c4','#e0b878'],shelf:{slots:[[0.2861,0.3328],[0.3778,0.3266],[0.2861,0.3859],[0.3778,0.3797],[0.2861,0.4437],[0.3778,0.4375]]}},
 {id:'sakura',n:'樱花 · 和风茶屋',r:1,bg:'bg_sakura',fill:['#69c3f8','#90dffd'],c:8000,ads:8,need:'8,000 金币 或 看 8 次广告',fx:'petal',
  dock:[0.2292,0.7656],pier:[0.3264,0.6914],walk:[0.4931,0.5977,0.2986,0.0898],wp:[[0.2778,0.5],[0.6667,0.4922],[0.8611,0.5625],[0.7917,0.6562],[0.6528,0.707],[0.5278,0.7344],[0.4167,0.7344],[0.2778,0.707],[0.1667,0.6484],[0.125,0.5625]],
  tint:'none',ui:['#fff8fa','#e8a8bc','#c47e94','#f6b8ca','#fff0f4','#d88aa0','#f4a8be','#dc86a0','#b86680','#fff2f6','#fbe0e8','#e8a0b4'],shelf:{slots:[[0.1417,0.4359],[0.2222,0.418],[0.1417,0.4805],[0.2222,0.4625],[0.1417,0.525],[0.2222,0.5062]]}},
 {id:'mushroom',n:'蘑菇 · 森林蘑菇屋',r:1,bg:'bg_mushshop',fill:['#96d0f8','#81caf5'],c:8000,ads:8,need:'8,000 金币 或 看 8 次广告',fx:'spore',
  dock:[0.6806,0.75],pier:[0.6389,0.6797],walk:[0.5,0.5703,0.2917,0.0898],wp:[[0.4167,0.4844],[0.6667,0.4766],[0.8056,0.5469],[0.8611,0.625],[0.7986,0.7031],[0.6806,0.7422],[0.5556,0.7461],[0.4792,0.7109],[0.4861,0.625],[0.4167,0.5781],[0.375,0.5312]],
  tint:'none',ui:['#fffaf0','#d86a5a','#a84a3e','#f08a78','#fff4e0','#c85a4a','#ee7a68','#d05848','#a84034','#fff4e4','#f6e2c4','#d88a6a'],shelf:{slots:[[0.2014,0.2875],[0.3222,0.2773],[0.2014,0.3453],[0.3222,0.3344],[0.2014,0.4047],[0.3222,0.3937]]}},
 {id:'candy',n:'糖果 · 甜品姜饼屋',r:1,bg:'bg_candy',fill:['#fab7c8','#b4816c'],c:8000,ads:8,need:'8,000 金币 或 看 8 次广告',fx:'sparkle',
  dock:[0.4236,0.8203],pier:[0.5,0.7383],walk:[0.5694,0.668,0.2847,0.082],wp:[[0.2778,0.5938],[0.5833,0.5781],[0.7778,0.625],[0.75,0.6875],[0.6528,0.7344],[0.6111,0.7812],[0.5833,0.8008],[0.4583,0.8047],[0.4167,0.7734],[0.4028,0.7266],[0.3611,0.7188],[0.1944,0.6719],[0.1667,0.625]],
  tint:'saturate(1.08) brightness(1.03)',ui:['#fff7fb','#f0a8c8','#cc7ea4','#f8bcd6','#fff0c8','#e08ab0','#f6a8cc','#e284ae','#b8608a','#fff4fa','#fbe0ee','#f0a8c8'],shelf:{slots:[[0.2847,0.4969],[0.3806,0.4859],[0.2847,0.5422],[0.3806,0.5312],[0.2847,0.5875],[0.3806,0.5766]]}},
 {id:'snow',n:'雪国 · 积雪木屋',r:2,bg:'bg_snow',fill:['#72c4fc','#79d2fe'],c:20000,ads:12,need:'20,000 金币 或 看 12 次广告',fx:'snow',
  dock:[0.7847,0.7656],pier:[0.6806,0.6875],walk:[0.5347,0.5898,0.2986,0.0898],wp:[[0.2778,0.5],[0.6667,0.4844],[0.8333,0.5625],[0.7847,0.6797],[0.625,0.7539],[0.4722,0.7695],[0.3194,0.7422],[0.2222,0.6953],[0.1667,0.5938]],
  tint:'brightness(1.04) saturate(.92) hue-rotate(-6deg)',ui:['#f6fbff','#9cc8ea','#6f9fc8','#bfe2f8','#ffffff','#7fb0d8','#a8d4f2','#7fb4dc','#5a90bc','#f0f8ff','#dceefa','#9cc8ea'],shelf:{slots:[[0.2917,0.3859],[0.3778,0.3719],[0.2917,0.4359],[0.3778,0.4219],[0.2917,0.4859],[0.3778,0.4719]]}},
 {id:'steam',n:'蒸汽 · 机械工坊',r:2,bg:'bg_steam',fill:['#038cea','#3fc7fb'],c:20000,ads:12,need:'20,000 金币 或 看 12 次广告',fx:'steam',
  dock:[0.75,0.7812],pier:[0.6389,0.6992],walk:[0.4931,0.6172,0.2986,0.0859],wp:[[0.1667,0.5469],[0.4167,0.5156],[0.6667,0.5469],[0.7778,0.625],[0.7222,0.7031],[0.5139,0.7383],[0.2917,0.7344],[0.125,0.6406]],
  tint:'sepia(.12)',ui:['#fff6e6','#c89050','#8e6230','#d8a25a','#f4dcb0','#a87838','#d8a050','#b8803a','#8a5c24','#fbf0dc','#eed6ac','#c89050'],shelf:{slots:[[0.1278,0.3969],[0.2306,0.375],[0.1278,0.4609],[0.2306,0.4391],[0.1278,0.525],[0.2306,0.5031]]}},
 {id:'teahouse',n:'茶楼 · 中式园林',r:2,bg:'bg_teahouse',fill:['#84ccfc','#9dd5fa'],c:20000,ads:12,need:'20,000 金币 或 看 12 次广告',fx:'petal',
  dock:[0.1736,0.7188],pier:[0.3056,0.6484],walk:[0.4931,0.5312,0.2847,0.082],wp:[[0.2778,0.4688],[0.5833,0.4609],[0.6944,0.5156],[0.5833,0.6016],[0.4722,0.6953],[0.3472,0.707],[0.25,0.6875],[0.1667,0.6328],[0.1389,0.5469]],
  tint:'none',ui:['#fffaf0','#c8503e','#8e3428','#e0685a','#f8e6c8','#a8402e','#d8584a','#b8402e','#8a2c20','#fff6e6','#f4e2c0','#c8604a'],shelf:{slots:[[0.2986,0.3219],[0.3819,0.3078],[0.2986,0.3688],[0.3819,0.3547],[0.2986,0.4156],[0.3819,0.4016]]}},
 {id:'starlight',n:'星辉 · 星空观测塔',r:3,bg:'bg_starlight',fill:['#050245','#2b26a6'],c:50000,ads:18,clear:4,bonus:{cust:0.05},need:'通关第 5 章 · 50,000 金币 或 18 次广告',fx:'mote',dark:1,
  dock:[0.2014,0.7734],pier:[0.3333,0.6875],walk:[0.5069,0.6484,0.2847,0.082],wp:[[0.3056,0.5469],[0.6111,0.5391],[0.7778,0.5938],[0.7361,0.6875],[0.5833,0.7422],[0.4306,0.7578],[0.25,0.7109],[0.1667,0.6094]],
  tint:'brightness(.92) saturate(1.05) hue-rotate(-8deg)',ui:['#2c2460','#d8b45a','#9a7a34','#6a52b8','#3a2e80','#4a3a90','#e0bc60','#b8923a','#7a5e22','#3c3278','#2e2662','#d8b45a'],shelf:{slots:[[0.1556,0.2984],[0.2583,0.2984],[0.1556,0.3641],[0.2583,0.3641],[0.1556,0.4297],[0.2583,0.4297]]}},
 {id:'coral',n:'珊瑚 · 海底珊瑚宫',r:3,bg:'bg_coral',fill:['#92e4fa','#18ade7'],c:50000,ads:18,clear:5,bonus:{cust:0.05},need:'通关第 6 章 · 50,000 金币 或 18 次广告',fx:'bubble',
  dock:[0.7361,0.7969],pier:[0.6458,0.707],walk:[0.5347,0.5977,0.2847,0.0859],wp:[[0.3333,0.4844],[0.625,0.4766],[0.7778,0.5625],[0.7569,0.6875],[0.625,0.7578],[0.5278,0.775],[0.4167,0.7617],[0.3333,0.707],[0.2778,0.5938]],
  tint:'brightness(1.04) saturate(.95) hue-rotate(6deg)',ui:['#f2fdff','#7fd0e0','#4fa8be','#8fe0ea','#fdf2f6','#5fb8cc','#7fd8e4','#4fb4c8','#2f8aa0','#f4feff','#dcf6fa','#7fd0e0'],shelf:{slots:[[0.2111,0.3469],[0.3056,0.3469],[0.2111,0.4047],[0.3056,0.4047],[0.2111,0.4625],[0.3056,0.4625]]}},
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

// ===== v0.4 =====
export const GOODS2=[
 {id:'honey',n:'花田蜂蜜',p:16,r:0,b:1},{id:'wreath',n:'花环',p:28,r:1,b:1},{id:'flute',n:'风之笛',p:75,r:2,b:1},
 {id:'pearl',n:'海湾珍珠',p:40,r:1,b:3},{id:'lotus',n:'月光睡莲',p:110,r:2,b:3},
 {id:'maple',n:'红枫叶',p:20,r:0,b:5},{id:'amber',n:'琥珀滴',p:60,r:1,b:5},{id:'chalice',n:'秋收圣杯',p:160,r:3,b:5},
 {id:'chime',n:'冰晶风铃',p:55,r:1,b:6},{id:'hourglass',n:'霜之沙漏',p:130,r:2,b:6},
 {id:'prism',n:'星辉棱镜',p:120,r:2,b:7},{id:'feather',n:'星穹羽毛',p:220,r:3,b:7},
];
export const CATS=[
 {id:'black',n:'小黑',img:'cat_idle',walk:'cat_walk',cost:0,sk:'星爆猫猫',d:'均衡全能，星爆冷却更短',cards:[],c:'#4f4022',fx:'#fff2a8'},
 {id:'orange',n:'橘座',img:'cat_orange_idle',walk:'cat_orange_walk',cost:600,sk:'招财金铃',d:'拾取 +40%，金币 +25%',cards:['mag'],gold:0.25,c:'#f0a91e',fx:'#ffd34d'},
 {id:'cow',n:'奶牛',img:'cat_cow_idle',walk:'cat_cow_walk',cost:1200,sk:'雷电爪击',d:'移速 +15%，自带连锁闪电',cards:['chain'],spd:0.15,c:'#5a5a5a',fx:'#bfe6ff'},
 {id:'calico',n:'三花',img:'cat_calico_idle',walk:'cat_calico_walk',cost:2200,sk:'花瓣治愈',d:'回复 +0.6/s，自带毒果冻',cards:['poison'],regen:0.6,c:'#e8774f',fx:'#ffc2d6'},
 {id:'snow',n:'雪球',img:'cat_snow_idle',walk:'cat_snow_walk',cost:3800,ads:8,sk:'霜雪光环',d:'自带冰晶，周围敌人减速',cards:['frost'],aura:1,c:'#4fa3e8',fx:'#e8f8ff'},
 {id:'siamese',n:'暹罗',img:'cat_siamese_idle',walk:'cat_siamese_walk',cost:6000,sk:'影袭连斩',d:'暴击伤害 +40%，自带幸运暴击',cards:['crit'],critM:0.4,c:'#8b5a3c',fx:'#ff9a9a'},
 {id:'persian',n:'波斯',img:'cat_persian_idle',walk:'cat_persian_walk',cost:9500,ads:15,sk:'星环守护',d:'自带环绕星 + 泡泡护盾',cards:['orbit','shield'],c:'#b46be0',fx:'#e9d6ff'},
 {id:'golden',n:'金渐层',img:'cat_golden_idle',walk:'cat_golden_walk',cost:15000,clear:5,sk:'皇家流星',d:'稀有掉落提升，自带超新星',cards:['nova'],luck:1,c:'#f0a91e',fx:'#ffe066'},
];
export const CAT_MAX=15;
export const catStage=l=>l>=10?2:l>=5?1:0;
export const STAGES=[{n:'幼猫',s:0.86},{n:'少年',s:1},{n:'成年猫王',s:1.12}];
export const catCost=l=>Math.round(120*Math.pow(1.32,l-1));
GOODS.push(...GOODS2);for(const g of GOODS)GOOD[g.id]=g;
