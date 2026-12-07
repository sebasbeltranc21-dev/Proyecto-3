'use strict';

const $ = (id) => document.getElementById(id);
const W = 960;
const H = 480;
const FLOOR = 395;
const rivalGravity = 1230;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const motionReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const motion = { idle:4, alert:5, ascent:6, fall:7, land:8, brace:9, gesture:10, react:11 };

const characters = [
  { art:0, name:'Daniel Noboa', party:'ADN', style:'Precisión', color:'#bb90ff', speed:285, reach:88, tempo:.94, finish:'Recto de cierre', special:'Réplica precisa', flair:'streak', finishReach:34, finishPush:225 },
  { art:1, name:'Rafael Correa', party:'RC', style:'Alcance', color:'#78bcff', speed:248, reach:105, tempo:1.10, finish:'Gancho amplio', special:'Cadena de argumentos', flair:'arc', finishReach:36, finishPush:244 },
  { art:2, name:'Luisa González', party:'RC', style:'Agilidad', color:'#62e7d3', speed:314, reach:83, tempo:.83, finish:'Patada relámpago', special:'Respuesta relámpago', flair:'zigzag', finishReach:39, finishPush:216 },
  { art:3, name:'Leónidas Iza', party:'PK', style:'Resistencia', color:'#ff9c68', speed:271, reach:93, tempo:1.05, finish:'Palma del páramo', special:'Voz colectiva', flair:'weave', finishReach:29, finishPush:268, damageScale:.76 },
  { art:8, name:'Guillermo Lasso', party:'CREO', style:'Juego de pies', color:'#ff7b86', speed:297, reach:88, tempo:.93, finish:'Cruce rápido', special:'Impulso rojo', flair:'streak', finishReach:43, finishPush:221, finishStep:278 },
  { art:9, name:'Jaime Nebot', party:'PSC', style:'Guardia', color:'#f7ce71', speed:252, reach:101, tempo:1.09, finish:'Gancho del puerto', special:'Marea del Guayas', flair:'arc', finishReach:39, finishPush:253, damageScale:.85, specialReach:232 },
  { art:10, name:'Rosalía Arteaga', party:'MIRA', style:'Ritmo', color:'#d89cff', speed:286, reach:86, tempo:.89, finish:'Giro violeta', special:'Pulso de ideas', flair:'zigzag', finishReach:43, finishPush:222, finishStep:251 },
  { art:11, name:'Lucio Gutiérrez', party:'PSP', style:'Potencia', color:'#c5d97b', speed:268, reach:94, tempo:1.08, finish:'Golpe de avance', special:'Eco de los Andes', flair:'weave', finishReach:36, finishPush:281, finishStep:270, damageScale:.91 },
];
const combatMoves = {
  jab:     { pose:1, windup:.060, active:.092, recovery:.145, step: 88, reach:  0, power:1, push: 72, launch:   0, arc:'streak' },
  cross:   { pose:2, windup:.080, active:.095, recovery:.155, step:140, reach:  9, power:1, push:117, launch:   0, arc:'arc' },
  finish:  { pose:3, windup:.135, active:.115, recovery:.200, step:230, reach:  0, power:2, push:  0, launch:-185, arc:'arc' },
  rise:    { pose:4, windup:.105, active:.145, recovery:.165, step:174, reach:-10, power:2, push: 94, launch:-470, arc:'up' },
  air:     { pose:5, windup:.070, active:.160, recovery:.130, step:225, reach: 21, power:2, push:150, launch:-135, arc:'down' },
  special: { pose:6, windup:.200, active:.185, recovery:.250, step:130, reach:  0, power:3, push:250, launch:-290, arc:'arc' },
};
const chainMoves = ['jab', 'cross', 'finish'];
const duelStyles = [
  { form:'dash', windup:.19, active:.26, reach:118, speed:560, damage:22, frames:[0,1,6,2] },
  { form:'bolts', windup:.34, active:.20, speed:331, damage:15, offsets:[-63,-77], trail:'ribbon', frames:[2,0,6,3] },
  { form:'dash', windup:.14, active:.29, reach:105, speed:645, damage:19, frames:[5,0,3,6], lift:-188 },
  { form:'wave', windup:.32, active:.22, speed:350, damage:19, trail:'shock', frames:[0,3,6,4], split:true },
  { form:'rise', windup:.23, active:.30, reach:136, speed:375, damage:24, frames:[0,4,6,5], lift:-408 },
  { form:'guard', windup:.26, active:.27, reach:177, speed:146, damage:22, frames:[7,0,6,3] },
  { form:'bolts', windup:.29, active:.22, speed:390, damage:13, offsets:[-67,-43,-80], trail:'spark', frames:[0,2,6,5] },
  { form:'wave', windup:.41, active:.22, speed:462, damage:24, trail:'shock', frames:[4,0,3,6], split:false },
];
const duelBossTechniques = [
  { ...duelStyles[0], name:'Cruce de precisión', windup:.33, active:.35, speed:630, reach:146, damage:22, frames:[7,0,2,5] },
  { ...duelStyles[1], name:'Contrarréplica en cadena', windup:.39, speed:398, damage:14, offsets:[-57,-26,-66], frames:[7,2,3,6] },
  { ...duelStyles[2], name:'Vuelta relámpago', windup:.25, active:.36, speed:670, reach:118, damage:21, lift:-220, frames:[1,4,5,2] },
  { ...duelStyles[3], name:'Pulso del páramo', windup:.38, speed:434, damage:21, frames:[7,0,4,2] },
  { ...duelStyles[4], name:'Cruce en ascenso', windup:.29, active:.39, speed:452, reach:157, damage:23, lift:-350, frames:[2,0,4,6] },
  { ...duelStyles[5], name:'Contra de marea', form:'counter', windup:.43, speed:420, damage:21, trail:'shock', frames:[7,3,2,0] },
  { ...duelStyles[6], name:'Compás violeta', windup:.36, speed:438, damage:14, offsets:[-31,-82,-49,-65], frames:[4,7,2,1] },
  { ...duelStyles[7], name:'Temblor del Estero', form:'drop', windup:.40, reach:182, damage:24, radius:97, frames:[7,4,3,0] },
];
const factions = {
  ADN: { name:'Acción Democrática Nacional', color:'#bf99ff', sprite:7 },
  RC: { name:'Revolución Ciudadana', color:'#73c5ff', sprite:5 },
  PK: { name:'Pachakutik', color:'#fba0cd', sprite:4 },
  PSC: { name:'Partido Social Cristiano', color:'#ffc677', sprite:6 },
  ID: { name:'Izquierda Democrática', color:'#ffa389', sprite:6 },
  CREO: { name:'Creando Oportunidades', color:'#92dfad', sprite:5 },
  MIRA: { name:'Movimiento de Independientes por una República Auténtica', color:'#d89cff', sprite:4 },
  PSP: { name:'Partido Sociedad Patriótica', color:'#c5d97b', sprite:7 },
};
const supportUniforms = {
  ADN: { cloth:[[43,25,77],[79,43,145],[146,95,230],[223,196,255]], trim:['#f7d05a','#f9e69e'] },
  RC: { cloth:[[14,49,70],[13,104,148],[29,190,225],[169,246,255]], trim:['#ec4760','#ff8c8e'] },
  PK: { cloth:[[32,51,30],[54,101,41],[105,159,56],[182,218,100]], trim:['#e9554f','#efcf54','#459cfa','#ae75d7'] },
  CREO: { cloth:[[22,35,76],[28,57,145],[50,106,226],[161,200,255]], trim:['#69d3f7','#ff9640','#fa524c'] },
  PSC: { cloth:[[66,43,20],[123,82,25],[246,186,37],[255,240,148]], trim:['#e5474a','#fff0a2'] },
  MIRA: { cloth:[[59,26,58],[113,40,107],[204,84,166],[255,184,219]], trim:['#ffb5e5','#fcdfd3'] },
  PSP: { cloth:[[18,52,48],[24,108,83],[37,170,117],[146,232,164]], trim:['#e9484c','#ffe39b'] },
};
const defaultRivalStyle = { patrolSpeed:35, approachSpeed:48, hopSpeed:258, hopInterval:3.45, windup:.27, recovery:1.18, speed:189, wave:0, trail:'bubble' };
const rivalStyles = {
  12: { ...defaultRivalStyle, patrolSpeed:43, approachSpeed:61, hopSpeed:308, hopInterval:2.75, recovery:1.29, speed:177, wave:5, trail:'spark' },
  13: { ...defaultRivalStyle, patrolSpeed:32, hopInterval:3.8, windup:.37, recovery:1.42, speed:172, wave:12, trail:'ribbon' },
  14: { ...defaultRivalStyle, patrolSpeed:56, approachSpeed:75, hopSpeed:279, hopInterval:3.10, windup:.22, recovery:1.04, speed:228, trail:'dash' },
  15: { ...defaultRivalStyle, patrolSpeed:34, approachSpeed:50, hopSpeed:249, hopInterval:3.65, windup:.35, recovery:1.35, speed:160, wave:9, trail:'wave' },
  16: { ...defaultRivalStyle, patrolSpeed:48, approachSpeed:69, hopSpeed:278, windup:.46, recovery:1.67 },
  17: { ...defaultRivalStyle, patrolSpeed:47, approachSpeed:82, hopSpeed:315, windup:.44, recovery:1.84 },
  18: { ...defaultRivalStyle, patrolSpeed:52, approachSpeed:98, hopSpeed:300, hopInterval:2.55, windup:.55, recovery:1.90 },
  19: { ...defaultRivalStyle, approachSpeed:105, hopSpeed:284, hopInterval:3.15, windup:.36, recovery:1.23 },
  20: { ...defaultRivalStyle, approachSpeed:119, hopSpeed:289, hopInterval:3.20, windup:.42, recovery:1.38 },
  21: { ...defaultRivalStyle, hopSpeed:350, hopInterval:2.30, windup:.43 },
  22: { ...defaultRivalStyle, hopSpeed:316, hopInterval:2.55, windup:.52 },
  23: { ...defaultRivalStyle },
  24: { ...defaultRivalStyle, approachSpeed:155, hopSpeed:312, hopInterval:2.1, windup:.30, recovery:.91 },
  25: { ...defaultRivalStyle, approachSpeed:118, hopSpeed:290, windup:.42, recovery:1.13 },
  26: { ...defaultRivalStyle, approachSpeed:180, hopSpeed:350, hopInterval:1.85, windup:.32, recovery:.87 },
  27: { ...defaultRivalStyle, approachSpeed:168, hopSpeed:310, hopInterval:2.1, windup:.30, recovery:.96 },
  28: { ...defaultRivalStyle, approachSpeed:137, hopSpeed:330, hopInterval:2.5, windup:.43, recovery:1.03 },
  29: { ...defaultRivalStyle },
  30: { ...defaultRivalStyle },
  31: { ...defaultRivalStyle },
  32: { ...defaultRivalStyle, approachSpeed:151, hopSpeed:322, hopInterval:2.4, windup:.35, recovery:1.02 },
  33: { ...defaultRivalStyle, approachSpeed:166, hopSpeed:314, hopInterval:2.1, windup:.31, recovery:.96 },
  34: { ...defaultRivalStyle, approachSpeed:135, hopSpeed:295, windup:.43, recovery:1.12 },
  35: { ...defaultRivalStyle, approachSpeed:178, hopSpeed:345, hopInterval:2, windup:.32, recovery:.92 },
};
const furniture = { bench:0, table:1, crates:2, planter:3, bin:4, cabinet:5 };
const { bench,table,crates,planter,bin,cabinet } = furniture;
const planterLeafRows = [74,98,93,78,63,90,104,83];
const planterSprigs = [
  [6,9,6],[2,11,2],[4,0,8],[9,4,8],[6,7,6],[3,3,3],[11,10,11],[0,11,2],
];
const stages = [
  { name: 'Carondelet', callout: 'Quito · Plaza Grande', city: 'Quito · Pichincha', tint: '#352a45', stone: '#827484', light: '#e8a474', end: 2220,
    paving: ['#302834','#594a54','#61515b','#66555a','#534652','#9e8071'],
    furnitureCuts: [[.16,.035],[.22,.035],[.11,.026],[.36,.055],[.07,.065],[.063,.045]],
    blocks: [[320,353,122,bench],[518,305,102,crates],[885,333,152,planter],[1135,283,108,crates],[1500,336,134,table],[1775,296,128,crates]],
    walls: [[720,324,36,bin],[1375,304,38,cabinet]], rivals: [[449,0],[784,0],[990,2,14],[1449,0],[1868,0,13]], parties: ['RC','ADN','PK','PSC','CREO','PSP'] },
  { name: 'El Panecillo', callout: 'Quito · El Panecillo', city: 'Quito · Pichincha', tint: '#253751', stone: '#668093', light: '#9bc4e4', end: 2440,
    paving: ['#273039','#4b5158','#555b5e','#5b6064','#474e57','#8e9996'],
    furnitureCuts: [[.15,.04],[.10,.04],[.11,.118],[.465,.05],[.068,.055],[.047,.049]],
    blocks: [[280,350,110,bench],[475,302,120,table],[652,255,98,crates],[925,334,126,planter],[1180,290,112,crates],[1460,328,170,table],[1730,277,150,crates],[2030,316,142,planter]],
    walls: [[825,318,44,bin],[1340,297,44,cabinet],[1960,296,39,cabinet]], rivals: [[422,0,12],[710,2],[984,3],[1410,0],[1810,6,13],[2260,0]], parties: ['PK','ADN','ID','RC','MIRA','PSP'] },
  { name: 'Mitad del Mundo', callout: 'San Antonio · Mitad del Mundo', city: 'San Antonio · Pichincha', tint: '#33433e', stone: '#7c8b77', light: '#e2c783', end: 2520,
    paving: ['#3c3537','#665048','#73594b','#795e4d','#604e48','#b98e6e'],
    furnitureCuts: [[.115,.045],[.10,.038],[.079,.04],[.515,.042],[.36,.06],[.073,.054]],
    blocks: [[240,347,136,bench],[485,290,125,crates],[792,320,175,planter],[1115,291,155,table],[1460,318,170,table],[1780,270,122,crates],[2125,329,142,planter]],
    walls: [[675,310,42,bin],[1330,280,45,cabinet],[2030,308,50,bin]], rivals: [[338,0,13],[539,1],[853,2],[1282,0],[1533,4,15],[1984,0],[2327,0]], parties: ['ADN','PSC','RC','PK','CREO','PSP','MIRA'] },
  { name: 'Las Peñas', callout: 'Guayaquil · Cerro Santa Ana', city: 'Guayaquil · Guayas', tint: '#44304f', stone: '#9a738a', light: '#ffa776', end: 2730,
    paving: ['#392c39','#65505a','#72575b','#775a61','#614c55','#b38b76'],
    furnitureCuts: [[.15,.035],[.285,.045],[.09,.045],[.395,.054],[.059,.055],[.045,.056]],
    blocks: [[320,342,136,bench],[526,290,131,crates],[790,338,124,planter],[1070,292,124,table],[1258,245,117,crates],[1500,333,140,table],[1820,289,132,crates],[2040,242,115,crates],[2370,328,132,bench]],
    walls: [[700,297,43,cabinet],[1415,330,47,bin],[1720,276,46,cabinet],[2280,301,49,cabinet]], rivals: [[403,0,15],[586,1],[858,2],[1150,3,14],[1638,0],[1880,6],[2210,0],[2530,0]], parties: ['PSC','ADN','RC','ID','CREO','PK','MIRA','PSP'] },
  { name:'El Barranco', callout:'Cuenca · El Barranco del Tomebamba', city:'Cuenca · Azuay', tint:'#313451', stone:'#8f8199', light:'#ffc58e', end:2540, nativePanorama:true,
    paving:['#302b3c','#564952','#635157','#6c5b63','#494655','#b88b7b'],
    furnitureCuts:[[.15,.045],[.22,.055],[.105,.055],[.31,.05],[.06,.055],[.06,.05]],
    blocks:[[237,351,128,bench],[434,316,142,table],[724,299,132,crates],[993,344,131,bench],[1254,297,145,crates],[1494,326,147,planter],[1805,285,152,crates],[2104,337,138,table]],
    walls:[[651,320,43,bin],[1177,304,45,cabinet],[1707,314,43,bin],[1994,309,45,cabinet]],
    rivals:[[343,0,14],[510,1,13],[817,2,5],[1116,0,15],[1314,4,12],[1638,0,7],[1875,6,14],[2356,0,13]], parties:['RC','ID','PSC','MIRA','PK','CREO','ADN','PSP'] },
  { name:'Quilotoa', callout:'Cotopaxi · Laguna del Quilotoa', city:'Zumbahua · Cotopaxi', tint:'#353b55', stone:'#9895a3', light:'#ffcfab', end:2640, nativePanorama:true,
    paving:['#383442','#655956','#6b605c','#75655f','#57525a','#b29d87'],
    furnitureCuts:[[.13,.04],[.115,.055],[.21,.108],[.37,.045],[.062,.058],[.07,.052]],
    blocks:[[262,350,126,bench],[480,311,142,table],[736,282,138,crates],[1040,335,160,planter],[1306,306,130,crates],[1556,322,154,table],[1897,281,144,crates],[2210,336,144,bench]],
    walls:[[672,315,44,bin],[970,301,40,cabinet],[1726,309,40,cabinet],[2142,318,42,bin]],
    rivals:[[364,0,12],[540,1,13],[806,2,6],[1115,3,15],[1370,4,13],[1615,5,14],[1962,6,12],[2456,0,7]], parties:['PK','MIRA','ADN','RC','PSC','CREO','PSP','ID'] },
  { name:'Pailón del Diablo', callout:'Río Verde · Pailón del Diablo', city:'Baños · Tungurahua', tint:'#224342', stone:'#668485', light:'#b0efcd', end:2670, nativePanorama:true,
    paving:['#253b3a','#43605a','#4c645e','#4e6c63','#3d554f','#8fb7a9'],
    furnitureCuts:[[.14,.044],[.10,.055],[.09,.20],[.45,.039],[.06,.063],[.065,.053]],
    blocks:[[238,348,138,bench],[454,318,141,table],[671,291,126,crates],[981,334,148,planter],[1244,311,145,table],[1516,285,138,crates],[1775,325,159,bench],[2047,290,132,crates],[2288,335,138,planter]],
    walls:[[853,321,45,bin],[1159,306,43,cabinet],[1689,300,45,cabinet],[2220,306,46,bin]],
    rivals:[[364,0,12],[520,1,14],[728,2,13],[1065,3,4],[1309,4,15],[1580,5,12],[1858,6,6],[2139,7,14],[2480,0,13]], parties:['CREO','PK','PSP','RC','ID','ADN','MIRA','PSC'] },
  { name:'Bahía Tortuga', callout:'Santa Cruz · Bahía Tortuga', city:'Santa Cruz · Galápagos', tint:'#37515c', stone:'#96b5ac', light:'#ffe4b0', end:2810, nativePanorama:true,
    paving:['#8f8067','#ba9e77','#c0a780','#c7b087','#b79d79','#e1c798'],
    furnitureCuts:[[.15,.049],[.155,.05],[.09,.044],[.39,.047],[.063,.058],[.07,.055]],
    blocks:[[291,355,130,bench],[512,321,142,table],[795,302,126,crates],[1062,345,161,planter],[1325,312,161,table],[1639,288,139,crates],[1922,336,151,bench],[2188,310,138,crates],[2440,350,137,bench]],
    walls:[[698,320,42,bin],[971,308,44,bin],[1517,316,44,cabinet],[2113,299,44,cabinet],[2370,313,43,bin]],
    rivals:[[391,0,15],[581,1,12],[845,2,7],[1174,3,14],[1375,4,13],[1695,5,15],[2005,6,5],[2241,7,12],[2625,0,14]], parties:['ADN','PSC','CREO','MIRA','RC','PK','PSP','ID'] },
];
const alertStage = stages.length-1;
stages.push(
  { name:'Muelle del Guayas', callout:'Guayaquil · Terminal de carga ficticia', city:'Guayaquil · Guayas', tint:'#234457', stone:'#638088', light:'#ffbe77', end:2070,
    gang:true, nativePanorama:true, propSet:3, furnitureCuts:stages[3].furnitureCuts,
    paving:['#233841','#34505a','#45606a','#4e6970','#304851','#90a7ad'],
    blocks:[[250,341,124,table],[455,297,131,crates],[765,328,142,table],[1030,280,142,crates],[1390,313,141,table],[1630,293,128,crates]],
    walls:[[662,322,39,bin],[1260,323,40,bin]], rivals:[[393,0,16],[525,1,17],[752,0,17],[875,0,16],[1096,3,17],[1331,0,16],[1485,0,17],[1702,5,17],[1895,0,16]],
    medkits:[[595,FLOOR],[840,328],[1212,FLOOR],[1744,FLOOR]],
    guide:'Esquiva las bombas y recoge botiquines.' },
  { name:'Fortaleza del Estero', callout:'Costa ecuatoriana · Hangar ficticio', city:'Costa ecuatoriana', tint:'#3b354d', stone:'#736578', light:'#ff9c78', end:1240,
    gang:true, duel:{gate:430,left:357,right:1180}, nativePanorama:true, propSet:3, furnitureCuts:stages[3].furnitureCuts,
    paving:['#252737','#3c3b4a','#4b4958','#555463','#353746','#8c8896'],
    blocks:[[522,329,126,crates],[927,317,136,crates]], walls:[], rivals:[[800,0,18]],
    kitDrops:{ pads:[[480,FLOOR],[578,329],[993,317],[1091,FLOOR]], first:8, interval:11, lifetime:8, heal:30 },
    guide:'Derrota al Vigía y recoge botiquines cuando los necesites.' },
);

const gangPalette = { 16:'#8ff0cc', 17:'#f4ba6e', 18:'#ff8b9a' };
const bossPhases = [
  { name:'I · GUARDIA', color:'#72eaf1', recovery:1.53, speed:114, attacks:['sweep','pair-bombs','rush'] },
  { name:'II · EMBESTIDA', color:'#ffbe8a', recovery:1.39, speed:145, attacks:['crush','slam','triple'] },
  { name:'III · SOBRECARGA', color:'#fa8cce', recovery:1.27, speed:139, attacks:['crossfire','double-slam','rush','wave','triple'] },
];
const bossPhaseHp = 30;
const assemblySweepRange = 103;
const duelMeleeHeight = 92;
const bossLeapCounts = { slam:1, 'double-slam':2, 'triple-slam':3 };
const duelPhaseHp = 24;
const duelSpecialImpact = { power:3,push:85,launch:0 };
const duelExterior = { ...stages[0], end:860, blocks:[], walls:[], guide:'Gana los tres asaltos de Carondelet.',
  kitDrops:{ pads:[[168,FLOOR],[440,FLOOR],[690,FLOOR]], first:9, interval:12, lifetime:8, heal:65 } };
const duelArenas = [
  { ...duelExterior, backdrop:'duel-carondelet.webp' },
  { ...duelExterior, name:'Salón de Banquetes', tint:'#224c4b', light:'#ffd49c', backdrop:'duel-banquetes.webp',
    paving:['#382824','#614337','#745044','#563e36','#816150','#b98564'] },
  { ...duelExterior, name:'Salón Amarillo', tint:'#73513b', light:'#ffe093', backdrop:'duel-salon-amarillo.webp',
    paving:['#382624','#76503b','#846049','#5c4435','#98745a','#d3a367'] },
];
const storyCast = {
  dissent:{ name:'Asambleísta Ríos', art:19, color:'#92eddf' },
  speaker:{ name:'Portavoz Vega', art:20, color:'#ffc887' },
  shade:{ name:'La Sombra', art:21, color:'#a3fff0', phaseHp:24, phases:[
    { name:'I · EMBOSCADA', color:'#91e6f9', speed:146, recovery:1.45, attacks:['rush','sweep','pair-bombs'] },
    { name:'II · ASALTO ÁGIL', color:'#b1a1ff', speed:166, recovery:1.35, attacks:['rush','slam','sweep'] },
    { name:'III · SOMBRA DOBLE', color:'#f2a1ee', speed:173, recovery:1.40, attacks:['double-slam','rush','crossfire','wave'] },
  ] },
  condesa:{ name:'La Condesa', art:22, color:'#a6ead3', phaseHp:45, phases:[
    { name:'I · CERCO', color:'#a6ead3', speed:147, recovery:1.28, attacks:['pair-bombs','rush','crush','triple'] },
    { name:'II · JAQUE', color:'#ffc385', speed:179, recovery:1.11, attacks:['sweep','barrage','slam','rush','wave'] },
    { name:'III · ÚLTIMA ORDEN', color:'#efa4d7', speed:199, recovery:1.03, attacks:['triple-slam','barrage','wave','rush','crossfire'] },
  ] },
};
const storyBase = { ...duelExterior, story:true, city:'Quito · Palacio Legislativo', walls:[], propSet:0, pavingLine:.7875,
  kitDrops:{ pads:[[118,FLOOR],[470,FLOOR],[776,FLOOR]], first:6, interval:11, lifetime:8, heal:32 } };
const storyStreets = { ...storyBase, city:'Quito · Centro Histórico', end:1530, gang:true, pavingLine:.845, kitDrops:null };
const storyPalace = { ...storyBase, city:'Quito · Palacio de Carondelet', gang:true,
  duel:{ gate:236,left:68,right:856 }, kitDrops:{ pads:[[132,FLOOR],[424,FLOOR],[752,FLOOR]], first:3.5, interval:8.5,lifetime:8,heal:40 } };
const storyRooms = [
  { ...storyBase, name:'Plenario Nela Martínez', sceneTitle:'EL INFORME A LA NACIÓN', backdrop:'historia-pleno.webp',
    music:'story', paving:['#392524','#613a2b','#794a32','#8e5538','#a4613c','#c38b5a'],
    tint:'#783f4b', guide:'Abre paso entre los escaños.', blocks:[[395,350,103,table],[635,342,111,table]],
    rivals:[[376,0,19,5],[491,0,12,5],[621,0,19,6],[742,0,13,5]],
    intro:[['hero','Asambleístas, presento el informe a la nación. Empecemos por las cuentas.','speech'],
      ['dissent','¡Un momento! Las actas no están en el informe. ¡Que se lean antes de votar!','protest'],
      ['speaker','¡Se suspende la sesión! La bancada exige una respuesta.','protest'],
      ['hero','¡Dejen el micrófono! Si quieren las actas, primero despejen el pleno.','advance']] },
  { ...storyBase, name:'Salón Tránsito Amaguaña', sceneTitle:'LA GALERÍA', backdrop:'historia-galeria.webp',
    music:'duel', paving:['#232534','#3b4257','#4b5369','#57647b','#6a7488','#9c9eaa'],
    tint:'#36546b', guide:'Cruza la galería para alcanzar a Vega.', blocks:[[300,351,125,bench],[571,347,125,bench]],
    rivals:[[321,0,12,6],[440,0,19,5],[570,0,13,6],[684,0,19,6],[768,0,12,5]],
    intro:[['dissent','¡Vega cruzó la galería con las actas! Dice que nadie las va a leer.','protest'],
      ['hero','Las voy a recuperar. Todavía podemos terminar el informe.','advance']] },
  { ...storyBase, name:'Salón José Mejía Lequerica', sceneTitle:'LA ÚLTIMA MOCIÓN', backdrop:'historia-mejia.webp',
    music:'siege',
    paving:['#372624','#58392e','#714a39','#855840','#9e674c','#c48f65'],
    tint:'#684c44', guide:'Supera la última moción del portavoz.', blocks:[[400,340,140,table]],
    rivals:[[369,0,19,6],[582,0,20,25],[739,0,19,6]],
    intro:[['speaker','¡Moción de orden! Las actas se quedan en este salón.','protest'],
      ['hero','El pleno tiene derecho a escucharlas. Vas a devolverlas, Vega.','advance']],
    outro:[['speaker','Quédatelas. La Condesa me mandó a distraer al pleno. La Sombra ya debe estar en Carondelet.','protest'],
      ['dissent','Mientras seguíamos en la Asamblea, el cartel tomó Carondelet. ¡La plaza está llena de humo!','protest'],
      ['hero','Ríos, avisa a la gente. Voy al Centro Histórico.','advance']] },
  { ...storyStreets, name:'Calle de La Ronda', sceneTitle:'CAPÍTULO II · LA RONDA', backdrop:'historia-ronda.webp',
    music:'duel', sceneCast:'dissent', tint:'#303051',
    paving:['#272034','#3d2f49','#4c3b56','#5a4760','#64506c','#8d7387'],
    guide:'Abre paso por La Ronda. Hay botiquines en el camino.',
    blocks:[[250,353,118,bench],[455,320,110,crates],[679,344,126,table],[959,306,128,crates],[1180,347,129,bench]],
    walls:[[824,322,39,bin]],
    rivals:[[343,0,16,5],[514,1,17,5],[664,0,16,5],[816,0,17,6],[1026,3,16,5],[1240,4,17,6],[1436,0,16,6]],
    medkits:[[421,FLOOR],[741,344],[1132,FLOOR]],
    intro:[['dissent','La gente ya está saliendo del sector. Dejaron botiquines a lo largo de La Ronda.','speech'],
      ['hero','Voy a abrir paso. Nos vemos en la Plaza Grande.','advance']] },
  { ...storyStreets, name:'Calle García Moreno', sceneTitle:'LAS SIETE CRUCES', backdrop:'historia-garcia-moreno.webp',
    music:'story', sceneCast:'dissent', tint:'#303e5a',
    paving:['#1b212d','#30354b','#3a4355','#47505f','#545d6e','#8494a5'],
    guide:'Cruza la calle de las Siete Cruces hasta la Plaza Grande.',
    blocks:[[266,345,123,table],[474,301,133,crates],[747,329,145,bench],[1069,303,129,crates],[1298,350,120,bench]],
    walls:[[661,318,38,cabinet],[921,327,42,bin]],
    rivals:[[328,0,17,6],[526,1,16,6],[717,0,17,6],[820,2,16,6],[1005,0,17,6],[1144,3,16,7],[1345,4,17,6],[1477,0,16,7]],
    medkits:[[452,FLOOR],[824,329],[1210,FLOOR]],
    intro:[['dissent','Se ven las llamas al final de la García Moreno. La Sombra está en la plaza.','protest'],
      ['hero','Primero despejo esta calle. Luego voy por ella.','advance']] },
  { ...storyPalace, name:'Plaza Grande', sceneTitle:'CARONDELET EN LLAMAS', backdrop:'historia-carondelet.webp',
    music:'siege', finalPhaseMusic:'brawl', sceneCast:'shade', tint:'#6c3e58', leader:storyCast.shade,
    paving:['#2f2638','#514050','#644c60','#74596d','#83697c','#a7899c'],
    guide:'Enfrenta a La Sombra frente a Carondelet.',
    blocks:[[343,345,103,crates],[682,325,108,crates]], rivals:[[632,0,21]],
    medkits:[[222,FLOOR]],
    intro:[['shade','Vega cumplió su parte. Cuando llegaste, el palacio ya era nuestro.','protest'],
      ['hero','La plaza está despejada. Ahora sigue Carondelet.','advance']],
    outro:[['shade','Venciste en la plaza. La Condesa sigue adentro, en el Salón Amarillo.','settle'],
      ['hero','Entonces esto todavía no acaba.','advance']] },
  { ...storyPalace, name:'Salón Amarillo', sceneTitle:'EL ÚLTIMO ASALTO', backdrop:'historia-salon-amarillo.webp',
    music:'bossBattle', sceneCast:'condesa', tint:'#7a434d', leader:storyCast.condesa,
    paving:['#452526','#704330','#8a5536','#a06b40','#ba8351','#dcaa67'],
    guide:'Derrota a La Condesa y recupera Carondelet.',
    blocks:[[335,342,118,table],[677,321,104,crates]], rivals:[[640,0,storyCast.condesa.art]],
    medkits:[[218,FLOOR],[394,342],[565,FLOOR],[806,FLOOR]],
    kitDrops:{ pads:[[136,FLOOR],[491,FLOOR],[644,FLOOR],[739,321]], first:2.3,interval:6.8,lifetime:10.5,heal:50,phaseDelay:1.1 },
    intro:[['condesa','Vega distrajo a la Asamblea. La Sombra tomó la plaza. Y ahora has venido hasta mi salón.','protest'],
      ['hero','La plaza está libre. Tu último turno termina aquí.','advance']],
    ending:[['dissent','Los bomberos ya entraron por la plaza. La banda se rindió y la gente está a salvo.','settle'],
      ['hero','Carondelet está de vuelta. Mañana retomamos el informe donde lo dejamos.','settle']] },
];
const quitoCast = {
  ines:{ name:'Inés', art:23, color:'#d3abff' },
  sol:{ name:'Sol', art:24, color:'#ffcf84', hp:16, title:'Ronda de café',
    moves:[{reach:65,warning:.27,damage:11},{reach:88,warning:.33,damage:13}] },
  mateo:{ name:'Mateo', art:25, color:'#cbe98a', hp:20, title:'Reto del mercado',
    moves:[{reach:70,warning:.38,damage:13},{reach:113,warning:.51,damage:19,impact:true}] },
  dario:{ name:'Darío', art:26, color:'#ffa68f', hp:28, title:'Guantes de Santo Domingo',
    moves:[{reach:71,warning:.25,damage:13},{reach:94,warning:.30,damage:16,lunge:330},{reach:122,warning:.44,damage:21,impact:true}] },
  elisa:{ name:'Elisa', art:27, color:'#ffd58a', hp:18, title:'El asalto del horno',
    moves:[{reach:62,warning:.25,damage:11},{reach:92,warning:.34,damage:15,lunge:265}] },
  tomas:{ name:'Tomás', art:28, color:'#acdaff', hp:24, title:'Pulso de artesano',
    moves:[{reach:76,warning:.32,damage:14},{reach:110,warning:.48,damage:19,impact:true},{reach:91,warning:.34,damage:15}] },
  clara:{ name:'Clara', art:29, color:'#b8eee0' },
  benjamin:{ name:'Benjamín', art:30, color:'#b6cafa' },
  nora:{ name:'Nora', art:31, color:'#f1bcf4' },
  maite:{ name:'Maite', art:32, color:'#add5ff', hp:20, title:'Órbita rápida',
    moves:[{reach:69,warning:.30,damage:13},{reach:105,warning:.43,damage:16,impact:true},{reach:83,warning:.33,damage:14,lunge:220}] },
  julian:{ name:'Julián', art:33, color:'#faac92', hp:22, title:'Trazo relámpago',
    moves:[{reach:68,warning:.26,damage:12},{reach:94,warning:.32,damage:16,lunge:295}] },
  lucia:{ name:'Lucía', art:34, color:'#b9eb9f', hp:25, title:'Pulso de orquídea',
    moves:[{reach:72,warning:.37,damage:14},{reach:120,warning:.49,damage:20,impact:true},{reach:92,warning:.37,damage:16}] },
  camila:{ name:'Camila', art:35, color:'#ffc3b5', hp:27, title:'Asalto universitario',
    moves:[{reach:72,warning:.26,damage:13},{reach:104,warning:.32,damage:17,lunge:315},{reach:113,warning:.46,damage:20,impact:true}] },
  valentina:{ name:'Valentina', art:36, color:'#f0ba92' },
  aurelio:{ name:'Aurelio', art:37, color:'#bbd7ea' },
  amalia:{ name:'Amalia', art:42, color:'#f5c5a9' },
  bruno:{ name:'Bruno', art:43, color:'#ffce7e' },
  rosa:{ name:'Rosa', art:44, color:'#b8ead8' },
  martin:{ name:'Martín', art:45, color:'#cbe59f' },
  ...quitoNightRivals,
};
const quitoChallenges = Object.keys(quitoCast).filter(id=>quitoCast[id].hp && !quitoCast[id].room);
const quitoBase = { ...duelExterior, city:'Quito · Centro Histórico', kitDrops:null, propSet:0,
  guide:'Cruza las calles por los bordes. E para entrar, M para el mapa.' };
const quitoLegislative = { ...quitoBase, city:'Quito · Palacio Legislativo',
  guide:'Pulsa E en las puertas y junto a los guías. Consulta la ruta con M.' };
const metroStops = {
  magdalena:{ name:'La Magdalena', area:'magdalena', streetX:162, exitX:251, color:'#f59a92', platformEdge:.800,
    arrival:'La Magdalena · Sal a la avenida y sigue los carteles hacia el parque.' },
  sanfrancisco:{ name:'San Francisco', area:'sanfrancisco', streetX:178, exitX:260, color:'#f2cb78', platformEdge:.836, boardingX:510,
    arrival:'San Francisco · Plaza a la izquierda, Bulevar 24 de Mayo al otro lado del andén.' },
  alameda:{ name:'La Alameda', area:'alameda', streetX:137, exitX:220, color:'#87dfc7', platformEdge:.815 },
  ejido:{ name:'El Ejido', area:'ejido', streetX:132, exitX:216, color:'#9acaff', platformEdge:.831,
    arrival:'El Ejido · Sal y sigue las flechas a la Asamblea.' },
  carolina:{ name:'La Carolina', area:'carolina', streetX:135, exitX:218, color:'#a7e39b', platformEdge:.828 },
  usfq:{ name:'USFQ · Cumbayá', area:'usfq', streetX:127, exitX:211, color:'#ffc0ca', fictional:true, platformEdge:.830 },
};
const metroPaving = ['#212735','#3a4355','#424f61','#4b5869','#586577','#8593a4'];
const metroStationRooms = Object.fromEntries(Object.entries(metroStops).map(([id,stop]) => [`metro-${id}`,{
  ...quitoBase, city:stop.fictional?'Quito · Conexión ficticia':'Quito · Metro', name:`Estación ${stop.name}`, backdrop:`quito-anden-${id}.webp`,
  music:'localForecastElevator', pavingLine:stop.platformEdge, paving:metroPaving, station:id, boarding:stop.boardingX ?? 601,
  doors:id==='sanfrancisco' ? [[91,stop.area,stop.exitX,132],[861,'pasaje-24',198,132]] :
    [[91,stop.area,stop.exitX,132]],
}]));
const quitoRooms = {
  office:{ ...quitoBase, name:'Oficina presidencial', backdrop:'quito-oficina.webp', music:'panecillo', pavingLine:.755,
    paving:['#382020','#68402b','#76442c','#825132','#845337','#af7443'],
    local:['ines',690], desk:475, doors:[[105,'patio',367,132]] },
  patio:{ ...quitoBase, name:'Patio de Carondelet', backdrop:'quito-patio.webp', music:'panecillo', pavingLine:.875,
    paving:['#35333e','#5b5969','#626271','#6f6d7c','#7a768b','#a89fb3'],
    local:['benjamin',392], doors:[[88,'plaza',432,120],[261,'office',185,130],[487,'gabinete',175,130],[698,'salon',695,134]] },
  gabinete:{ ...quitoBase, name:'Gabinete Manuela Sáenz', backdrop:'quito-gabinete.webp', music:'barranco', pavingLine:.85,
    paving:['#39242b','#624039','#704839','#815448','#906152','#b58769'],
    local:['clara',630], doors:[[105,'patio',569,122]] },
  salon:{ ...quitoBase, name:'Salón Amarillo', backdrop:'duel-salon-amarillo.webp', music:'panecillo', pavingLine:.77,
    paving:['#382624','#76503b','#846049','#5c4435','#98745a','#d3a367'],
    note:[418,'Leer los retratos','Galería de retratos','El Salón Amarillo también se conoce como Salón de los Presidentes. Sus retratos reúnen a quienes han ocupado la presidencia a lo largo de la historia republicana.'],
    doors:[[787,'patio',615,134]] },
  plaza:{ ...quitoBase, name:'Plaza Grande', backdrop:'duel-carondelet.webp', music:'delfinoPlaza', pavingLine:.79,
    exits:{left:['ronda',1095],right:['garcia',120]},
    doors:[[170,'espejo',135,150],[530,'patio',167,166]] },
  garcia:{ ...quitoBase, name:'Calle García Moreno', backdrop:'historia-garcia-moreno.webp', music:'delfinoPlaza', end:1070, pavingLine:.83,
    paving:['#1b212d','#30354b','#3a4355','#47505f','#545d6e','#8494a5'],
    blocks:[[402,352,100,bench],[763,343,108,planter]], exits:{left:['plaza',766],right:['sanfrancisco',118]}, doors:[] },
  sanfrancisco:{ ...quitoBase, name:'Plaza de San Francisco', backdrop:'quito-sanfrancisco.webp', music:'delfinoPlaza', pavingLine:.815,
    paving:['#2c2529','#51404b','#59515a','#645762','#695b60','#9c8994'],
    blocks:[[620,334,100,crates]], parcel:[669,334],
    exits:{left:['garcia',980],right:['santo',123]}, doors:[[373,'cuenca',233,134],[metroStops.sanfrancisco.streetX,'metro-sanfrancisco',216,144]] },
  cuenca:{ ...quitoBase, name:'Calle Cuenca', backdrop:'quito-cuenca.webp', music:'delfinoPlaza', pavingLine:.845,
    paving:['#39312a','#827051','#8b795c','#76624a','#99866c','#cbb290'],
    blocks:[[618,348,108,table]], exits:{left:['sanfrancisco',455],right:['santa-clara',121]},
    exitSigns:{right:'SANTA CLARA'}, doors:[[149,'alabado',208,126],[506,'mercado',169,142]] },
  alabado:{ ...quitoBase, name:'Casa del Alabado', backdrop:'quito-alabado-dia.webp', music:'biancoHills', pavingLine:.834,
    paving:['#383638','#59524c','#776556','#9d8572','#b39b80','#d0b694'],
    local:['amalia',599], doors:[[101,'cuenca',232,132]] },
  'santa-clara':{ ...quitoBase, name:'Plaza de Santa Clara', backdrop:'quito-santa-clara-dia.webp', music:'delfinoPlaza', pavingLine:.80,
    paving:['#393141','#555060','#716879','#898190','#9c95a1','#c0b6be'],
    local:['rosa',485], exits:{left:['cuenca',782],right:['bulevar',125]},
    exitSigns:{left:'CALLE CUENCA',right:'24 DE MAYO'}, doors:[] },
  bulevar:{ ...quitoBase, name:'Bulevar 24 de Mayo', backdrop:'quito-bulevar-dia.webp', music:'delfinoPlaza', pavingLine:.80,
    paving:['#383341','#59515f','#716677','#877b86','#a29aa0','#bfb5be'],
    exits:{left:['santa-clara',779],right:['pasaje',783]}, exitSigns:{left:'SANTA CLARA',right:'LA RONDA'},
    doors:[[187,'pasaje-24',704,142]] },
  'pasaje-24':{ ...quitoBase, name:'Galería bajo la calle Cuenca', city:'Quito · Metro San Francisco',
    backdrop:'quito-pasaje-24.webp', music:'localForecastElevator', pavingLine:.80,
    paving:metroPaving, exits:{left:['metro-sanfrancisco',747],right:['bulevar',269]},
    exitSigns:{left:'ANDÉN',right:'24 DE MAYO'}, doors:[] },
  santo:{ ...quitoBase, name:'Plaza de Santo Domingo', backdrop:'quito-santo-domingo.webp', music:'delfinoPlaza', pavingLine:.815,
    paving:['#242533','#454251','#514c58','#5b5560','#64616d','#96929d'],
    blocks:[[218,352,111,bench],[650,344,106,planter]],
    exits:{left:['sanfrancisco',755],right:['ronda',119]}, doors:[[527,'taller',167,128]] },
  ronda:{ ...quitoBase, name:'Calle de La Ronda', backdrop:'historia-ronda.webp', music:'delfinoPlaza', end:1170, pavingLine:.83,
    paving:['#272034','#3d2f49','#4c3b56','#5a4760','#64506c','#8d7387'],
    blocks:[[532,353,110,bench],[950,337,118,planter]],
    exits:{left:['santo',751],right:['plaza',126]}, doors:[[815,'pasaje',136,166]] },
  pasaje:{ ...quitoBase, name:'Pasaje de La Ronda', backdrop:'quito-pasaje-ronda.webp', music:'delfinoPlaza', pavingLine:.85,
    paving:['#292034','#3c2d40','#55445b','#62506a','#705b72','#9a839c'],
    blocks:[[671,354,105,planter]], exits:{left:['ronda',711],right:['bulevar',780]},
    exitSigns:{right:'24 DE MAYO'}, doors:[[503,'cafe',169,140]] },
  cafe:{ ...quitoBase, name:'Café de La Ronda', backdrop:'quito-cafe.webp', music:'biancoHills', pavingLine:.80,
    paving:['#472a38','#9e5c4c','#c18465','#8a5652','#bd8863','#f4ca9a'],
    local:['sol',598], doors:[[86,'pasaje',414,125]] },
  mercado:{ ...quitoBase, name:'Mercado de San Francisco', backdrop:'quito-mercado.webp', music:'casinoDelfino', pavingLine:.823,
    paving:['#32302c','#60564a','#716352','#7e715c','#857866','#b4a181'],
    local:['mateo',599], doors:[[86,'cuenca',417,125]] },
  taller:{ ...quitoBase, name:'Taller de boxeo', backdrop:'quito-taller.webp', music:'casinoDelfino', pavingLine:.79,
    paving:['#2c2025','#634033','#6c4438','#805343','#78463c','#ae7e58'],
    local:['dario',616], doors:[[86,'santo',444,125]], medkits:[[173,FLOOR]] },
  espejo:{ ...quitoBase, name:'Calle Espejo', backdrop:'quito-espejo.webp', music:'delfinoPlaza', pavingLine:.82,
    paving:['#282937','#474859','#57596b','#65677b','#757587','#aaa4a6'],
    exits:{left:['plaza',269],right:['teatro',123]}, doors:[[480,'artesania',160,145]] },
  teatro:{ ...quitoBase, name:'Plaza del Teatro', backdrop:'quito-teatro.webp', music:'delfinoPlaza', pavingLine:.83,
    paving:['#372635','#684b47','#7f614f','#8e6f56','#a27f5c','#ca9d71'],
    local:['nora',515], blocks:[[241,353,109,bench],[655,351,105,planter]],
    exits:{left:['espejo',754],right:['sanblas',123]}, doors:[] },
  sanblas:{ ...quitoBase, name:'Plaza de San Blas', backdrop:'quito-san-blas.webp', music:'delfinoPlaza', pavingLine:.875,
    paving:['#2b2633','#514852','#645662','#716371','#877884','#aea0ab'],
    exits:{left:['teatro',751],right:['basilica',122]}, exitSigns:{right:'BASÍLICA'}, doors:[[634,'panaderia',187,142]] },
  basilica:{ ...quitoBase, name:'Basílica del Voto Nacional', city:'Quito · Loma de San Juan',
    backdrop:'quito-basilica-dia.webp', music:'delfinoPlaza', pavingLine:.878, preserveSky:true,
    paving:['#343749','#535866','#737787','#8b8d98','#9c99a3','#b9b5bc'],
    local:['bruno',535], exits:{left:['sanblas',764],right:['alameda',101]},
    exitSigns:{left:'SAN BLAS',right:'LA ALAMEDA'}, doors:[] },
  panaderia:{ ...quitoBase, name:'Panadería de San Blas', backdrop:'quito-panaderia.webp', music:'biancoHills', pavingLine:.84,
    paving:['#462e2e','#8c5041','#a46b51','#ad7455','#b7805f','#dcad75'],
    local:['elisa',609], doors:[[107,'sanblas',546,136]] },
  artesania:{ ...quitoBase, name:'Tienda de artesanías', backdrop:'quito-artesania.webp', music:'biancoHills', pavingLine:.83,
    paving:['#382431','#543743','#694651','#78525a','#8a5f69','#b28489'],
    local:['tomas',603], doors:[[66,'espejo',393,132]] },
  alameda:{ ...quitoBase, name:'Parque La Alameda', city:'Quito · La Alameda', backdrop:'quito-alameda.webp', music:'equator', pavingLine:.80,
    paving:['#333735','#595f51','#626b5e','#797e68','#8a9079','#b0b39b'],
    blocks:[[380,351,101,bench]], exits:{left:['basilica',782]}, exitSigns:{left:'BASÍLICA'},
    doors:[[metroStops.alameda.streetX,'metro-alameda',216,140],[701,'observatorio',181,146]] },
  magdalena:{ ...quitoBase, name:'Avenida Rodrigo de Chávez', city:'Quito · La Magdalena',
    backdrop:'quito-magdalena-dia.webp', music:'delfinoPlaza', pavingLine:.80,
    paving:['#37373a','#4f5259','#65686f','#81848a','#a1a3a9','#b6b5b7'],
    exits:{right:['magdalena-plaza',125]}, exitSigns:{right:'EL PARQUE'},
    doors:[[metroStops.magdalena.streetX,'metro-magdalena',216,142]] },
  'magdalena-plaza':{ ...quitoBase, name:'Parque La Magdalena', city:'Quito · La Magdalena',
    backdrop:'quito-magdalena-plaza-dia.webp', music:'lifeOfRiley', pavingLine:.828,
    paving:['#35403d','#575c58','#717470','#858885','#9d9d94','#b4b3a9'],
    local:['martin',560], exits:{left:['magdalena',751]}, exitSigns:{left:'METRO'}, doors:[] },
  observatorio:{ ...quitoBase, name:'Observatorio de Quito', city:'Quito · La Alameda', backdrop:'quito-observatorio.webp', music:'rosalina', pavingLine:.80,
    paving:['#2e2535','#5c3f46','#684b50','#775854','#815e58','#b18a70'],
    local:['maite',600], doors:[[108,'alameda',614,134]] },
  ejido:{ ...quitoBase, name:'Parque El Ejido', city:'Quito · El Ejido', backdrop:'quito-ejido.webp', music:'lifeOfRiley', pavingLine:.80,
    paving:['#422c2c','#7d5045','#8c5d50','#a46f58','#a98166','#d9a381'],
    blocks:[[275,351,106,bench],[785,345,106,planter]], exits:{right:['arbolito',112]}, exitSigns:{right:'ASAMBLEA'},
    doors:[[metroStops.ejido.streetX,'metro-ejido',216,140],[466,'artistas',181,142]] },
  artistas:{ ...quitoBase, name:'Paseo de los artistas', city:'Quito · El Ejido', backdrop:'quito-artistas.webp', music:'sidewalkShade', pavingLine:.80,
    paving:['#443233','#765651','#906653','#9a745d','#ab836a','#d1a878'],
    local:['julian',610], doors:[[105,'ejido',379,132]] },
  arbolito:{ ...quitoBase, name:'Parque El Arbolito', city:'Quito · El Arbolito', backdrop:'quito-asamblea-arbolito-dia.webp',
    music:'equator', pavingLine:.81, paving:['#29272c','#57504b','#6d655e','#847b70','#958c7c','#b7ad99'],
    exits:{left:['ejido',728],right:['asamblea-plaza',124]}, exitSigns:{left:'EL EJIDO',right:'ASAMBLEA'}, doors:[] },
  'asamblea-plaza':{ ...quitoBase, name:'Plaza Juan Montalvo', city:'Quito · Asamblea Nacional',
    backdrop:'quito-asamblea-plaza-dia.webp', music:'delfinoPlaza', pavingLine:.82,
    paving:['#32343f','#5b6069','#6b6f75','#808289','#949499','#b9b8b9'],
    exits:{left:['arbolito',744]}, exitSigns:{left:'EL ARBOLITO'}, doors:[[480,'asamblea-vestibulo',191,155]],
    note:[280,'Leer sobre el mural','Síntesis de la Historia Nacional',
      'El escultor Luis Mideros hizo el relieve de la fachada. Sus figuras recorren distintas épocas de la historia ecuatoriana.'] },
  'asamblea-vestibulo':{ ...quitoLegislative, name:'Vestíbulo legislativo', backdrop:'quito-asamblea-vestibulo.webp',
    music:'lobbyTime', pavingLine:.74, paving:['#28282e','#4c4c55','#61626b','#777780','#9a9796','#c8c0af'],
    local:['valentina',430], doors:[[73,'asamblea-plaza',394,128],[642,'asamblea-archivo',174,126],[808,'asamblea-transito',178,130]] },
  'asamblea-transito':{ ...quitoLegislative, name:'Salón Tránsito Amaguaña', backdrop:'historia-galeria.webp',
    music:'barranco', pavingLine:.72, paving:['#292734','#414554','#555969','#6a7180','#8a909a','#b0aeb1'],
    note:[448,'Leer la placa','Tránsito Amaguaña',
      'Este salón lleva el nombre de Tránsito Amaguaña, dirigente indígena ecuatoriana que defendió los derechos de las comunidades y la educación bilingüe.'],
    doors:[[104,'asamblea-vestibulo',698,130],[759,'asamblea-mejia',184,130]] },
  'asamblea-mejia':{ ...quitoLegislative, name:'Salón José Mejía Lequerica', backdrop:'historia-mejia.webp',
    music:'barranco', pavingLine:.70, paving:['#402b29','#684d3f','#805d48','#997153','#a27f62','#c9a181'],
    note:[458,'Leer la ficha del mural','El mural de Mejía Lequerica',
      'El mural de cobre de este salón es obra del ecuatoriano Edgar Carrasco. La sala también acoge reuniones y actividades legislativas.'],
    doors:[[108,'asamblea-transito',672,130],[753,'asamblea-pleno',181,130]] },
  'asamblea-pleno':{ ...quitoLegislative, name:'Plenario Nela Martínez Espinosa', backdrop:'historia-pleno.webp',
    music:'carondelet', pavingLine:.75, paving:['#382b28','#5f4537','#765740','#8a674c','#9f7955','#c7a17b'],
    note:[430,'Leer sobre el Pleno','Nela Martínez Espinosa',
      'En el Pleno se reúnen los asambleístas para debatir y votar. Desde aquí se ve Imagen de la Patria, el mural de Oswaldo Guayasamín.'],
    doors:[[108,'asamblea-mejia',660,130]] },
  'asamblea-archivo':{ ...quitoLegislative, name:'Archivo-Biblioteca Juan León Mera', backdrop:'quito-asamblea-archivo.webp',
    music:'jazzBrunch', pavingLine:.80, paving:['#372820','#664434','#805943','#976a4c','#a87c57','#caa375'],
    local:['aurelio',573], doors:[[104,'asamblea-vestibulo',533,130]] },
  carolina:{ ...quitoBase, name:'Parque La Carolina', city:'Quito · La Carolina', backdrop:'quito-carolina.webp', music:'bossaAntigua', pavingLine:.80,
    paving:['#363a3e','#646d68','#778076','#879185','#989e96','#c6ccc1'],
    blocks:[[372,353,108,bench],[554,345,109,planter]], doors:[[metroStops.carolina.streetX,'metro-carolina',216,140],[761,'jardin',183,145]] },
  jardin:{ ...quitoBase, name:'Jardín Botánico', city:'Quito · La Carolina', backdrop:'quito-jardin.webp', music:'quilotoa', pavingLine:.76,
    paving:['#30382f','#515d48','#5e6a51','#697762','#7d886c','#a5ae91'],
    local:['lucia',607], doors:[[111,'carolina',668,132]] },
  usfq:{ ...quitoBase, name:'USFQ · Diego de Robles', city:'Cumbayá · Campus Santiago Gangotena', backdrop:'quito-usfq-diego.webp', music:'delfinoPlaza', pavingLine:.77,
    paving:['#35333a','#4d4b50','#59575c','#656369','#767276','#c2a551'],
    doors:[[metroStops.usfq.streetX,'metro-usfq',216,140],[307,'acceso-usfq',200,146]] },
  'acceso-usfq':{ ...quitoBase, name:'Acceso peatonal de la USFQ', city:'Cumbayá · Campus Santiago Gangotena', backdrop:'quito-usfq-acceso.webp', music:'tortuga', pavingLine:.78,
    paving:['#4b454a','#7b7178','#91878b','#a29596','#bdb1ad','#c58c74'],
    doors:[[84,'usfq',402,132],[825,'campus',183,146]] },
  campus:{ ...quitoBase, name:'Cuadrángulo de la USFQ', city:'Cumbayá · Campus Santiago Gangotena', backdrop:'quito-usfq-cuadrangulo.webp', music:'carefree', pavingLine:.86,
    paving:['#48464b','#6c6968','#807a74','#8e877f','#a29b91','#c6c0b4'],
    local:['camila',612], doors:[[108,'acceso-usfq',725,132]] },
  ...metroStationRooms,
  tren:{ ...quitoBase, name:'Metro de Quito', city:'Quito · En viaje', backdrop:'quito-tren.webp',
    music:'localForecastElevator', pavingLine:.82, paving:metroPaving, doors:[], ride:true },
};
const quitoRoomTotal = Object.keys(quitoRooms).length-1;
const metroTrainBoard = { lines:['METRO','ABORDAJE'], style:'esmalte', ink:'#ecfafd' };
const metroExitBoard = { lines:['SALIDA'], style:'esmalte', ink:'#ecfafd' };
const sanFranciscoExitBoards = {
  sanfrancisco:{lines:['SALIDA A','LA PLAZA'],style:'esmalte',ink:'#ecfafd'},
  'pasaje-24':{lines:['SALIDA A','24 DE MAYO'],style:'esmalte',ink:'#ecfafd'},
};
const campusExitBoard = { lines:['SALIDA','ACCESO'], style:'esmalte', ink:'#f3e2bc' };
const quitoBoards = {
  patio:{ lines:['PALACIO DE','CARONDELET'], style:'bronce', ink:'#f8dfaa' },
  cafe:{ lines:['CAFÉ','DE LA RONDA'], ink:'#fff1c8' },
  mercado:{ lines:['MERCADO','SAN FRANCISCO'], ink:'#f1e9ac' },
  taller:{ lines:['TALLER','DE BOXEO'], ink:'#ffe4b4' },
  panaderia:{ lines:['PANADERÍA','SAN BLAS'], ink:'#fff0bc' },
  artesania:{ lines:['TIENDA DE','ARTESANÍAS'], ink:'#ffdeee' },
  alabado:{ lines:['CASA DEL','ALABADO'], style:'bronce', ink:'#f8dfaa' },
  observatorio:{ lines:['OBSERVATORIO','DE QUITO'], style:'bronce', ink:'#f1e3ff' },
  artistas:{ lines:['PASEO DE','LOS ARTISTAS'], style:'bronce', ink:'#fff0b4' },
  'asamblea-plaza':{ lines:['PLAZA JUAN','MONTALVO'], style:'bronce', ink:'#e8f5ef' },
  'asamblea-vestibulo':{ lines:['PALACIO','LEGISLATIVO'], style:'bronce', ink:'#f2eed2' },
  'asamblea-transito':{ lines:['TRÁNSITO','AMAGUAÑA'], style:'bronce', ink:'#fff1cc' },
  'asamblea-mejia':{ lines:['MEJÍA','LEQUERICA'], style:'bronce', ink:'#fff1cc' },
  'asamblea-pleno':{ lines:['SALÓN','DEL PLENO'], style:'bronce', ink:'#fff1cc' },
  'asamblea-archivo':{ lines:['ARCHIVO','BIBLIOTECA'], style:'bronce', ink:'#fff1cc' },
  jardin:{ lines:['JARDÍN','BOTÁNICO'], style:'esmalte', ink:'#eeffca' },
  'acceso-usfq':{ lines:['INGRESO','USFQ'], style:'esmalte', ink:'#f3e2bc' },
  campus:{ lines:['USFQ','CUADRÁNGULO'], style:'esmalte', ink:'#ffe7ba' },
};
const espejoBoard = { lines:['CALLE','ESPEJO'], style:'espejo', ink:'#fff1bf' };
const quitoBoardLayouts = {
  madera:{height:76, textX:-.10, textY:.49, textWidth:.60},
  bronce:{height:76, textX:0, textY:.47, textWidth:.70},
  esmalte:{height:76, textX:-.08, textY:.53, textWidth:.63},
  espejo:{height:103, textX:0, textY:.30, textWidth:.64},
};
const guitarQuest = {
  new:{ contact:'sol', label:'PEDIR EL ENCARGO', action:'ACEPTAR ENCARGO', next:'market',
    objective:'Habla con Sol en el Café de La Ronda. Entra por el pasaje.',
    lines:['Esta noche hay serenata en el café. Presté mi guitarra a unos músicos de San Francisco y todavía no la han devuelto.',
      'Busca a Mateo en el Mercado de San Francisco. Él sabe dónde tocó el grupo.'] },
  market:{ contact:'mateo', label:'PREGUNTAR POR LA GUITARRA', action:'GUARDAR PISTA', next:'craft',
    objective:'Busca a Mateo en el Mercado de San Francisco, entrando por Calle Cuenca.',
    lines:['El grupo tocó junto al mercado. Al guardar la guitarra se rompió la correa de la funda.',
      'Tomás se la llevó para coserla. Lo encuentras en la tienda de artesanías de Calle Espejo.'] },
  craft:{ contact:'tomas', label:'PREGUNTAR POR LA FUNDA', action:'GUARDAR PISTA', next:'pickup',
    objective:'Habla con Tomás en la tienda de artesanías de Calle Espejo. Puedes entrar desde Plaza Grande.',
    lines:['Cosí la correa y llevé la guitarra a La Ronda. Tiene una cinta roja atada al mástil.',
      'La dejé en un soporte, a la derecha de la jardinera del pasaje, justo después de la puerta del café.'] },
  pickup:{ point:805, next:'return',
    objective:'Recoge la guitarra a la derecha de la jardinera del Pasaje de La Ronda.' },
  return:{ contact:'sol', label:'ENTREGAR LA GUITARRA', action:'GUARDAR SELLO', next:'complete',
    objective:'Devuélvele la guitarra a Sol en el Café de La Ronda.',
    lines:['¡Volvió a tiempo! Todavía tiene la cinta roja. Ven, la primera canción va para ti.',
      'El café se queda en silencio. Sol rasguea la guitarra y empieza la serenata.',
      'Gracias por recorrer el barrio conmigo. Llévate el sello «Serenata de La Ronda» para tu pasaporte.'] },
  complete:{ objective:'La guitarra volvió al café y la serenata se celebró.' },
};
const quitoSaveKey = 'ecuador-quito-a-pie-v1';
let quitoProgress = { room:'office', x:210, visited:[], wins:[], errand:'new', guitar:'new', ...readQuitoExtras() };
try {
  const saved = JSON.parse(localStorage.getItem(quitoSaveKey));
  if (saved && Object.hasOwn(quitoRooms,saved.room) && !quitoRooms[saved.room].ride) {
    quitoProgress = { room:saved.room, x:Number.isFinite(saved.x)?saved.x:210,
      visited:Array.isArray(saved.visited)?saved.visited.filter(id=>Object.hasOwn(quitoRooms,id) && !quitoRooms[id].ride):[],
      wins:Array.isArray(saved.wins)?saved.wins.filter(id=>Object.hasOwn(quitoCast,id) && quitoCast[id].hp):[],
      errand:['asked','found','delivered'].includes(saved.errand)?saved.errand:'new',
      guitar:Object.hasOwn(guitarQuest,saved.guitar)?saved.guitar:'new', ...readQuitoExtras(saved) };
  }
} catch {}
const duelBossHp = duelPhaseHp*duelArenas.length;
const duelNumerals = ['I','II','III'];
const duelRetreatBeat = .14;
const duelWipeTime = .28;
const duelRevealTime = .32;
const medkitLandingTime = .38;
const knockoutFallTime = motionReduced ? .33 : .62;
const knockoutHoldTime = motionReduced ? .18 : .32;
const roomRevealTime = motionReduced ? .15 : .29;
const roomLightTime = motionReduced ? .15 : .38;
// Distance from the react frame's center to its left edge. The frame rotates
// onto that edge when a neighborhood rival uses the fallback defeat pose.
const fallbackFallEdges = {24:88,25:82,26:103,27:79,28:70,32:77,33:72,34:99,35:98};
const stageCoins = stages.map((stage,index) => stage.blocks.flatMap(([x,y,w],block) =>
  [.25,.5,.75].map((part,slot) => ({ id:`${index}/${block}/${slot}`,x:x+w*part,y:y-34 }))));
const coinIds = new Set(stageCoins.flat().map(coin => coin.id));
const progressKey = 'plaza-coleccion-v1';
const collection = { coins:new Set(),boss:false };
try {
  const saved = JSON.parse(localStorage.getItem(progressKey) ?? 'null');
  if (Array.isArray(saved?.coins)) collection.coins = new Set(saved.coins.filter(id => coinIds.has(id)));
  collection.boss = saved?.boss === true;
} catch {}

function saveCollection() {
  try { localStorage.setItem(progressKey,JSON.stringify({ coins:[...collection.coins],boss:collection.boss })); } catch {}
}

function duelUnlocked() {
  return collection.boss && collection.coins.size === coinIds.size;
}

function asset(file) {
  return window.plazaAssets?.[file] ?? `assets/${file}`;
}

function loadImage(file) {
  const image = new Image();
  image.src = asset(file);
  return image;
}
const spriteIds = new Set([
  ...characters.map(character => character.art), ...Object.values(factions).map(faction => faction.sprite),
  ...Object.keys(rivalStyles).map(Number), ...Object.values(quitoCast).map(person => person.art),
]);
const furnitureSheets = stages.slice(0,alertStage+1).map((_, index) => loadImage(`plaza-props-${index}.webp`));
const sprites = Object.fromEntries([...spriteIds].map(id => [id,loadImage(`sprite-${id}.webp`)]));
const combatSheets = characters.map(character => loadImage(`combat-${character.art}.webp`));
const motionSheets = Object.fromEntries([...spriteIds].map(id => [id,loadImage(`motion-${id}.webp`)]));
const knockoutArts = [0,1,2,3,8,9,10,11,18,20,21,22,...Object.values(quitoNightRivals).map(person=>person.art)];
const knockoutSheets = Object.fromEntries(knockoutArts.map(id => [id,loadImage(`knockout-${id}.webp`)]));
const supportSheets = [loadImage('support-0.webp'),loadImage('support-1.webp')];
const tintedSupportSheets = supportSheets.map(() => new Map());
const bossActionSheet = loadImage('boss-actions.webp');
const bombArt = loadImage('bombas-arcade.webp');
const firstAidArt = loadImage('botiquines-arcade.webp');
const titleAmbienceArt = motionReduced ? null : loadImage('title-plaza.webp');
const scenes = stages.map((_, index) => loadImage(`scene-${index}.webp`));
const panoramas = stages.map((stage, index) => stage.gang ? scenes[index] : loadImage(`panorama-${index}.webp`));
const floors = stages.map((_, index) => loadImage(`floor-${index}.webp`));
const roomBackdrops = new Map([...duelArenas,...storyRooms,...Object.values(quitoRooms)].filter(stage=>stage.backdrop).map(stage=>[stage,loadImage(stage.backdrop)]));
const quitoLighting = Object.fromEntries(Object.entries(quitoLightFiles).map(([room,phases])=>[room,
  Object.fromEntries(Object.entries(phases).map(([phase,file])=>[phase,loadImage(file)]))]));
const campusStatueArt = loadImage('quito-usfq-estatua.webp');
const quitoSealAtlas = loadImage('quito-sellos.webp');
const quitoBakerySeal = loadImage('quito-hornada-sello.webp');
const quitoOfficeArt = Object.fromEntries(Object.entries(quitoOfficeFiles).map(([key,prop])=>[key,loadImage(prop.file)]));
const quitoSignArt = Object.fromEntries([...Object.keys(quitoBoardLayouts),'piso','estacion']
  .map(style=>[style,loadImage(`quito-senal-${style}.webp`)]));
const quitoMetroArt = {
  centro:loadImage('quito-entrada-metro-centro.webp'),
  moderna:loadImage('quito-entrada-metro-moderna.webp'),
};
let characterIndex = 0;
let stageIndex = 0;
let state = null;
let currentScreen = 'title';
let selectionMode = 'campaign';
let duelPlayer = 0;
const stagePickups = new Set();
let audio;
let impactNoise;
const cumbiaChonera = ['cumbia-chonera.mp3', 'Cumbia Chonera', 'Don Medardo y Sus Players · Karaoke'];
const quitoAmbientCredit = 'Kevin MacLeod · Música de ambiente';
const soundtrack = {
  title: cumbiaChonera,
  carondelet: ['quito-eden-de-maravillas.mp3', 'Quito, Edén de Maravillas', 'Pasacalle · Audio adjunto'],
  panecillo: ['el-aguacate.mp3', 'El Aguacate', 'Chamorro, Rangel y Vivas · Audio adjunto'],
  equator: ['pobre-corazon-inicio.mp3', 'Pobre Corazón', 'Sanjuanito en piano · Audio adjunto'],
  penas: cumbiaChonera,
  barranco: ['chola-cuencana.mp3', 'Chola Cuencana', 'Guitarra instrumental · Audio adjunto'],
  quilotoa: ['vasija-de-barro.mp3', 'Vasija de Barro', 'Danzante instrumental · Discos Fénix'],
  waterfall: ['ambato-instrumental.mp3', 'Ambateñita Primorosa / Ambato Tierra de Flores', 'Teclado instrumental · Audio adjunto'],
  tortuga: ['gilda-inicio.mp3', 'Gilda', 'Héctor Napolitano · Autores en Vivo Ecuador'],
  story: ['dottore-beta.mp3', 'Dottore 2nd Boss Theme (Beta V0.1)', 'Modo Historia · Audio adjunto'],
  siege: ['bowser-battle-theme.mp3', 'Bowser Battle Theme', 'Super Mario Galaxy · Audio adjunto'],
  brawl: ['bowser-brawl.mp3', 'Bowser Brawl', 'Super Mario Galaxy 2 · Audio adjunto'],
  duel: ['enter-bowser-jr.mp3', 'Enter Bowser Jr.!', 'Super Mario Galaxy · Audio adjunto'],
  rosalina: ['rosalina-in-the-observatory.mp3', 'Rosalina in the Observatory 1', 'Super Mario Galaxy · Audio adjunto'],
  casinoDelfino: ['casino-delfino.mp3', 'Casino Delfino', 'Super Mario Sunshine · Audio adjunto'],
  delfinoPlaza: ['delfino-plaza.mp3', 'Delfino Plaza', 'Super Mario Sunshine · Audio adjunto'],
  biancoHills: ['bianco-hills.mp3', 'Bianco Hills', 'Super Mario Sunshine · Audio adjunto'],
  nokiBay: ['noki-bay.mp3', 'Noki Bay', 'Super Mario Sunshine · Audio adjunto'],
  bossBattle: ['boss-battle.mp3', 'Boss Battle', 'Super Mario Sunshine · Audio adjunto'],
  lifeOfRiley: ['life-of-riley.mp3', 'Life of Riley', quitoAmbientCredit],
  sidewalkShade: ['sidewalk-shade.mp3', 'Sidewalk Shade', quitoAmbientCredit],
  jazzBrunch: ['jazz-brunch.mp3', 'Jazz Brunch', quitoAmbientCredit],
  carefree: ['carefree.mp3', 'Carefree', quitoAmbientCredit],
  lobbyTime: ['lobby-time.mp3', 'Lobby Time', quitoAmbientCredit],
  localForecastElevator: ['local-forecast-elevator.mp3', 'Local Forecast – Elevator', quitoAmbientCredit],
  bossaAntigua: ['bossa-antigua.mp3', 'Bossa Antigua', quitoAmbientCredit],
  quitoFinale: ['quito-candela-thrills-at-night.mp3', 'Thrills at Night', 'Final de Quito a pie · Audio adjunto'],
};
const campaignMusic = [soundtrack.carondelet, soundtrack.panecillo, soundtrack.equator, soundtrack.penas,
  soundtrack.barranco, soundtrack.quilotoa, soundtrack.waterfall, soundtrack.tortuga, soundtrack.siege, soundtrack.siege];
// Integrated loudness of the source files. Apply gain at playback to keep the
// edited starts, loops and dynamics of the supplied recordings.
const trackLoudness = {
  'cumbia-chonera.mp3':-10.68, 'quito-eden-de-maravillas.mp3':-11.21, 'el-aguacate.mp3':-13.75,
  'pobre-corazon-inicio.mp3':-16.21, 'chola-cuencana.mp3':-13.14, 'vasija-de-barro.mp3':-20.01,
  'ambato-instrumental.mp3':-8.05, 'gilda-inicio.mp3':-13.34, 'dottore-beta.mp3':-16.38,
  'bowser-battle-theme.mp3':-13.51, 'bowser-brawl.mp3':-13.31, 'enter-bowser-jr.mp3':-13.32,
  'rosalina-in-the-observatory.mp3':-20.12, 'casino-delfino.mp3':-19.68, 'delfino-plaza.mp3':-19.60,
  'bianco-hills.mp3':-16.62, 'noki-bay.mp3':-17.68, 'boss-battle.mp3':-16.92,
  'life-of-riley.mp3':-17.68, 'sidewalk-shade.mp3':-14.76, 'jazz-brunch.mp3':-17.82,
  'carefree.mp3':-20.19, 'lobby-time.mp3':-16.84, 'local-forecast-elevator.mp3':-19.24, 'bossa-antigua.mp3':-21.66,
};
const musicChannels = ['soundtrack','soundtrack-transition'].map(id=>({
  element:$(id),file:null,volume:0,level:0,target:0,gain:null,
}));
let musicEnabled = true;
let effectsEnabled = true;
let soundUnlocked = false;
let selectedMusic = null;
let musicRequest = 0;
let musicDuck = 1;
let musicDuckUntil = 0;
try {
  const previous = localStorage.getItem('plaza-sound');
  musicEnabled = (localStorage.getItem('plaza-music') ?? previous) !== 'off';
  effectsEnabled = (localStorage.getItem('plaza-effects') ?? previous) !== 'off';
} catch {}

function storyMusic() {
  const { stage, storyScene, rivals, status } = state;
  if (storyScene || status==='story-scene') return soundtrack.nokiBay;
  return soundtrack[(rivals[0].bossPhase===2 && stage.finalPhaseMusic) || stage.music];
}

function applyMusicLevel(channel, immediate=false) {
  const finale = channel.file===soundtrack.quitoFinale[0] ? finaleMusicGain() : 1;
  const volume = channel.volume*channel.level*musicDuck*finale;
  if (channel.gain) {
    const value = channel.gain.gain;
    if (immediate) {
      value.cancelScheduledValues(audio.currentTime);
      value.setValueAtTime(volume,audio.currentTime);
    } else value.setTargetAtTime(volume,audio.currentTime,.012);
  } else if (Math.abs(channel.element.volume-volume)>.001 || !volume) channel.element.volume = volume;
}

function connectMusicMix() {
  // Desktop copies opened directly from disk can play on the media element.
  if (!['http:','https:'].includes(location.protocol)) return;
  try {
    audio ??= new AudioContext();
    if (audio.state==='suspended') audio.resume().catch(()=>{});
    for (const channel of musicChannels) {
      const gain = audio.createGain();
      gain.gain.value = 0;
      audio.createMediaElementSource(channel.element).connect(gain).connect(audio.destination);
      channel.element.volume = 1;
      channel.gain = gain;
    }
  } catch {}
}

function stopMusicMix() {
  musicRequest++;
  for (const channel of musicChannels) {
    channel.target = channel.level = 0;
    if (!channel.element.paused) channel.element.pause();
    applyMusicLevel(channel,true);
  }
}

function updateMusicMix(dt) {
  const ducking = performance.now()<musicDuckUntil;
  const nextDuck = ducking ? .69 : 1;
  const duckRate = ducking ? 16 : 1.85;
  const duckStep = clamp(nextDuck-musicDuck,-dt*duckRate,dt*duckRate);
  musicDuck += duckStep;
  for (const channel of musicChannels) {
    const {element,level,target} = channel;
    if (element.paused) continue;
    if (channel!==selectedMusic && !target && !level) { element.pause(); continue; }
    if (level===target && !duckStep) continue;
    channel.level += clamp(target-level,-dt/.28,dt/.32);
    applyMusicLevel(channel);
    if (channel!==selectedMusic && channel.level===0) element.pause();
  }
}

function syncMusic(restart = false) {
  const finale = currentScreen==='finale';
  const [file, name, style] = finale ? soundtrack.quitoFinale : ['match','bakery'].includes(currentScreen) ?
    (state.mode === 'duel' ? soundtrack.duel : state.mode === 'story' ? storyMusic() :
      state.quito ? soundtrack[quitoSerenade() ? 'barranco' : state.stage.music] : campaignMusic[stageIndex]) : soundtrack.title;
  $('track-name').textContent = name;
  $('track-style').textContent = style;
  const activity = state?.quito?.activity;
  if (!soundUnlocked || !musicEnabled || document.hidden || (activity?.id==='rhythm' && activity.mode==='play') ||
      (finale && quitoFinale?.mode!=='play') ||
      (state && !['playing','story-scene','quito-talk','knockout'].includes(state.status))) {
    stopMusicMix();
    return;
  }
  const changed = selectedMusic?.file!==file;
  const channel = musicChannels.find(item=>item.file===file) ??
    musicChannels.reduce((quietest,item)=>{
      const quieter = item.level<quietest.level || (item.level===quietest.level && quietest===selectedMusic);
      return quieter ? item : quietest;
    });
  const {element} = channel;
  if (!changed && !restart && !element.paused) return;
  const request = ++musicRequest;
  selectedMusic = channel;
  if (channel.file!==file) {
    element.pause();
    channel.file = file;
    channel.volume = Math.min(.64,10**((-25.5-(trackLoudness[file] ?? -16))/20));
    channel.target = channel.level = 0;
    applyMusicLevel(channel,true);
    element.src = asset(file);
  } else if (!finale && (changed || restart)) element.currentTime = 0;
  if (finale && (restart || changed || Math.abs(element.currentTime-quitoFinale.time)>.07)) {
    element.currentTime = quitoFinale.time;
  }
  element.play().then(()=>{
    if (request!==musicRequest) return;
    for (const item of musicChannels) item.target = Number(item===channel);
  }).catch(()=>{});
}

function unlockSound(event) {
  if (!event.isTrusted || event.repeat) return;
  if (!soundUnlocked) {
    soundUnlocked = true;
    connectMusicMix();
  }
  if (audio?.state==='suspended') audio.resume().catch(()=>{});
  if (!selectedMusic || selectedMusic.element.paused) syncMusic();
}

function updateSoundSettings() {
  for (const [id, enabled] of [['music-toggle', musicEnabled], ['effects-toggle', effectsEnabled]]) {
    $(id).setAttribute('aria-pressed', enabled);
    $(id).textContent = enabled ? 'SÍ' : 'NO';
  }
}

function tone(kind) {
  if (!effectsEnabled) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const notes = {
      pick: [392,523], jump: [262,392], dash: [310,175], swing: [218,165], hit: [340,217], heavy: [205,112,73],
      point: [659,988], loss: [330,247,131], win: [392,523,659,784], special: [440,660,880,1175],
      alert: [261,196,261], blast: [164,102,61], heal: [523,659,784,1047],
      phase: [233,349,466], 'bakery-ready': [784,1047],
    }[kind];
    notes.forEach((note, index) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const start = audio.currentTime + index * .062;
      oscillator.type = index === 0 ? 'triangle' : 'square';
      oscillator.frequency.value = note;
      gain.gain.setValueAtTime(.046, start);
      gain.gain.exponentialRampToValueAtTime(.0001, start + .12);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + .13);
    });
  } catch {}
}

function impactSound(heavy = false) {
  if (!effectsEnabled) return;
  const landing = heavy==='landing';
  musicDuckUntil = Math.max(musicDuckUntil,performance.now()+(heavy?126:72));
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    if (!impactNoise) {
      impactNoise = audio.createBuffer(1,Math.ceil(audio.sampleRate*.11),audio.sampleRate);
      const samples = impactNoise.getChannelData(0);
      for (let i=0;i<samples.length;i++) samples[i] = (Math.random()*2-1)*(1-i/samples.length);
    }
    const time = audio.currentTime;
    const bass = audio.createOscillator();
    const body = audio.createGain();
    bass.type = 'triangle';
    bass.frequency.setValueAtTime(landing?112:heavy?164:218,time);
    bass.frequency.exponentialRampToValueAtTime(landing?43:heavy?53:84,time+.078);
    body.gain.setValueAtTime(landing?.17:heavy?.14:.105,time);
    body.gain.exponentialRampToValueAtTime(.001,time+.085);
    bass.connect(body).connect(audio.destination);
    bass.start(time); bass.stop(time+.09);
    const noise = audio.createBufferSource();
    const snap = audio.createBiquadFilter();
    const bite = audio.createGain();
    noise.buffer = impactNoise;
    snap.type = 'bandpass';
    snap.frequency.value = landing?440:heavy?830:1460;
    bite.gain.setValueAtTime(landing?.095:heavy?.16:.10,time);
    bite.gain.exponentialRampToValueAtTime(.001,time+.068);
    noise.connect(snap).connect(bite).connect(audio.destination);
    noise.start(time);
  } catch {}
}

characters.forEach((character, index) => {
  const button = document.createElement('button');
  button.className = 'character';
  button.style.setProperty('--accent', character.color);
  button.title = `${character.name} · ${factions[character.party].name} · ${character.style}`;
  button.setAttribute('aria-label',character.name);
  button.innerHTML = `<img alt="" src="${sprites[character.art].src}"><span class="character-caption"><span class="name">${character.name}</span><span class="character-party">${character.party}</span></span>`;
  button.addEventListener('click', () => { characterIndex = index; showSelection(); tone('pick'); });
  $('roster').append(button);
});
function showSelection() {
  const character = characters[characterIndex];
  Array.from($('roster').children).forEach((button, i) => {
    button.setAttribute('aria-pressed',i === characterIndex);
    button.disabled = selectionMode === 'duel-rival' && i === duelPlayer;
  });
  $('roster-label').textContent = { 'duel-rival':'ELIGE RIVAL', 'duel-player':'DUELO · ELIGE PERSONAJE', story:'HISTORIA · ELIGE PERSONAJE', quito:'QUITO A PIE · ELIGE PERSONAJE' }[selectionMode] ?? 'ELIGE PERSONAJE';
  $('play').textContent = selectionMode === 'duel-player' ? 'ELEGIR RIVAL' : selectionMode === 'duel-rival' ? 'PELEAR' : 'EMPEZAR';
  $('hero-sprite').src = sprites[character.art].src;
  $('hero-figure').classList.remove('is-animated');
  $('hero-preview').style.setProperty('--accent', character.color);
  $('selected-name').textContent = character.name;
  $('roster-note').textContent = `${character.party} · ${character.style.toUpperCase()}`;
  $('roster-note').title = factions[character.party].name;
  $('move-list').textContent = `${character.name} · ${factions[character.party].name} (${character.party}). Remate: ${character.finish}. Especial: ${character.special}.`;
}

const canvas = $('game');
const ctx = canvas.getContext('2d');
const heroCanvas = $('hero-motion');
const heroCtx = heroCanvas.getContext('2d');
const modePreview = $('mode-preview');
const modeCtx = modePreview.getContext('2d');
const modePreviewPortrait = window.matchMedia('(max-width: 640px) and (orientation: portrait)');
let modePreviewPaused = motionReduced;
let modePreviewTime = 0;
let modePreviewTick = -1;
const pressed = new Set();
const tapped = new Set();
const keys = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyJ: 'attack', KeyI: 'rise', KeyK: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyL: 'special', KeyE:'interact' };
const shownDialog = () => document.querySelector('dialog[open]');
let rivalVisionEnabled = false;
const fullscreenRoot = document.documentElement;
let viewportExpanded = false;
let fullscreenPending = false;
let fullscreenMessageTimer;
let fullscreenKeyboard;
let fullscreenHandlesEscape = false;
let fullscreenExitRequested = false;

function fullscreenMode() {
  const element = document.fullscreenElement ?? document.webkitFullscreenElement;
  return element===fullscreenRoot ? 'native' : viewportExpanded ? 'viewport' : '';
}

function refreshFullscreenControls() {
  const mode = fullscreenMode();
  const leftNative = mode!=='native' && fullscreenRoot.dataset.gameFullscreen==='native';
  if (leftNative) {
    fullscreenKeyboard?.unlock();
    fullscreenKeyboard = undefined;
    fullscreenHandlesEscape = false;
    fullscreenMessage('');
  }
  if (mode) fullscreenRoot.dataset.gameFullscreen = mode;
  else delete fullscreenRoot.dataset.gameFullscreen;
  for (const id of ['title-fullscreen','pause-fullscreen']) {
    const button = $(id);
    button.querySelector('.display-label').textContent =
      mode==='native' ? 'SALIR DE PANTALLA' : mode==='viewport' ? 'REDUCIR VISTA' : 'PANTALLA COMPLETA';
    button.title = mode==='native' ? 'Salir de pantalla completa (F)' :
      mode==='viewport' ? 'Reducir vista (F)' : 'Pantalla completa (F)';
  }
  const browserUsesEscape = mode==='native' && !fullscreenHandlesEscape;
  $('pause-key').textContent = browserUsesEscape ? 'P' : 'ESC';
  $('pause').setAttribute('aria-keyshortcuts',browserUsesEscape ? 'P' : 'Escape P');
  $('controls-pause-escape').hidden = browserUsesEscape;
  if (leftNative) {
    const pauseOnExit = !fullscreenExitRequested;
    fullscreenExitRequested = false;
    if (pauseOnExit && currentScreen==='finale' && quitoFinale?.mode==='play') playOrPauseFinale();
    if (pauseOnExit && currentScreen==='bakery' && bakeryGame?.mode==='play') toggleBakeryPause();
    if (pauseOnExit && currentScreen==='match' && !shownDialog() && ['playing','story-scene'].includes(state?.status)) pause();
  }
  if (currentScreen==='match' && state?.status==='playing' && document.activeElement===document.body && !shownDialog()) {
    canvas.focus({preventScroll:true});
  }
}

function fullscreenMessage(message) {
  const status = $('fullscreen-status');
  clearTimeout(fullscreenMessageTimer);
  status.hidden = !message;
  status.textContent = message;
  if (message) fullscreenMessageTimer = setTimeout(()=>{status.hidden = true;},3600);
}

async function enterNativeFullscreen() {
  const request = fullscreenRoot.requestFullscreen ?? fullscreenRoot.webkitRequestFullscreen;
  const enabled = document.fullscreenEnabled ?? document.webkitFullscreenEnabled;
  if (!request || enabled===false) return false;

  const keyboard = navigator.keyboard;
  let browserLock = false;
  try {
    if (!fullscreenRoot.requestFullscreen) await request.call(fullscreenRoot);
    else {
      const options = {
        navigationUI:'hide',
        // Web IDL only reads this option when the browser recognizes it.
        get keyboardLock() {
          browserLock = !keyboard?.lock;
          return browserLock ? 'browser' : 'none';
        },
      };
      try { await request.call(fullscreenRoot,options); }
      catch (error) {
        if (error.name!=='NotSupportedError') throw error;
        browserLock = false;
        await request.call(fullscreenRoot,{navigationUI:'hide'});
      }
    }
  } catch { return false; }

  fullscreenHandlesEscape = browserLock;
  if (fullscreenMode()==='native' && keyboard?.lock) {
    try {
      await keyboard.lock(['Escape']);
      if (fullscreenMode()==='native') {
        fullscreenKeyboard = keyboard;
        fullscreenHandlesEscape = true;
      } else keyboard.unlock();
    } catch {}
  }
  if (fullscreenMode()==='native' && !fullscreenHandlesEscape) {
    fullscreenMessage('Pulsa P para pausar. El navegador usa Esc para salir de pantalla completa.');
  }
  return true;
}

async function toggleGameFullscreen() {
  if (fullscreenPending) return;
  fullscreenPending = true;
  clearInput();
  fullscreenMessage('');
  try {
    const mode = fullscreenMode();
    if (mode==='native') {
      const exit = document.exitFullscreen ?? document.webkitExitFullscreen;
      fullscreenExitRequested = true;
      await exit.call(document);
    } else if (mode==='viewport') {
      viewportExpanded = false;
    } else if (!(await enterNativeFullscreen())) {
      viewportExpanded = true;
      fullscreenMessage('Vista ampliada. El navegador mantiene sus barras.');
    }
  } catch {
    fullscreenExitRequested = false;
    fullscreenMessage('El navegador no pudo cambiar la vista.');
  } finally {
    fullscreenPending = false;
    refreshFullscreenControls();
  }
}

function clearInput() {
  pressed.clear();
  tapped.clear();
  if (!state) return;
  state.player.buffer = null;
  state.player.jumpBuffer = 0;
  state.player.dashBuffer = 0;
}
function publicStatus() {
  if (!state) return;
  const { player, stage, rivals } = state;
  $('meter').firstElementChild.style.width = `${player.hp}%`;
  $('meter').setAttribute('aria-valuenow', Math.ceil(player.hp));
  const defeated = rivals.filter(rival => rival.done).length;
  $('hud-progress').textContent = state.quito?.trip ? `PRÓXIMA PARADA · ${metroStops[state.quito.trip.to].name}` :
    state.quito ? (state.quito.challenge ? quitoCast[state.quito.challenge].title : `RETOS ${quitoChallengeWins()}/${quitoChallenges.length}`) :
    state.mode === 'duel' ? `JEFE · ${rivals[0].card.name.split(' ').at(-1).toUpperCase()}` :
    stage.duel ? (defeated ? 'JEFE DERROTADO' : stage.leader?.name.toUpperCase() ?? 'EL VIGÍA') : `RIVALES ${defeated}/${rivals.length}`;
  const supports = state.mode === 'duel' ? rivals.filter(rival=>rival.support && !rival.done).length : 0;
  $('hud-support').hidden = !supports;
  $('hud-support').textContent = `REFUERZOS ${supports}`;
  $('hud-coins').hidden = state.mode !== 'campaign';
  const stageCollected = state.tokens.filter(token => collection.coins.has(token.id)).length;
  $('hud-coins').textContent = `MONEDAS ${stageCollected}/${state.tokens.length}`;
  $('hud-score').textContent = String(state.score).padStart(6,'0');
  $('focus-meter').textContent = `ESPECIAL ${Math.floor(player.focus)}%`;
  $('touch').querySelector('[data-action=special]').classList.toggle('charged', player.focus >= 100);
  $('hud-level').textContent = stage.name;
  if (state.mode==='duel') $('hud-map-count').textContent = `DUELO ${rivals[0].duelPhase+1}/${duelArenas.length}`;
  if (state.mode==='story') $('hud-map-count').textContent = `HISTORIA ${state.storyIndex+1}/${storyRooms.length}`;
  if (state.quito) $('hud-map-count').textContent = 'QUITO A PIE';
}

function showScreen(next, restartMusic = next==='match') {
  currentScreen = next;
  $('title-screen').hidden = next!=='title';
  $('mode-screen').hidden = next!=='modes';
  $('character-screen').hidden = next!=='characters';
  $('arena').hidden = next!=='match';
  $('bakery-screen').hidden = next!=='bakery';
  $('quito-finale').hidden = next!=='finale';
  syncMusic(restartMusic);
}

function openModes(selected='mode-free') {
  showScreen('modes');
  $(selected).focus({ preventScroll:true });
  tone('pick');
}

function openRoster(mode = 'campaign') {
  if (mode.startsWith('duel-') && !duelUnlocked()) {
    $('duel-lock-dialog').showModal();
    tone('alert');
    return;
  }
  selectionMode = mode;
  showScreen('characters');
  showSelection();
  $('roster').children[characterIndex].focus({ preventScroll:true });
  tone('pick');
}

function startCampaign() {
  stageIndex = 0;
  stagePickups.clear();
  startMatch();
}

function startStoryRoom(index, score=0, player=null) {
  startMatch(score,null,{ index,player });
  beginStoryScene(state.stage.intro);
}

function rememberQuito() {
  syncQuitoFinaleUnlock();
  try { localStorage.setItem(quitoSaveKey,JSON.stringify(quitoProgress)); return true; }
  catch { return false; }
}

function quitoChallengeWins() {
  return quitoChallenges.filter(id=>quitoProgress.wins.includes(id)).length;
}

function saveGuitarStep(next) {
  quitoProgress.guitar = next;
  quitoProgress.x = state.player.x;
  rememberQuito();
}

function quitoSerenade() {
  const talk = state.quito?.talk;
  return (talk?.guitar==='return' && talk.line>0) || state.quito?.encoreUntil>state.clock;
}

function visitQuito(room, x, score=state?.score ?? 0) {
  const stage = quitoRooms[room];
  const arrival = clamp(x,stage.exits?.left ? 100 : 32,stage.exits?.right ? stage.end-63 : stage.end+25);
  const points = stage.doors.map(([at,to,spawn,width]) => {
    const campusExit = room==='campus' && to==='acceso-usfq';
    const officeExit = room==='office';
    const heading = stage.station || campusExit || officeExit || (room==='asamblea-vestibulo' && to==='asamblea-plaza') ? 'Salir' : 'Entrar';
    const metro = Boolean(quitoRooms[to].station) || room==='bulevar' && to==='pasaje-24';
    const streetSign = room==='plaza' && to==='espejo' ? 'espejo' : to==='cuenca' ? 'cuenca' : null;
    const exitBoard = stage.station==='sanfrancisco' ? sanFranciscoExitBoards[to] : metroExitBoard;
    const board = streetSign==='espejo' ? espejoBoard : stage.station ? exitBoard :
      campusExit ? campusExitBoard : officeExit ? null : quitoBoards[to];
    const name = to==='pasaje-24' ? (stage.station ? 'Bulevar 24 de Mayo' : 'Metro · San Francisco') : quitoRooms[to].name;
    return { x:at, door:true, metro, streetSign, reach:width/2, board,
      boardOffset:streetSign==='espejo' ? 41 : campusExit ? -50 : 66, label:`${heading} · ${name}`,
      use:() => visitQuito(to,spawn) };
  });
  if (stage.boarding) points.push({ x:stage.boarding, door:true, reach:87, board:metroTrainBoard,
    label:'Subir al metro', use:openQuitoMetro });
  if (stage.local) {
    const [id,at] = stage.local;
    points.push({ x:at, label:`Hablar con ${quitoCast[id].name}`, use:() => talkQuito(id) });
  }
  if (stage.desk) points.push({ x:stage.desk, label:'Consultar escritorio', use:() => talkQuito('desk') });
  if (stage.note) points.push({ x:stage.note[0], label:stage.note[1], use:() => talkQuito('note') });
  if (stage.parcel && quitoProgress.errand==='asked') {
    const [at,y] = stage.parcel;
    points.push({ x:at, y, label:'Recoger el cajón', use:() => {
      quitoProgress.errand = 'found';
      rememberQuito();
      state.quito.points = state.quito.points.filter(point=>point.y!==y);
      announce('Cajón recogido. Llévaselo a Mateo.',2.5);
      tone('point');
    } });
  }
  if (room==='pasaje' && quitoProgress.guitar==='pickup') {
    points.push({ x:guitarQuest.pickup.point, guitar:true, label:'Recoger guitarra', use:() => {
      saveGuitarStep(guitarQuest.pickup.next);
      state.quito.points = state.quito.points.filter(point=>!point.guitar);
      updateQuitoTarget();
      announce('Guitarra recuperada. Llévasela a Sol.',3);
      tone('point');
    } });
  }
  addQuitoExpansionPoints(room,points);
  quitoProgress.room = room;
  quitoProgress.x = arrival;
  if (!quitoProgress.visited.includes(room)) quitoProgress.visited.push(room);
  rememberQuito();
  startMatch(score,null,null,{room,x:arrival,points,target:null});
  updateQuitoTarget();
}

function openQuitoMetro() {
  if (state?.status!=='playing' || !state.stage.station) return;
  clearInput();
  const current = state.stage.station;
  $('metro-origin').textContent = `Desde ${metroStops[current].name}`;
  for (const id of Object.keys(metroStops)) $(`metro-to-${id}`).hidden = id===current;
  $('quito-metro-dialog').showModal();
  const first = Object.keys(metroStops).find(id=>id!==current);
  $(`metro-to-${first}`).focus({preventScroll:true});
}

function boardQuitoMetro(to) {
  if (shownDialog()!==$('quito-metro-dialog') || !state?.stage.station ||
      state.stage.station===to || !Object.hasOwn(metroStops,to)) return;
  const from = state.stage.station;
  const stops = Object.keys(metroStops);
  const direction = metroStops[from].fictional || metroStops[to].fictional ? 'RUTA FICTICIA' :
    stops.indexOf(to)>stops.indexOf(from) ? 'HACIA EL NORTE' : 'HACIA EL SUR';
  const trip = { from, to, direction, duration:4.8 };
  const score = state.score;
  $('quito-metro-dialog').close();
  startMatch(score,null,null,{room:'tren',x:386,points:[],target:null,trip});
  tone('pick');
}

function crossQuitoEdge() {
  const { player,stage } = state;
  if (player.y<FLOOR-60) return false;
  const exit = player.x<=44 ? stage.exits?.left : player.x>=stage.end+21 ? stage.exits?.right : null;
  if (!exit) return false;
  visitQuito(...exit);
  return true;
}

function updateQuitoTarget() {
  const { quito, player } = state;
  const target = quito.points.reduce((nearest, point) => {
    if (!quitoPointAvailable(point)) return nearest;
    const distance = Math.abs(player.x-point.x);
    return distance<=(point.reach ?? 48) && Math.abs(player.y-(point.y ?? FLOOR))<=(point.door ? 60 : 34) &&
      (!nearest || distance<Math.abs(player.x-nearest.x)) ? point : nearest;
  },null);
  const button = $('quito-interact');
  quito.target = target;
  const caption = target?.finale && !quitoNight() ? 'Esperar al anochecer' : target?.label;
  if (caption && button.textContent!==caption) button.textContent = caption;
  button.hidden = !target;
}

function talkQuito(id) {
  const won = quitoProgress.wins.includes(id);
  const firstRequest = id==='mateo' && quitoProgress.errand==='new';
  const delivery = id==='mateo' && quitoProgress.errand==='found';
  if (firstRequest) quitoProgress.errand = 'asked';
  if (delivery) quitoProgress.errand = 'delivered';
  if (firstRequest || delivery || id==='desk') {
    quitoProgress.x = state.player.x;
    const saved = rememberQuito();
    if (id==='desk') announce(saved?'Partida guardada.':'Partida disponible en esta sesión.',2);
  }
  const offers = quitoCast[id]?.hp && (id!=='mateo' || quitoProgress.errand==='delivered');
  const lines = {
    desk:`Lugares visitados: ${quitoProgress.visited.length} de ${quitoRoomTotal}. Retos ganados: ${quitoChallengeWins()} de ${quitoChallenges.length}. Puedes consultar el mapa con M.`,
    note:state.stage.note?.[3],
    ines:'La oficina está a tu disposición. Desde el patio puedes visitar el Gabinete Manuela Sáenz, el Salón Amarillo o salir hacia la Plaza Grande.',
    sol:won?'¡Buena ronda! Si quieres, echamos la revancha.':'Soy Sol. Cuando cierro la barra me gusta entrenar los reflejos. ¿Te animas a un asalto?',
    mateo:won?'Ese cajón llegó sano y salvo. Y todavía me debes la revancha.':delivery?
      '¡Ese es mi cajón! Muchas gracias. ¿Quieres que te enseñe cómo entrenamos aquí?':
      quitoProgress.errand==='delivered'?'¿Listo para el reto del mercado?':
      'Dejé un cajón sobre unas cajas al otro lado de la Plaza de San Francisco. Si me lo traes, te reto a un asalto.',
    dario:won?'Tienes buen juego de pies. Vuelve cuando quieras otro asalto.':'Aquí entrenamos con los guantes puestos. Esquiva mi embestida y aprovecha cuando baje la guardia. ¿Empezamos?',
    elisa:quitoProgress.games.includes('bakery')?
      'El obrador sigue abierto. Puedes batir tu récord de la última hornada o quedarte para un asalto.':
      '¿Me das una mano con los hornos? En el obrador tengo tres bandejas que sacar al punto. También puedo retarte a un asalto aquí.',
    tomas:won?'Buen pulso. Avísame si quieres otra ronda.':'Soy Tomás. Tallar madera enseña a medir la fuerza. ¿Te animas a un asalto aquí en la tienda?',
    clara:'En este gabinete preparamos las visitas al despacho. Si te gustan los retratos, cruza el patio y visita el Salón Amarillo.',
    benjamin:'Bienvenido al patio. Desde aquí puedes ir a tu oficina, al Gabinete Manuela Sáenz o al Salón Amarillo. La entrada de la izquierda vuelve a la plaza.',
    nora:'Antes de que empiece la función, cruza por la derecha hacia San Blas. El olor a pan de Elisa llega hasta aquí.',
    maite:won?'Encontraste el ritmo de la órbita. ¿Lo probamos otra vez?':'Soy Maite. En el observatorio aprendemos a seguir lo que se mueve. ¿Te animas a una ronda de reflejos?',
    julian:won?'Buena ronda. El caballete puede esperar si quieres la revancha.':'Soy Julián. Aquí pinto los domingos. Entre cuadro y cuadro practicamos juego de pies. ¿Quieres probar?',
    lucia:won?'Cuidaste el equilibrio. Avísame si quieres repetir el entrenamiento.':'Soy Lucía. Ven al claro para un asalto de práctica. Las orquídeas se quedan detrás del vidrio.',
    camila:won?'¡Buen asalto! Cuando quieras hacemos la revancha.':'Soy Camila. ¿Te animas a un asalto de práctica aquí, junto al césped del Cuadrángulo?',
    valentina:'¡Bienvenido al Palacio Legislativo! Sigue el cartel de Archivo-Biblioteca para visitar la colección. Más a la derecha empieza el recorrido de los salones hasta el Pleno.',
    aurelio:'Aquí guardamos actas, publicaciones y documentos legislativos. Me gusta rastrear cómo cambió una ley entre su primer borrador y la votación.',
    amalia:'Bienvenido al Alabado. El arco del zaguán que acabas de cruzar tiene una bóveda de media cúpula. En las salas, fíjate en las formas de los vasos de cerámica.',
    bruno:quitoNight() ?
      'Ahora se distinguen mejor las gárgolas con los focos. Busca la tortuga en el costado de la Basílica.' :
      'Estoy buscando la mejor luz para las torres. Vuelve al anochecer y verás cómo resaltan los animales tallados en la piedra.',
    rosa:'Por la Cuenca llegas a la Casa del Alabado. Si sigues al otro lado de la plaza, bajas al Bulevar 24 de Mayo y encuentras el otro acceso al Metro.',
    martin:'Mi parte favorita del barrio es este parque, frente a la iglesia. La estación queda al otro lado de la avenida Rodrigo de Chávez. Sigue el cartel del Metro para volver.',
    maribel:'El teatro cierra, pero yo entreno un rato más. ¿Probamos un asalto entre los faroles?',
    simon:'Cuando empieza la música hago mi última ronda por La Ronda. ¿Te mides conmigo?',
    farolera:'Tu pasaporte ya tiene historias para contar. Te esperaba al calor de estos faroles.',
    relojero:'Llegaste justo al último toque. A ver si puedes seguirle el ritmo al reloj.',
  };
  state.quito.talk = { id, offers, age:0 };
  state.status = 'quito-talk';
  clearInput();
  setArenaControls(false);
  $('quito-interact').hidden = true;
  $('story-speaker').textContent = id==='desk'?'Escritorio presidencial':id==='note'?state.stage.note[2]:quitoCast[id].name;
  $('story-portrait').src = sprites[quitoCast[id]?.art ?? state.character.art].src;
  $('story-text').textContent = lines[id];
  showQuitoSealResult($('quito-talk-seal'),delivery?'errand':null);
  $('story-next').textContent = offers ? (won?'REVANCHA':'ACEPTAR RETO') : 'CONTINUAR';
  $('story-skip').textContent = 'VOLVER';
  $('story-skip').hidden = !offers;
  const quest = guitarQuest[quitoProgress.guitar];
  $('story-quest').hidden = id!=='elisa' && quest.contact!==id;
  $('story-quest').textContent = id==='elisa'?'IR AL OBRADOR':quest.contact===id?quest.label:'';
  $('story-dialogue').hidden = false;
  $(id==='elisa'?'story-quest':'story-next').focus({preventScroll:true});
  tone('pick');
}

function beginGuitarTalk() {
  const talk = state?.quito?.talk;
  const step = quitoProgress.guitar;
  if (state?.status!=='quito-talk' || !talk || talk.guitar || guitarQuest[step].contact!==talk.id) return;
  Object.assign(talk,{ guitar:step,line:0,age:0 });
  if (step==='return') {
    const x = state.stage.local[1]-112;
    Object.assign(state.player,{ x,y:FLOOR,vx:0,vy:0,grounded:true,face:1 });
  }
  showGuitarLine();
  $('story-next').focus({preventScroll:true});
}

function showGuitarLine() {
  const { guitar,line } = state.quito.talk;
  const step = guitarQuest[guitar];
  $('story-speaker').textContent = guitar==='return' && line===1 ? 'Serenata' : quitoCast[step.contact].name;
  $('story-text').textContent = step.lines[line];
  $('story-next').textContent = line===step.lines.length-1 ? step.action : 'SIGUIENTE';
  $('story-skip').hidden = false;
  $('story-quest').hidden = true;
  $('story-dialogue').dataset.serenade = String(quitoSerenade());
}

function closeQuitoTalk(accept) {
  const { room,talk } = state.quito;
  let completed = false;
  if (accept && talk.guitar) {
    const step = guitarQuest[talk.guitar];
    if (talk.line<step.lines.length-1) {
      talk.line++;
      talk.age = 0;
      showGuitarLine();
      if (talk.guitar==='return' && talk.line===1) syncMusic();
      else tone('pick');
      return;
    }
    saveGuitarStep(step.next);
    completed = step.next==='complete';
    announce(completed ? 'Serenata de La Ronda' : 'Objetivo actualizado · M para ver el mapa',3.5,completed?'guitar':null);
    tone(completed ? 'win' : 'point');
  } else if (accept && talk.offers) {
    const challenger = quitoCast[talk.id];
    startMatch(state.score,null,null,{room,x:challenger.x ? challenger.x-155 : 265,challenge:talk.id,opponentX:challenger.x,returnX:state.player.x});
    announce(quitoCast[talk.id].title,1.6);
    return;
  }
  state.quito.talk = null;
  if (completed) state.quito.encoreUntil = state.clock+12;
  hideStoryScene();
  resume();
  updateQuitoTarget();
}

function finishQuitoChallenge() {
  const id = state.quito.challenge;
  const first = !quitoProgress.wins.includes(id);
  if (first) quitoProgress.wins.push(id);
  rememberQuito();
  publicStatus();
  showAdvance('¡RETO SUPERADO!',first?'':quitoCast[id].title,quitoCast[id].room?'VOLVER AL LUGAR':'VOLVER AL LOCAL');
  if (first) showQuitoSealResult($('quito-level-seal'),id);
}

function confirmRoster() {
  if (selectionMode === 'duel-player') {
    duelPlayer = characterIndex;
    characterIndex = (characterIndex+1)%characters.length;
    openRoster('duel-rival');
  } else if (selectionMode === 'duel-rival') {
    const opponent = characterIndex;
    characterIndex = duelPlayer;
    stageIndex = 0;
    startMatch(0,opponent);
  } else if (selectionMode === 'story') startStoryRoom(0);
  else if (selectionMode === 'quito') visitQuito(quitoProgress.room,quitoProgress.x,0);
  else startCampaign();
}

function createRival({ x, hp, order=0, ledge=null, party=null, sprite, opponent=null, boss=false, entry=null, uniform=null, assembly=null, assemblyLeader=false }) {
  const card = opponent===null ? null : characters[opponent];
  const y = ledge?.y ?? FLOOR;
  const faction = party ? factions[party] : null;
  const art = sprite ?? faction.sprite;
  return { x,y,home:entry?.target ?? x,ledge,grounded:true,vx:0,vy:0,face:entry?.side ?? -1,hp,maxHp:hp,phase:order*.51,
    windup:.6,hit:0,flash:0,pulse:0,done:false,party,walking:false,stride:0,landing:0,ready:false,
    patrol:order%2?1:-1,nextHop:.9+(order%4)*.56,chaseUntil:0,nextClimb:0,climbX:null,
    color:card?.color ?? faction?.color ?? assembly?.color ?? gangPalette[sprite],sprite:art,
    style:rivalStyles[assembly?.styleArt ?? art] ?? defaultRivalStyle,assemblyLeader,
    boss,card,opponent,duelMove:null,focus:18,guard:0,attacks:0,attack:null,bossPhase:0,shifting:0,slam:null,
     duelPhase:0,nextTechnique:2.10,support:Boolean(entry),uniform,entry };
}

function startMatch(score = 0, opponent = null, story = null, quito = null) {
  const versus = opponent !== null;
  const stage = quito ? quitoRooms[quito.room] : versus ? duelArenas[0] : story ? storyRooms[story.index] : stages[stageIndex];
  const revealRoom = Boolean(state && currentScreen==='match' && state.stage!==stage && !story && !versus);
  const character = characters[characterIndex];
  const parties = versus || story || quito ? null : stage.parties?.filter(party => party !== character.party);
  const platforms = stage.blocks.map(([x,y,w,art]) => ({ x,y,w,art }));
  const walls = stage.walls.map(([x,y,w,art]) => ({ x,y,w,art }));
  const surfaces = [...platforms,...walls].sort((a,b)=>a.y-b.y);
  const challenger = quitoCast[quito?.challenge];
  const spawns = quito ? (challenger ? [[quito.opponentX ?? stage.local[1],0,challenger.art,challenger.hp]] : []) :
    versus ? [[690,0,characters[opponent].art]] : stage.rivals;
  const chapterBossHp = (stage.leader?.phaseHp ?? bossPhaseHp)*bossPhases.length;
  const rivals = spawns.map(([x, platform, sprite, storyHp], i) => {
    const ledge = platform > 0 ? platforms[platform] : null;
    const party = parties ? parties[(i + characterIndex) % parties.length] : null;
    const hp = storyHp ?? (versus ? duelBossHp : stage.duel ? chapterBossHp : stage.gang ? 7+Number(i%3===1) : 4+Number(i%3===1)+Number(stageIndex>1 && i===stage.rivals.length-1));
    const assemblyLeader = Boolean(story && sprite===storyCast.speaker.art);
    const assembly = challenger ?? stage.leader ?? (story && !stage.gang ? (assemblyLeader ? storyCast.speaker : storyCast.dissent) : null);
    return createRival({ x,hp,order:i,ledge,party,sprite,opponent,boss:Boolean(stage.duel),assembly,assemblyLeader });
  });
  const tokens = versus || story || quito ? [] : stageCoins[stageIndex].map(coin => ({ ...coin,used:stagePickups.has(coin.id) }));
  const medkits = (quito && !challenger ? [] : stage.medkits ?? []).map(([x,floor]) => ({ x,y:floor-22,used:false }));
  const kitDrops = stage.kitDrops ? { nextAt:stage.duel ? Infinity : stage.kitDrops.first, nextPad:0, active:null } : null;
  state = { stage, character, opponent, quito, mode:quito?'quito':versus?'duel':story?'story':'campaign', score:score+tokens.filter(token=>token.used).length*20, startScore:score, platforms, walls, surfaces, rivals, tokens, medkits, kitDrops,
    bombs:[], sweeps:[], projectiles:[], effects:[], particles:[], clock:0, ambienceTime:0, camera:0, status:story?'story-scene':'playing', combo:0, comboLeft:0, notice:'', noticeTime:0, shake:0, freeze:0, resultAge:0, duelStarted:false, exitArmed:true, exitRewarded:false,
    duelEscape:null, duelArrivalUntil:0, knockout:null, revealRoom,
    storyIndex:story?.index,storyScene:null,storyRevealUntil:0,storyClearAt:null,
    player:{ x:quito?.x ?? (versus?245:128),y:FLOOR,vx:0,vy:0,face:1,hp:story?.player?.hp ?? 100,focus:story?.player?.focus ?? (versus?50:0),grounded:true, wall:0, coyote:0, jumpBuffer:0, jumpAge:0, dash:0,dashWait:0,dashBuffer:0,inv:0,airLock:0, hurt:0, airborneStrike:false, strike:null, buffer:null, chain:-1, chainUntil:0, walking:false, stride:0, landing:0 } };
  if (quito) state.camera = clamp(state.player.x-335,0,stage.end-W+100);
  showScreen('match',!story?.player && !quito);
  $('end-screen').hidden = true;
  $('level-prompt').hidden = true;
  $('rival-hud').hidden = !rivals.length;
  hideStoryScene();
  setArenaControls(true);
  $('hud-name').textContent = character.name;
  $('hud-portrait').src = sprites[character.art].src;
  $('quito-interact').hidden = true;
  $('quito-map').hidden = !quito || Boolean(challenger || quito.trip);
  $('quito-agility-stop').hidden = true;
  updateQuitoHour();
  if (!versus && !story && !quito) $('hud-map-count').textContent = `${String(stageIndex+1).padStart(2,'0')} / ${String(stages.length).padStart(2,'0')}`;
  $('hud-map-count').title = stage.city;
  $('hud-level').title = story || quito ? stage.city : stage.callout;
  clearInput();
  publicStatus();
  draw();
  canvas.focus({ preventScroll:true });
  if (!revealRoom || !quito) tone('pick');
}

function menu() {
  state = null;
  selectionMode = 'campaign';
  clearInput();
  hideStoryScene();
  showScreen('title');
  showSelection();
  const canDuel = duelUnlocked();
  $('title-duel').toggleAttribute('data-locked',!canDuel);
  $('title-duel').setAttribute('aria-haspopup',canDuel ? 'false' : 'dialog');
  $('duel-progress').textContent = canDuel ? 'DUELO DESBLOQUEADO' :
    `${collection.coins.size}/${coinIds.size} monedas · Vigía ${collection.boss?'vencido':'pendiente'}`;
  $('title-play').focus({ preventScroll:true });
}

function setArenaControls(playing) {
  canvas.inert = !playing;
  $('touch').inert = !playing;
  $('pause').disabled = !playing;
  $('rival-view').disabled = !playing;
}

function hideStoryScene() {
  $('story-dialogue').hidden = true;
  $('story-dialogue').dataset.serenade = 'false';
  $('story-quest').hidden = true;
  showQuitoSealResult($('quito-talk-seal'),null);
  $('arena').dataset.storyScene = 'false';
}

function beginStoryScene(lines, outcome='fight') {
  state.storyClearAt = null;
  state.storyScene = { lines, index:0, age:0, shotAge:0, outcome };
  state.status = 'story-scene';
  clearInput();
  setArenaControls(false);
  $('arena').dataset.storyScene = 'true';
  showStoryLine();
  syncMusic();
  $('story-next').focus({ preventScroll:true });
}

function showStoryLine() {
  const scene = state.storyScene;
  const [role,text] = scene.lines[scene.index];
  const who = role==='hero' ? state.character : storyCast[role];
  $('story-portrait').src = sprites[who.art].src;
  $('story-speaker').textContent = who.name;
  $('story-text').textContent = text;
  const action = { fight:'PELEAR', next:'SEGUIR', finish:'TERMINAR' };
  $('story-skip').hidden = false;
  $('story-skip').textContent = 'SALTAR';
  $('story-next').textContent = scene.index<scene.lines.length-1 ? 'SIGUIENTE' : action[scene.outcome];
  $('story-dialogue').hidden = false;
}

function advanceStoryScene(skip=false) {
  if (state?.status!=='story-scene') return;
  const scene = state.storyScene;
  if (!skip && scene.index<scene.lines.length-1) {
    scene.index++;
    scene.shotAge = 0;
    showStoryLine();
    tone('pick');
    return;
  }
  state.storyScene = null;
  hideStoryScene();
  if (scene.outcome==='finish') {
    showAdvance('¡CARONDELET RECUPERADO!',`PUNTOS ${state.score} · CENTRO HISTÓRICO`,'TÍTULO');
    return;
  }
  if (scene.outcome==='next') {
    startStoryRoom(state.storyIndex+1,state.score,state.player);
    return;
  }
  state.storyRevealUntil = state.clock+.32;
  resume();
  announce(state.stage.guide,1.8);
  tone('phase');
}

function overlay(status) {
  if (!state) return;
  state.status = status;
  if (status==='alert') state.resultAge = 0;
  clearInput();
  $('quito-interact').hidden = true;
  const data = {
    paused: ['', 'PAUSA', '', 'CONTINUAR'],
    loss: ['FIN DE LA RONDA', 'SIN ENERGÍA', `PUNTOS ${state.score}`, state.quito?'VOLVER AL LOCAL':'REINTENTAR'],
    alert: ['CAPÍTULO FINAL · HISTORIA FICTICIA', 'DERROTA A LAS PANDILLAS',
      'Ve al Muelle del Guayas. Abre paso hasta la Fortaleza del Estero y enfrenta a El Vigía.', 'IR AHORA'],
  }[status];
  ['end-label','end-title','end-text','end-primary'].forEach((id, i) => { $(id).textContent = data[i]; });
  $('end-label').hidden = !data[0];
  $('end-text').hidden = !data[2];
  $('pause-controls').hidden = status!=='paused';
  $('pause-sound').hidden = status!=='paused';
  $('pause-fullscreen').hidden = status!=='paused';
  $('end-menu').hidden = status==='alert';
  $('alert-keys').hidden = status!=='alert';
  $('end-screen').dataset.state = status;
  $('end-screen').hidden = false;
  if (state.storyScene) $('story-dialogue').hidden = true;
  setArenaControls(false);
  $('end-primary').focus({preventScroll:true});
  syncMusic();
  if (status !== 'paused') tone(status);
}

function resume() {
  $('end-screen').hidden = true;
  $('level-prompt').hidden = true;
  state.status = state.storyScene ? 'story-scene' : 'playing';
  setArenaControls(!state.storyScene);
  if (state.storyScene) showStoryLine();
  (state.storyScene ? $('story-next') : canvas).focus({preventScroll:true});
  syncMusic();
}

function pause() {
  if (['playing','story-scene'].includes(state?.status)) overlay('paused');
  else if (state?.status === 'paused') resume();
}

function advanceCampaign() {
  if (state.quito) { visitQuito(state.quito.room,state.quito.returnX); return; }
  if (state.mode === 'duel') { startMatch(0,state.opponent); return; }
  if (state.mode === 'story') { menu(); return; }
  if (stageIndex === stages.length-1) { menu(); return; }
  stageIndex++;
  startMatch(state.score);
}

function finishLevel() {
  if (!state.exitRewarded) {
    state.score += Math.floor(state.player.hp)*3;
    state.exitRewarded = true;
  }
  publicStatus();
  if (stageIndex===stages.length-1) {
    collection.boss = true;
    saveCollection();
    const detail = duelUnlocked() ? 'Modo Duelo desbloqueado.' : `El Vigía derrotado · ${collection.coins.size}/${coinIds.size} monedas`;
    showAdvance('¡VICTORIA!',detail,'TÍTULO');
    return;
  }
  const missing = state.tokens.filter(token=>!collection.coins.has(token.id)).length;
  const next = stages[stageIndex+1].name;
  if (stageIndex === alertStage) {
    overlay('alert');
  } else {
    const detail = missing ? `${next} · Faltan ${missing} monedas aquí (Esc para volver)` : next;
    showAdvance(state.stage.gang?'MUELLE ASEGURADO':'ESCENARIO SUPERADO',detail,'SIGUIENTE');
  }
}

function showAdvance(title, detail, action, won = true) {
  state.status = won?'clear':'duel-loss';
  state.resultAge = 0;
  clearInput();
  setArenaControls(false);
  $('level-result').textContent = title;
  $('level-detail').textContent = detail;
  $('level-detail').hidden = !detail;
  showQuitoSealResult($('quito-level-seal'),null);
  $('advance-level').textContent = `Enter · ${action}`;
  $('level-prompt').hidden = false;
  $('advance-level').focus({ preventScroll:true });
  syncMusic();
  tone(won?'win':'loss');
}

function announce(text, time = 1.3, seal = null) {
  state.notice = text;
  state.noticeTime = time;
  state.noticeSeal = seal;
}

function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 23 + Math.random() * 125;
    state.particles.push({ x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-25,life:.28+Math.random()*.26, color,size:2+Math.floor(Math.random()*3) });
  }
}

function effect(x,y,text,color,kind='text', face=1) {
  const total = { text:.75, trail:.24, impact:.24, special:.47, dust:.30 }[kind];
  state.effects.push({x,y,text,color,kind,face,life:total,total});
}

function beginKnockout(actor, direction) {
  const { stage,duelStarted } = state;
  const arena = duelStarted ? stage.duel : null;
  const left = arena?.left ?? 24;
  const right = arena?.right ?? stage.end+30;
  const fallDirection = Math.sign(direction) || -actor.face;
  const targetX = clamp(actor.x+fallDirection*(motionReduced ? 10 : 38),Math.min(left,actor.x),Math.max(right,actor.x));
  const support = surfaceBelow(targetX,actor.y);
  actor.defeat = { age:0, x:actor.x, y:actor.y, targetX, floor:support?.y ?? FLOOR, direction:fallDirection, landed:false };
  actor.walking = false;
  actor.ready = false;
  state.knockout = actor;
  state.status = 'knockout';
  clearInput();
  setArenaControls(false);
}

function updateKnockout(dt) {
  if (state.freeze > 0) { state.freeze -= dt; return; }
  const { knockout:actor, player } = state;
  const { defeat } = actor;
  defeat.age += dt;
  state.clock += dt;
  state.shake = Math.max(0,state.shake-dt);
  state.noticeTime -= dt;
  updateEffects(dt);
  if (actor!==player) {
    const strike = player.strike;
    if (strike) {
      strike.time += dt;
      if (strike.time>=strike.end) player.strike = null;
    }
    movePlayer(dt);
  }
  const progress = Math.min(1,defeat.age/knockoutFallTime);
  const lift = motionReduced ? 0 : 23*Math.sin(progress*Math.PI);
  actor.x = defeat.x+(defeat.targetX-defeat.x)*(1-(1-progress)**2);
  const supportY = surfaceBelow(actor.x,defeat.y)?.y ?? FLOOR;
  const fallY = defeat.floor+(defeat.y-defeat.floor)*(1-progress**2)-lift;
  actor.y = progress===1 ? defeat.floor : Math.min(fallY,supportY);
  const screenX = clamp(actor.x-state.camera,96,W-96);
  const cameraTarget = clamp(actor.x-screenX,0,state.stage.end-W+100);
  state.camera += (cameraTarget-state.camera)*Math.min(1,dt*10);
  if (!defeat.landed && progress===1) {
    defeat.landed = true;
    actor.grounded = true;
    const color = actor===player ? state.character.color : actor.color;
    effect(actor.x,actor.y-2,'',color,'dust',defeat.direction);
    impactSound('landing');
    if (!motionReduced) burst(actor.x,actor.y-4,color,7);
  }
  if (defeat.age < knockoutFallTime+knockoutHoldTime) return;
  state.knockout = null;
  if (actor===player) {
    if (state.mode==='duel') showAdvance('DUELO PERDIDO',`${state.rivals[0].card.name} gana esta ronda.`,'REVANCHA',false);
    else overlay('loss');
  } else if (state.quito?.challenge) {
    finishQuitoChallenge();
  } else if (state.mode==='duel') {
    finishDuel();
  } else if (state.mode==='campaign') {
    finishLevel();
  } else {
    resume();
  }
}

function scoreHit(rival, strike) {
  const { player, character } = state;
  const { move, kind, face } = strike;
  const heavy = move.power > 1;
  const phaseFloor = rival.boss ? (bossPhases.length-1-rival.bossPhase)*(state.stage.leader?.phaseHp ?? bossPhaseHp) :
    rival.card ? (duelArenas.length-1-rival.duelPhase)*duelPhaseHp : 0;
  const power = rival.guard>0 ? Math.max(1,Math.ceil(move.power/2)) : move.power;
  rival.hp = Math.max(phaseFloor,rival.hp-power);
  rival.face = Math.sign(player.x-rival.x) || -face;
  rival.vx = face*(kind === 'finish' ? character.finishPush : move.push)*(rival.boss ? .48 : 1);
  rival.vy = Math.min(rival.vy,rival.boss ? Math.max(-155,move.launch) : move.launch);
  rival.climbX = null;
  rival.hit = (rival.boss || rival.card) ? (heavy?.19:.13) : (heavy?.40:.32);
  rival.flash = .095;
  if (!rival.boss) rival.windup = Math.max(.42,rival.windup);
  if (kind !== 'special') player.focus = Math.min(100,player.focus + (heavy ? 19 : 14));
  if (rival.card) rival.focus = Math.min(100,rival.focus+power*6);
  state.combo = state.comboLeft > 0 ? state.combo + 1 : 1;
  state.comboLeft = 1.45;
  state.score += 40 + Math.min(6,state.combo-1)*15;
  state.shake = heavy ? .25 : .11;
  state.freeze = Math.max(state.freeze, kind === 'special' ? .095 : heavy ? .070 : .038);
  burst(rival.x,rival.y-57,character.color,heavy ? 19 : 9);
  effect(rival.x-face*12,rival.y-52,heavy?'heavy':'quick',character.color,'impact',face);
  impactSound(heavy);
  if (kind === 'finish') effect(rival.x,rival.y-103,character.finish.toUpperCase(),'#ffe999');
  if (rival.hp === 0) {
    rival.done = true;
    rival.fade = .53;
    state.score += 95;
    player.hp = Math.min(100,player.hp + (state.stage.gang ? 2 : 7));
    if (rival.boss) {
      state.kitDrops.active = null;
      rival.slam = null;
      rival.attack = null;
      state.bombs.length = 0;
      state.sweeps.length = 0;
      state.projectiles.length = 0;
      state.score += 600;
    }
    tone('point');
    if (rival.boss || rival.card || rival.assemblyLeader || state.quito?.challenge) beginKnockout(rival,face);
  } else if (phaseFloor && rival.hp === phaseFloor) {
    if (rival.boss) shiftBossPhase(rival);
    else beginDuelEscape(rival);
  }
}

function beginDuelEscape(rival) {
  const exit = state.stage.end+25;
  const travel = motionReduced ? .35 : clamp((exit-rival.x)/640,.32,1.30);
  state.duelEscape = { age:0, from:rival.x, startY:rival.y, exit, travel };
  state.player.strike = null;
  state.player.walking = false;
  state.player.face = 1;
  state.projectiles.length = 0;
  state.sweeps.length = 0;
  state.kitDrops.active = null;
  rival.duelMove = null;
  rival.face = 1;
  clearInput();
  announce(`${rival.card.name.toUpperCase()} SE RETIRA`,travel+.5);
  tone('phase');
}

function updateDuelEscape(dt) {
  const { duelEscape:escape, player, rivals } = state;
  const rival = rivals[0];
  escape.age += dt;
  rival.hit = Math.max(0,rival.hit-dt);
  rival.flash = Math.max(0,rival.flash-dt);
  player.y = Math.min(FLOOR,player.y+dt*360);
  player.grounded = player.y===FLOOR;
  player.vy = player.grounded ? 0 : 360;
  updateEffects(dt);
  if (escape.age<duelRetreatBeat) return;
  const progress = clamp((escape.age-duelRetreatBeat)/escape.travel,0,1);
  const x = escape.from+(escape.exit-escape.from)*progress;
  rival.stride += Math.abs(x-rival.x);
  rival.x = x;
  rival.y = escape.startY+(FLOOR-escape.startY)*Math.min(1,progress*3);
  rival.vx = 0;
  rival.vy = 0;
  rival.landing = 0;
  rival.walking = progress<1;
  if (escape.age<duelRetreatBeat+escape.travel+duelWipeTime) return;

  rival.duelPhase++;
  const room = duelArenas[rival.duelPhase];
  state.stage = room;
  $('hud-level').title = `Palacio de Carondelet · ${room.name}`;
  state.duelEscape = null;
  state.duelArrivalUntil = state.clock+duelRevealTime;
  state.camera = 0;
  state.combo = 0;
  state.comboLeft = 0;
  state.effects.length = 0;
  state.particles.length = 0;
  state.rivals.length = 1;
  state.kitDrops.nextAt = state.clock+1;
  state.kitDrops.nextPad = 0;
  Object.assign(player,{ x:208,y:FLOOR,vx:0,vy:0,face:1,grounded:true,wall:0,jumpAge:0,airLock:0,hurt:0,inv:.45,
    dash:0,dashWait:0,coyote:0,airborneStrike:false,chain:-1,chainUntil:0,landing:0 });
  Object.assign(rival,{ x:650,y:FLOOR,face:-1,ledge:null,grounded:true,walking:false,hit:0,flash:0,shifting:.75,guard:0,
    focus:Math.min(35,rival.focus),windup:.70,nextHop:state.clock+1.20,nextTechnique:state.clock+2.3 });
  clearInput();
  if (rival.duelPhase===1) callDuelReinforcements(rival);
  announce(`FASE ${duelNumerals[rival.duelPhase]} · ${room.name.toUpperCase()}`,1.9);
  publicStatus();
}

function callDuelReinforcements(rival) {
  const party = rival.card.party;
  const faction = factions[party];
  const right = state.stage.end;
  state.rivals.push(
    createRival({ x:-42,hp:8,order:1,party,sprite:faction.sprite,uniform:0,entry:{side:1,target:124,startsAt:state.clock+.18} }),
    createRival({ x:right+137,hp:8,order:2,party,sprite:12+(rival.opponent%4),uniform:1,entry:{side:-1,target:right-95,startsAt:state.clock+.62} }),
  );
  burst(rival.x,rival.y-60,rival.color,22);
}

function bossPhase(rival) {
  return (state.stage.leader?.phases ?? bossPhases)[rival.bossPhase];
}

function shiftBossPhase(boss) {
  boss.bossPhase++;
  boss.attacks = 0;
  boss.shifting = .78;
  boss.attack = null;
  boss.slam = null;
  boss.ready = false;
  boss.windup = .77;
  boss.nextHop = state.clock+1.8;
  state.bombs.length = 0;
  state.sweeps.length = 0;
  state.projectiles.length = 0;
  const phase = bossPhase(boss);
  const { phaseDelay } = state.stage.kitDrops;
  if (phaseDelay !== undefined && !state.kitDrops.active) {
    state.kitDrops.nextAt = Math.min(state.kitDrops.nextAt,state.clock+phaseDelay);
  }
  burst(boss.x,boss.y-72,phase.color,25);
  announce(`FASE ${phase.name}`,1.55);
  if (state.stage.finalPhaseMusic) syncMusic();
  tone('phase');
}

function canRise(player) {
  return player.grounded || (player.jumpAge<.16 && player.vy< -360 && !player.airborneStrike);
}

function canHitRival(rival) {
  return !state.duelEscape && !rival.done && !rival.entry && rival.shifting<=0 && (!rival.boss || state.duelStarted);
}

function bufferAttack() {
  const { player, clock } = state;
  if (tapped.has('special')) player.buffer = { kind:'special', expires:clock+.24 };
  else if (tapped.has('rise') || (pressed.has('up') && tapped.has('attack') && canRise(player))) {
    player.buffer = { kind:'rise', expires:clock+.24 };
    tapped.delete('jump');
  } else if (tapped.has('attack')) player.buffer = { kind:'attack', expires:clock+.24 };
}

function beginStrike() {
  const { player, character, clock } = state;
  if (!player.buffer || player.dash > 0 || player.hurt > .12) return;
  if (player.buffer.expires < clock) { player.buffer = null; return; }

  let { kind } = player.buffer;
  const previous = player.strike;
  if (previous && previous.time < previous.linkAt) return;
  if (kind === 'rise' && !canRise(player)) return;
  if (kind === 'attack' && !player.grounded && player.airborneStrike) return;
  player.buffer = null;
  if (kind === 'special' && player.focus < 100) {
    announce(state.mode === 'campaign' ? 'Recoge monedas y conecta golpes para cargar el especial.' : 'Conecta golpes para cargar el especial.');
    return;
  }

  if (kind === 'attack' && player.grounded) {
    player.chain = clock < player.chainUntil ? (player.chain+1)%chainMoves.length : 0;
    kind = chainMoves[player.chain];
    player.chainUntil = clock+.66;
  } else {
    player.chain = -1;
    player.chainUntil = 0;
    if (kind === 'attack') { kind = 'air'; player.airborneStrike = true; }
  }

  const signature = kind === 'special' && state.mode === 'duel' ? duelStyles[characterIndex] : null;
  const move = signature ? { ...combatMoves.special, windup:signature.windup,active:signature.active,
    step:['bolts','wave'].includes(signature.form)?95:signature.speed,power:4 } : combatMoves[kind];
  const windup = move.windup*character.tempo;
  const activeUntil = windup+move.active;
  const end = activeUntil+move.recovery*character.tempo;
  const linkAt = kind === 'special' || kind === 'finish' ? end-.04 : activeUntil+.035;
  player.strike = { kind, move, time:0, windup, activeUntil, end, linkAt, face:player.face, hits:new Set(), started:false, signature };
  if (kind === 'special') {
    player.focus = 0;
    announce(character.special.toUpperCase());
    publicStatus();
  }
}

function advanceStrike(dt) {
  const { player,character,rivals } = state;
  beginStrike();
  const strike = player.strike;
  if (!strike) return;
  strike.time += dt;
  if (strike.time >= strike.end) { player.strike = null; return; }
  if (strike.time < strike.windup || strike.time >= strike.activeUntil) return;

  const { kind, move, face } = strike;
  const special = kind === 'special';
  const reach = special ? (strike.signature?.reach ?? character.specialReach ?? 215) : character.reach + (kind === 'finish' ? character.finishReach : move.reach);
  if (!strike.started) {
    strike.started = true;
    const arc = special || kind === 'finish' ? character.flair : move.arc;
    effect(player.x+face*27,player.y-56,arc,character.color,special?'special':'trail',face);
    if (kind === 'rise') {
      player.vy = -462;
      player.grounded = false;
      player.landing = 0;
      player.coyote = 0;
      effect(player.x,player.y-3,'',character.color,'dust',face);
    }
    if (kind === 'air') player.vy = Math.max(player.vy*.36,-85);
    if (special) {
      state.projectiles = state.projectiles.filter(pulse => pulse.friendly || Math.abs(pulse.x-player.x)>reach);
      burst(player.x,player.y-55,character.color,24);
    }
    if (strike.signature) emitDuelSpecial(player,character,strike.signature,true);
    tone(special ? 'special' : 'swing');
  }

  if (strike.signature && ['bolts','wave'].includes(strike.signature.form)) return;

  for (const rival of rivals) {
    const dx = rival.x-player.x;
    const dy = rival.y-player.y;
    const vertical = kind === 'rise' ? dy > -117 && dy < 45 : Math.abs(dy) < (special ? 132 : 87);
    if (!canHitRival(rival) || strike.hits.has(rival) || Math.abs(dx)>reach || (!special && dx*face< -21) || !vertical) continue;
    if (state.walls.some(wall => wall.x+wall.w/2 > Math.min(player.x,rival.x) && wall.x+wall.w/2 < Math.max(player.x,rival.x) && Math.min(player.y,rival.y)-46 > wall.y)) continue;
    strike.hits.add(rival);
    scoreHit(rival,strike);
    publicStatus();
    if (state.status!=='playing') return;
  }
}

function emitDuelSpecial(actor, card, special, friendly) {
  if (special.lift) {
    actor.vy = special.lift;
    if (friendly) actor.grounded = false;
  }
  if (special.form === 'guard' || special.form === 'counter') {
    if (friendly) actor.inv = Math.max(actor.inv,.63);
    else actor.guard = .78;
  }
  if (special.form === 'dash' || special.form === 'rise') actor.vx = actor.face*special.speed;
  if (!friendly) {
    effect(actor.x+actor.face*24,actor.y-59,card.flair,card.color,'special',actor.face);
    burst(actor.x,actor.y-51,card.color,14);
    tone('special');
  }
  if (special.form === 'drop') {
    const x = clamp(actor.x+actor.face*108,35,state.stage.end);
    state.sweeps.push({ x,y:FLOOR,face:actor.face,age:0,warning:.33,radius:special.radius,damage:special.damage,hit:false });
    return;
  }
  if (!['bolts','wave','counter'].includes(special.form)) return;
  const waves = special.form!=='bolts';
  const lanes = waves ? (special.split ? [actor.face,-actor.face] : [actor.face]) : special.offsets;
  for (const [index,lane] of lanes.entries()) {
    const y = waves ? FLOOR-20 : actor.y+lane;
    const face = waves ? lane : actor.face;
    state.projectiles.push({ x:actor.x+25*face,y,originY:y,age:0,vx:special.speed*face,life:1.25,color:card.color,
      wave:waves?0:4,trail:special.trail,damage:special.damage,delay:special.form==='counter'?.20:waves?0:index*.15,friendly,signature: true });
  }
}

function drain(amount, direction) {
  const {player} = state;
  if (player.inv > 0 || player.dash > 0) return;
  player.hp = Math.max(0,player.hp-Math.ceil(amount*(state.character.damageScale ?? 1)));
  player.inv = .73;
  player.hurt = .30;
  player.strike = null;
  player.buffer = null;
  player.chainUntil = 0;
  player.vx = (direction || -player.face)*186;
  state.combo = 0;
  state.comboLeft = 0;
  state.shake = .16;
  burst(player.x,player.y-52,'#ff9cb0',11);
  effect(player.x,player.y-51,'quick','#ffadbc','impact',direction);
  impactSound(amount>=16);
  publicStatus();
  if (!player.hp) beginKnockout(player,direction);
}

function movePlayer(dt) {
  const { player,character,stage,walls,platforms } = state;
  const movement = Number(pressed.has('right')) - Number(pressed.has('left'));
  const hurt = player.hurt > .12;
  const locked = player.strike && player.strike.time < player.strike.linkAt;
  if (movement && player.dash <= 0 && player.airLock <= 0 && !locked && !hurt) player.face = movement;
  if (player.grounded) player.coyote = .11;
  if (player.jumpBuffer > 0 && (player.coyote > 0 || player.wall) && !locked && !hurt) {
    player.vy = player.wall && !player.grounded ? -585 : -569;
    if (player.wall && !player.grounded) {
      player.face = -player.wall;
      player.vx = player.face*365;
      player.airLock = .19;
    }
    player.grounded = false;
    player.jumpBuffer = 0;
    player.landing = 0;
    player.coyote = 0;
    tone('jump');
    burst(player.x,player.y-5,'#ecd1bf',5);
  }
  if (player.dashBuffer > 0 && player.dashWait <= 0 && !hurt && (!player.strike || player.strike.time >= player.strike.activeUntil)) {
    player.dash = .16;
    player.dashWait = .57;
    player.dashBuffer = 0;
    player.vx = player.face*760;
    player.strike = null;
    player.chainUntil = 0;
    effect(player.x,player.y-3,'',character.color,'dust',player.face);
    tone('dash');
  }
  if (player.dash <= 0 && player.airLock <= 0) {
    let target = movement*character.speed;
    if (player.strike) {
      const strike = player.strike;
      const active = strike.time >= strike.windup && strike.time < strike.activeUntil;
      const step = strike.kind==='finish' ? (character.finishStep ?? strike.move.step) : strike.move.step;
      target = active ? strike.face*step : target*(player.grounded ? .25 : .5);
    }
    const acceleration = (hurt ? 510 : 2150)*dt;
    player.vx += clamp((hurt ? 0 : target)-player.vx,-acceleration,acceleration);
  } else if (player.dash > 0 && Math.random() < .6) {
    state.particles.push({x:player.x-20*player.face,y:player.y-41,vx:-90*player.face,vy:0,life:.22,color:character.color,size:5});
  }
  const prevX = player.x;
  const duel = state.duelStarted ? stage.duel : null;
  player.x = clamp(player.x + player.vx*dt,duel?.left ?? 26,duel?.right ?? stage.end+39);
  player.wall = 0;
  for (const wall of walls) {
    if (player.y <= wall.y+1 || player.y-58 >= FLOOR || player.x+15 < wall.x || player.x-15 > wall.x+wall.w) continue;
    player.wall = prevX < wall.x+wall.w/2 ? 1 : -1;
    player.x = player.wall === 1 ? wall.x-15 : wall.x+wall.w+15;
    player.vx = 0;
  }
  const oldY = player.y;
  const maxFall = player.wall && movement === player.wall ? 142 : 650;
  player.vy = Math.min(maxFall,player.vy + (player.dash > 0 ? 270 : 1210)*dt);
  player.y += player.vy*dt;
  player.grounded = false;
  for (const platform of [...platforms,...walls,{x:0,y:FLOOR,w:stage.end+100}]) {
    if (player.vy < 0 || oldY > platform.y+.2 || player.y < platform.y || player.x+11 < platform.x || player.x-11 > platform.x+platform.w) continue;
    if (player.jumpAge>.09 && player.vy>125) {
      player.landing = .16;
      effect(player.x,platform.y-3,'',character.color,'dust',player.face);
    }
    player.y = platform.y;
    player.vy = 0;
    player.grounded = true;
    player.airborneStrike = false;
  }
  const traveled = Math.abs(player.x-prevX);
  player.walking = player.grounded && traveled>dt*30;
  if (player.walking) player.stride += traveled;
  player.jumpAge = player.grounded ? 0 : player.jumpAge+dt;
  for (const field of ['jumpBuffer','coyote','dash','dashWait','dashBuffer','inv','airLock','hurt','landing']) player[field] -= dt;
}

function moveRival(rival, distance) {
  const duel = rival.boss ? state.stage.duel : null;
  const lo = duel ? duel.left+30 : 25;
  const hi = duel ? duel.right-28 : state.stage.end-30;
  let target = clamp(rival.x+distance,lo,hi);
  for (const wall of state.walls) {
    if (rival.y<=wall.y+.2) continue;
    const left = wall.x-14;
    const right = wall.x+wall.w+14;
    if (rival.x<=left && target>left) target = left;
    if (rival.x>=right && target<right) target = right;
  }
  const traveled = Math.abs(rival.x-target);
  rival.x = target;
  if (rival.ledge && !overSurface(rival.x,rival.ledge,8)) {
    rival.ledge = null;
    rival.grounded = false;
  }
  return traveled;
}

function overSurface(x, surface, margin=0) {
  return x>=surface.x-margin && x<=surface.x+surface.w+margin;
}

function surfaceBelow(x, y, margin=0) {
  return state.surfaces.find(surface=>surface.y>=y-.2 && overSurface(x,surface,margin));
}

function updateRivalMotion(rival, dt) {
  if (!rival.vx && !rival.vy && rival.grounded) return;
  const wasGrounded = rival.grounded;
  if (rival.vy<0) {
    rival.grounded = false;
    rival.ledge = null;
  }
  const goal = rival.climbX;
  if (goal!==null) {
    const airSpeed = rival.boss ? 325 : 280;
    moveRival(rival,clamp(goal-rival.x,-airSpeed*dt,airSpeed*dt));
  } else {
    moveRival(rival,rival.vx*dt);
    const onSurface = rival.y===(surfaceBelow(rival.x,rival.y,8)?.y ?? FLOOR);
    const drag = (onSurface ? 980 : 410)*dt;
    rival.vx -= clamp(rival.vx,-drag,drag);
  }
  rival.vy += rivalGravity*dt;
  const oldY = rival.y;
  rival.y = oldY+rival.vy*dt;
  if (rival.vy<0) return;
  const ledge = surfaceBelow(rival.x,oldY,8);
  const floor = ledge?.y ?? FLOOR;
  if (rival.y<floor) return;
  rival.y = floor;
  rival.vy = 0;
  rival.ledge = ledge ?? null;
  rival.grounded = true;
  rival.climbX = null;
  if (!wasGrounded && !rival.done) {
    rival.landing = .15;
    effect(rival.x,rival.y-2,'',rival.color,'dust',rival.face);
  }
}

function walkRival(rival, distance) {
  const traveled = moveRival(rival,distance);
  rival.walking = traveled>0;
  rival.stride += traveled;
}

function pursueAcrossSurfaces(rival, player, speed, dt) {
  const playerLedge = surfaceBelow(player.x,player.y,11);
  const facing = Math.sign(player.x-rival.x) || rival.face;
  const wall = state.walls.find(surface=>surface!==rival.ledge && surface.y<rival.y-.2 &&
    (facing>0 ? surface.x>=rival.x && surface.x<player.x : surface.x+surface.w<=rival.x && surface.x+surface.w>player.x) &&
    Math.abs((facing>0 ? surface.x : surface.x+surface.w)-rival.x)<154);
  const ledge = wall ?? playerLedge;
  if (ledge===rival.ledge || (!ledge && !rival.ledge)) return false;
  if (ledge && ledge.y<rival.y) {
    const target = clamp(player.x-facing*40,ledge.x+12,ledge.x+ledge.w-12);
    const distance = target-rival.x;
    if (Math.abs(distance)<=154) {
      if (state.clock>=rival.nextClimb && rival.landing<=0) {
        rival.nextClimb = state.clock+.90;
        rival.nextHop = state.clock+1.5;
        rival.climbX = target;
        rival.grounded = false;
        rival.ledge = null;
        rival.vx = 0;
        rival.vy = -680;
        effect(rival.x,rival.y-2,'',rival.color,'dust',rival.face);
      }
    } else walkRival(rival,Math.sign(distance)*speed*dt);
    return true;
  }
  if (!rival.ledge) return false;
  const target = player.x<rival.ledge.x+rival.ledge.w/2 ? rival.ledge.x-14 : rival.ledge.x+rival.ledge.w+14;
  rival.face = Math.sign(target-rival.x) || rival.face;
  walkRival(rival,rival.face*speed*dt);
  return true;
}

function rivalDetectionRange(rival) {
  return state.stage.gang || rival.support ? 380 : 330;
}

function rivalDetectionHeight(rival) {
  return rival.support ? 163 : 205;
}

function rivalAttackRange(rival) {
  if (state.quito) return 145;
  if (state.stage.gang) return rival.boss ? 300 : 230;
  return rival.assemblyLeader ? 230 : 152;
}

function rivalAttackHeight() {
  return state.stage.gang ? 112 : 78;
}

function duelMeleeRange(rival) {
  return rival.card.reach*.80;
}

function rememberRivalMove(rival, reason) {
  rival.lastMove = reason;
  rival.explainUntil = state.clock+1.65;
}

function updateRivals(dt) {
  const { player,rivals,clock } = state;
  for (const rival of rivals) {
    if (state.status!=='playing') break;
    if (rival.defeat) continue;
    if (rival.done) rival.fade -= dt;
    rival.hit -= dt;
    rival.flash -= dt;
    rival.pulse -= dt;
    rival.landing -= dt;
    rival.shifting -= dt;
    rival.walking = false;
    rival.ready = false;
    if (rival.entry) {
      const { startsAt,target,side } = rival.entry;
      if (clock<startsAt) continue;
      const distance = Math.abs(target-rival.x);
      const travel = Math.min(distance,244*dt);
      rival.x += side*travel;
      rival.stride += travel;
      rival.walking = true;
      if (travel >= distance) {
        rival.entry = null;
        rival.windup = .70;
        rival.nextHop = clock+1.25+rival.phase;
      }
      continue;
    }
    if (rival.slam) { updateBossLeap(rival,dt); continue; }
    updateRivalMotion(rival,dt);
    if (rival.card) { updateDuelRival(rival,dt); continue; }
    if (rival.done || (rival.boss && (!state.duelStarted || rival.shifting>0)) || rival.hit>0 || !rival.grounded || rival.pulse>0) continue;
    const { style } = rival;
    const phase = rival.boss ? bossPhase(rival) : null;
    const delta = player.x-rival.x;
    const distance = Math.abs(delta);
    const aggroRange = rivalDetectionRange(rival);
    const spotted = distance<aggroRange && Math.abs(player.y-rival.y)<rivalDetectionHeight(rival);
    if (spotted && !rival.support) rival.chaseUntil = clock+2.5;
    const engaged = rival.boss || spotted || (distance<aggroRange+180 && clock<rival.chaseUntil);
    const approach = phase?.speed ?? style.approachSpeed;
    if (rival.windup >= style.windup) rival.attack = null;
    if (engaged) rival.face = Math.sign(delta) || rival.face;
    if (engaged && pursueAcrossSurfaces(rival,player,approach,dt)) {
      rival.intent = 'Busca un paso porque están a distinta altura.';
      rival.windup = Math.max(rival.windup,style.windup+.06);
      rival.attack = null;
      continue;
    }
    const inAttackRange = (!state.stage.gang && !state.stage.story && !state.quito) ||
      (distance<rivalAttackRange(rival) && Math.abs(player.y-rival.y)<rivalAttackHeight());
    rival.ready = engaged && inAttackRange && rival.windup<style.windup;
    if (state.stage.gang && rival.ready && !rival.attack) rival.attack = chooseArcadeAttack(rival,distance);

    if (clock>=rival.nextHop && !rival.ready && rival.landing<=0 && (!engaged || distance>122)) {
      rival.nextHop = clock+style.hopInterval+rival.phase*.25;
      let direction = engaged ? rival.face : rival.patrol;
      if (!engaged && rival.ledge && !overSurface(rival.x+direction*22,rival.ledge,-8)) direction *= -1;
      rival.face = direction;
      rival.vx = direction*(rival.ledge ? 64 : 103);
      rival.vy = -(style.hopSpeed+(rival.phase%1)*54);
      rival.grounded = false;
      rememberRivalMove(rival,engaged ? 'Salta para acercarse. Te sigue a más de 122 unidades.' : 'Salta mientras patrulla. Estás fuera de su detección.');
      effect(rival.x,rival.y-2,'',rival.color,'dust',rival.face);
      continue;
    }

    if (!rival.ready && rival.landing<.075 && (!engaged || distance>60)) {
      const patrolRange = rival.ledge ? 25 : 51;
      if (!engaged && !rival.support && Math.abs(rival.x-rival.home)>patrolRange*2) rival.home = rival.x;
      if (!engaged && Math.abs(rival.x-rival.home)>=patrolRange && Math.sign(rival.x-rival.home)===rival.patrol) rival.patrol *= -1;
      const direction = engaged ? rival.face : rival.patrol;
      const travel = direction*(engaged ? approach : style.patrolSpeed)*dt;
      if (!engaged) rival.face = direction;
      const withinPatrol = !rival.support || Math.abs(rival.x+travel-rival.home)<=Math.max(patrolRange+1,Math.abs(rival.x-rival.home));
      if (engaged || (withinPatrol && (!rival.ledge || overSurface(rival.x+travel,rival.ledge,-8)))) walkRival(rival,travel);
      if (!engaged && !rival.walking) rival.patrol *= -1;
    }
    if (!engaged || !inAttackRange) {
      rival.intent = engaged ? 'Te sigue. Estás fuera de su distancia o altura de ataque.' : 'Patrulla. Estás fuera de su detección.';
      rival.windup = Math.max(rival.windup,style.windup+.04);
      rival.attack = null;
      continue;
    }
    rival.windup -= dt;
    rival.intent = rival.ready ? 'Prepara el ataque. Ya estás en su zona.' : rival.walking ? 'Se acerca porque te detectó.' : 'Espera a que se complete su preparación.';
    if (rival.windup>0) continue;
    const close = distance<108;
    rival.pulse = .28;
    rival.ready = false;
    rival.windup = (phase?.recovery ?? style.recovery)+rival.phase*.22;
    if (state.stage.gang) { launchArcadeAttack(rival,distance); continue; }
    if (state.quito) { launchQuitoAttack(rival); continue; }
    if (state.stage.story) { launchAssemblyAttack(rival,distance); continue; }
    const y = rival.y-52;
    rememberRivalMove(rival,'Lanza un proyectil. Te detectó y terminó de preparar el disparo.');
    const muzzle = rival.ledge ? Math.min(29,distance*.6) : 29;
    state.projectiles.push({ x:rival.x+rival.face*muzzle,y,originY:y,age:0,vx:rival.face*(style.speed+(close?34:0)),
      life:close?.48:1.55*189/style.speed,color:rival.color,damage:close?12:9,wave:style.wave,trail:style.trail });
  }
}

function launchQuitoAttack(rival) {
  const { moves } = quitoCast[state.quito.challenge];
  const { reach,warning,damage,lunge,impact } = moves[rival.attacks++%moves.length];
  rememberRivalMove(rival,'Ataca. Estás a menos de 145 unidades y a su altura de ataque.');
  rival.pulse = warning+.18;
  if (lunge) rival.vx = rival.face*lunge;
  const x = clamp(rival.x + rival.face*reach*(lunge?.96:.62),30,state.stage.end+20);
  state.sweeps.push({x,y:rival.y,face:rival.face,age:0,warning,radius:reach,damage,hit:false,impact});
}

function launchAssemblyAttack(rival, distance) {
  const major = rival.assemblyLeader;
  const majorMotion = major && rival.attacks++%3===2;
  if (distance<assemblySweepRange || majorMotion) {
    rememberRivalMove(rival,majorMotion ? 'Moción de orden. Vega la usa en cada tercer ataque.' :
      `Barrido. Estabas a menos de ${assemblySweepRange} unidades y a su altura de ataque.`);
    const reach = majorMotion ? 96 : major ? 73 : 49;
    const x = rival.x+rival.face*reach*.57;
    const warning = majorMotion ? .38 : .22;
    rival.attack = 'sweep';
    rival.pulse = warning+.18;
    state.sweeps.push({x,y:rival.y,face:rival.face,age:0,warning,radius:reach,damage:majorMotion?18:major?14:9,hit:false});
    if (majorMotion) announce('VEGA · MOCIÓN DE ORDEN',1.3);
    return;
  }
  rival.attack = 'paper';
  rememberRivalMove(rival,`Lanza papel. Estabas a ${assemblySweepRange} unidades o más.`);
  const y = rival.y-48;
  state.projectiles.push({ x:rival.x+rival.face*24,y,originY:y,age:0,vx:rival.face*(major?278:220),life:1.2,
    color:rival.color,damage:major?13:8,wave:major?8:5,trail:'paper' });
  tone('swing');
}

function updateDuelRival(rival, dt) {
  if (rival.done) return;
  const { player,clock } = state;
  const card = rival.card;
  rival.guard -= dt;
  rival.windup -= dt;
  rival.focus = Math.min(100,rival.focus+dt*(11+rival.duelPhase*2));
  if (rival.shifting>0) return;
  if (rival.hit>0 && !(rival.duelPhase && rival.duelMove?.signature)) { rival.duelMove = null; return; }
  const active = rival.duelMove;
  if (active) {
    active.time += dt;
    if (active.time>=active.end) { rival.duelMove = null; rival.windup = (active.technique?.36:.25)*card.tempo; return; }
    if (active.time<active.windup || active.time>=active.activeUntil) return;
    const special = active.signature;
    if (!active.started) {
      active.started = true;
      if (special) emitDuelSpecial(rival,card,special,false);
      else { tone('swing'); effect(rival.x+active.face*24,rival.y-52,combatMoves[active.kind].arc,card.color,'trail',active.face); }
    }
    if (special && ['bolts','wave','counter','drop'].includes(special.form)) return;
    const speed = special ? special.speed*.69 : active.kind==='finish'?215:113;
    moveRival(rival,active.face*speed*dt);
    const dx = player.x-rival.x;
    const reach = special?.reach ?? card.reach*.90;
    if (!active.hit && Math.abs(dx)<reach && active.face*dx> -20 && Math.abs(player.y-rival.y)<76) {
      active.hit = true;
      rival.focus = Math.min(100,rival.focus+18);
      drain(special?.damage ?? (active.kind==='finish'?17:11),active.face);
    }
    return;
  }

  const dx = player.x-rival.x;
  const distance = Math.abs(dx);
  rival.face = Math.sign(dx) || rival.face;
  if (!rival.grounded) return;
  const style = duelStyles[rival.opponent];
  const technique = duelBossTechniques[rival.opponent];
  const range = move => ['bolts','wave','counter'].includes(move.form) ? 480 : (move.reach ?? 160)+82;
  const signature = rival.focus>=100 && distance<range(style);
  const useTechnique = !signature && clock>=rival.nextTechnique && distance<range(technique);
  const special = signature ? style : useTechnique ? technique : null;
  const close = distance<duelMeleeRange(rival) && Math.abs(player.y-rival.y)<duelMeleeHeight;
  if (rival.windup<=0 && (special || close)) {
    const kind = special ? 'special' : chainMoves[(rival.attacks++)%chainMoves.length];
    const windup = special ? special.windup+(useTechnique?.06:.12) : .21*card.tempo;
    const activeUntil = windup+(special?.active ?? .16);
    rival.duelMove = { kind,signature:special,technique:useTechnique,time:0,windup,activeUntil,end:activeUntil+.23,face:rival.face,started:false,hit:false };
    if (signature) {
      rememberRivalMove(rival,`${card.special}. Cargó su especial al 100 % y estabas a su alcance.`);
      rival.focus=0;
      announce(`${card.name.split(' ').at(-1).toUpperCase()} · ${card.special.toUpperCase()}`,1.45);
    } else if (useTechnique) {
      rememberRivalMove(rival,`${technique.name}. Su técnica estaba lista y te tenía a su alcance.`);
      rival.nextTechnique = clock+[3.8,3.3,2.9][rival.duelPhase];
      announce(technique.name.toUpperCase(),1.45);
    } else rememberRivalMove(rival,'Golpe básico. Estabas dentro de su distancia y altura de ataque.');
    return;
  }
  if (clock>rival.nextHop && distance>130 && rival.landing<=0) {
    rival.nextHop = clock+2.8+(rival.opponent%3)*.43;
    rival.vy=-424;
    rival.vx=rival.face*175;
    rival.grounded=false;
    rememberRivalMove(rival,'Salta para acercarse. Estabas a más de 130 unidades.');
    return;
  }
  if (!close) {
    rival.intent = 'Se acerca. Aún estás fuera de su distancia o altura de golpe.';
    const traveled=moveRival(rival,rival.face*card.speed*(rival.duelPhase?.69:.60)*dt);
    rival.walking=traveled>0;
    rival.stride+=traveled;
  } else rival.intent = 'Estás a su alcance. Espera a que su golpe esté listo.';
}

function chooseArcadeAttack(rival, distance) {
  if (rival.boss) {
    const attacks = bossPhase(rival).attacks;
    return attacks[rival.attacks%attacks.length];
  }
  const close = distance<(rival.sprite===17 ? 127 : 98) && Math.abs(state.player.y-rival.y)<66;
  return close && (rival.sprite===17 || rival.attacks%2===1) ? 'sweep' : 'bomb';
}

function launchArcadeAttack(rival, distance) {
  const attack = rival.attack ?? chooseArcadeAttack(rival,distance);
  rival.attack = attack;
  const names = { sweep:'Barrido',rush:'Embestida',crush:'Golpe fuerte',wave:'Onda',slam:'Salto de impacto',
    'double-slam':'Salto doble','triple-slam':'Salto triple','pair-bombs':'Dos bombas',triple:'Tres bombas',
    crossfire:'Bombas cruzadas',barrage:'Ráfaga de bombas' };
  rememberRivalMove(rival,rival.boss ? `${names[attack] ?? 'Ataque'}. Sigue la secuencia de su fase.` :
    attack==='sweep' ? 'Barrido. Entraste en su distancia y altura de barrido.' : 'Lanza una bomba. Usa su ataque a distancia cuando no elige el barrido.');
  rival.attacks++;
  if (['sweep','rush','crush','wave'].includes(attack)) {
    const impact = attack==='crush' || attack==='wave';
    const warning = impact ? .50 : rival.boss ? .36 : .45;
    const advance = attack==='rush' ? 134 : attack==='wave' ? 18 : rival.boss ? 64 : 45;
    const x = clamp(rival.x+rival.face*advance,0,state.stage.end);
    rival.pulse = warning+.18;
    if (attack==='rush') rival.vx = rival.face*455;
    state.sweeps.push({ x,y:rival.y,face:rival.face,age:0,warning,impact,
      radius:attack==='wave' ? 153 : rival.boss ? 106 : 72,damage:impact?22:rival.boss?19:13,hit:false });
  }
  if (attack === 'bomb') throwArcadeBombs(rival,[0]);
  if (attack === 'pair-bombs') throwArcadeBombs(rival,[-62,62],.10);
  if (attack === 'triple') throwArcadeBombs(rival,[-105,0,105]);
  if (attack === 'crossfire') throwArcadeBombs(rival,[-98,98],.21);
  if (attack === 'barrage') throwArcadeBombs(rival,[-150,150,-73,73,0]);
  const leaps = bossLeapCounts[attack];
  if (leaps) beginBossLeap(rival,leaps-1);
}

function beginBossLeap(boss, rebounds, delay=0) {
  const { player,stage } = state;
  const target = clamp(player.x,stage.duel.left+47,stage.duel.right-47);
  const ledge = surfaceBelow(target,player.y,8);
  boss.slam = { age:-delay,span:delay?.60:.71,from:boss.x,startY:boss.y,rebounds,target,
    ledge,landingY:ledge?.y ?? FLOOR };
  boss.vx = 0;
  boss.vy = 0;
}

function updateBossLeap(boss, dt) {
  const leap = boss.slam;
  leap.age += dt;
  if (leap.age<0) return;
  const t = Math.min(1,leap.age/leap.span);
  boss.grounded = false;
  boss.y = leap.startY+(leap.landingY-leap.startY)*t-Math.sin(Math.PI*t)*148;
  boss.x = leap.from+(leap.target-leap.from)*t;
  if (t < 1) return;
  boss.slam = null;
  boss.y = leap.landingY;
  boss.ledge = leap.ledge ?? null;
  boss.grounded = true;
  boss.landing = .28;
  boss.pulse = .15;
  const color = bossPhase(boss).color;
  burst(boss.x,boss.y-9,color,26);
  state.sweeps.push({ x:boss.x,y:boss.y,face:boss.face,age:0,warning:.075,radius:102,damage:22,hit:false,impact:true });
  state.shake = .27;
  tone('blast');
  if (leap.rebounds>0) beginBossLeap(boss,leap.rebounds-1,.29);
}

function throwArcadeBombs(rival, offsets, extraTime=0) {
  const { player,stage } = state;
  for (const [index, offset] of offsets.entries()) {
    const x = clamp(player.x+offset,stage.duel?.left ?? 34,stage.duel?.right ?? stage.end-28);
    if (state.bombs.some(bomb => bomb.age < bomb.lifetime && Math.abs(bomb.x-x)<20)) continue;
    state.bombs.push({ x,fromX:rival.x+rival.face*26,fromY:rival.y-67,age:0, flight:.48+index*.075,
      lifetime:1.01+index*.14+extraTime,radius:rival.boss ? 67 : 53,damage:rival.boss ? 18 : 13,exploded:false });
  }
}

function takeMedkit(kit, amount) {
  const { player } = state;
  if (kit.used || player.hp>=100 || Math.abs(kit.x-player.x)>25 || Math.abs(kit.y-(player.y-23))>29) return false;
  kit.used = true;
  const healed = Math.min(amount,100-player.hp);
  player.hp += healed;
  burst(kit.x,kit.y,'#9cffe1',12);
  effect(kit.x,kit.y-15,`+${healed} ENERGÍA`,'#b4ffce');
  tone('heal');
  publicStatus();
  return true;
}

function updateMedkitDrop() {
  const { kitDrops:drops, stage, clock, player, rivals } = state;
  if (!drops) return;
  const { pads,interval,lifetime,heal } = stage.kitDrops;
  const kit = drops.active;
  if (kit) {
    if (clock>=kit.expiresAt || (clock>=kit.landsAt && takeMedkit(kit,heal))) drops.active = null;
    return;
  }
  if (clock<drops.nextAt) return;
  for (let offset=0;offset<pads.length;offset++) {
    const index = (drops.nextPad+offset)%pads.length;
    const [x,floor] = pads[index];
    const occupied = rivals.some(rival => !rival.done && Math.abs(rival.x-x)<53 && Math.abs(rival.y-floor)<51);
    if (!visible(x) || Math.abs(player.x-x)<42 || occupied) continue;
    drops.nextPad = (index+1)%pads.length;
    drops.nextAt = clock+interval;
    drops.active = { x,y:floor-22,landsAt:clock+medkitLandingTime,expiresAt:clock+medkitLandingTime+lifetime,used:false };
    burst(x,floor-5,'#9cffe1',9);
    return;
  }
  drops.nextAt = clock+.65;
}

function updateChapter(dt) {
  const { stage, player } = state;
  for (const kit of state.medkits) takeMedkit(kit,32);
  for (const bomb of state.bombs) {
    bomb.age += dt;
    if (bomb.age < bomb.lifetime || bomb.exploded) continue;
    bomb.exploded = true;
    state.shake = Math.max(state.shake,.19);
    burst(bomb.x,FLOOR-20,'#ffb778',15);
    if (visible(bomb.x,bomb.radius)) tone('blast');
    if (Math.abs(player.x-bomb.x)<bomb.radius && player.y>FLOOR-60) drain(bomb.damage,Math.sign(player.x-bomb.x));
    if (state.status !== 'playing') break;
  }
  state.bombs = state.bombs.filter(bomb => bomb.age < bomb.lifetime+.30);
  updateSweeps(dt);
  if (!stage.duel || state.duelStarted || player.x<stage.duel.gate || state.status!=='playing') return;
  state.duelStarted = true;
  state.kitDrops.nextAt = state.clock+stage.kitDrops.first;
  const boss = state.rivals[0];
  boss.windup = 1.05;
  boss.nextHop = state.clock+1.7;
  announce(`FASE ${bossPhase(boss).name}`,1.55);
}

function updateSweeps(dt) {
  const { player } = state;
  for (const sweep of state.sweeps) {
    if (state.status !== 'playing') break;
    sweep.age += dt;
    if (sweep.hit || sweep.age < sweep.warning) continue;
    sweep.hit = true;
    if (visible(sweep.x,sweep.radius)) tone('swing');
    if (Math.abs(player.x-sweep.x)<sweep.radius && Math.abs(player.y-sweep.y)<60) drain(sweep.damage,sweep.face);
  }
  state.sweeps = state.sweeps.filter(sweep => sweep.age < sweep.warning+.32);
}

function updateProjectiles(dt) {
  const { player, rivals } = state;
  for (const pulse of state.projectiles) {
    if (pulse.delay>0) { pulse.delay -= dt; continue; }
    pulse.x += pulse.vx*dt;
    pulse.age += dt;
    pulse.y = pulse.originY+Math.sin(pulse.age*12)*pulse.wave;
    pulse.life -= dt;
    if (pulse.friendly) {
      const rival = rivals.find(target => canHitRival(target) &&
        Math.abs(pulse.x-target.x)<25 && Math.abs(pulse.y-(target.y-55))<39);
      if (rival) {
        pulse.life = 0;
        scoreHit(rival,{ move:duelSpecialImpact,kind:'special',face:Math.sign(pulse.vx) });
        publicStatus();
        if (state.status!=='playing' || duelWon() || storyWaveWon()) break;
      }
    } else if (Math.abs(pulse.x-player.x)<22 && Math.abs(pulse.y-(player.y-46))<33) {
      pulse.life = 0;
      drain(pulse.damage,Math.sign(pulse.vx));
      if (state.status !== 'playing') break;
    }
  }
  state.projectiles = state.projectiles.filter(pulse => pulse.life>0);
}

function updateEffects(dt) {
  for (const particle of state.particles) {
    particle.x += particle.vx*dt;
    particle.y += particle.vy*dt;
    particle.vy += 140*dt;
    particle.life -= dt;
  }
  state.particles = state.particles.filter(particle => particle.life > 0);
  for (const item of state.effects) item.life -= dt;
  state.effects = state.effects.filter(item => item.life > 0);
}

function update(dt) {
  if (state?.status === 'knockout') { updateKnockout(dt); return; }
  if (state?.status !== 'playing') return;
  const { player,stage } = state;
  if (state.quito && shownDialog()) return;
  if (!state.duelEscape) {
    bufferAttack();
    if (tapped.has('jump')) player.jumpBuffer = .13;
    if (tapped.has('dash')) player.dashBuffer = .13;
  }
  if (state.freeze > 0) { state.freeze -= dt; return; }
  state.clock += dt;
  if (state.quito?.encoreUntil && state.clock>=state.quito.encoreUntil) {
    state.quito.encoreUntil = 0;
    syncMusic();
  }
  state.comboLeft -= dt;
  state.noticeTime -= dt;
  state.shake -= dt;
  if (state.duelEscape) { updateDuelEscape(dt); return; }
  movePlayer(dt);
  advanceStrike(dt);
  if (state.status !== 'playing') return;
  if (state.quito?.agility) {
    updateQuitoAgility(dt);
    return;
  }
  if (state.quito) advanceQuitoHour(dt);
  if (state.quito) updateQuitoFinaleInvite();
  if (state.quito?.trip && state.clock>=state.quito.trip.duration) {
    visitQuito(`metro-${state.quito.trip.to}`,284);
    const stop = metroStops[state.stage.station];
    announce(stop.arrival ?? `Llegaste a ${stop.name}. La salida está a la izquierda.`,2.8);
    tone('phase');
    return;
  }
  if (state.quito && !state.quito.challenge) {
    if (crossQuitoEdge()) return;
    updateQuitoTarget();
    if (tapped.has('interact') && state.quito.target) { state.quito.target.use(); return; }
  }
  if (state.quito?.challenge) {
    if (state.rivals[0].done) { finishQuitoChallenge(); return; }
    for (const kit of state.medkits) takeMedkit(kit,32);
  }
  if (state.duelEscape) return;
  if (duelWon()) { finishDuel(); return; }
  if (storyWaveWon()) { finishStoryWave(dt); return; }
  updateRivals(dt);
  if (state.status !== 'playing') return;
  if (stage.gang) updateChapter(dt);
  else if (state.mode !== 'campaign') updateSweeps(dt);
  if (state.status !== 'playing') return;
  updateMedkitDrop();
  updateProjectiles(dt);
  if (state.status !== 'playing' || state.duelEscape) return;
  for (const token of state.tokens) {
    if (token.used || Math.abs(token.x-player.x)>22 || Math.abs(token.y-(player.y-25))>36) continue;
    token.used = true;
    stagePickups.add(token.id);
    if (!collection.coins.has(token.id)) {
      collection.coins.add(token.id);
      saveCollection();
      if (duelUnlocked()) announce('Modo Duelo desbloqueado.',2);
    }
    player.focus = Math.min(100,player.focus+10);
    state.score += 20;
    burst(token.x,token.y,'#ffd67c',6);
    tone('point');
    publicStatus();
  }
  updateEffects(dt);
  const cameraTarget = clamp(player.x-335,0,stage.end-W+100);
  state.camera += (cameraTarget-state.camera)*Math.min(1,dt*7);
  if (state.status !== 'playing') return;
  if (state.quito) {
    if (state.quito.challenge && state.rivals[0].done) finishQuitoChallenge();
  } else if (state.mode === 'duel') {
    if (duelWon()) finishDuel();
  } else if (state.mode === 'story') {
    if (storyWaveWon()) finishStoryWave(dt);
  } else if (!stage.duel && state.exitArmed && player.x > stage.end-25) {
    const remaining = state.rivals.filter(rival => !rival.done).length;
    if (!remaining) finishLevel();
    else announce(stage.gang ? `Rivales pendientes: ${remaining}.` : `Te ${remaining === 1 ? 'queda 1 rival' : `quedan ${remaining} rivales`} por responder.`);
  } else if (player.x < stage.end-65) state.exitArmed = true;
}

function duelWon() {
  return state.mode==='duel' && state.rivals[0].done;
}

function storyWaveWon() {
  return state.mode==='story' && state.rivals.every(rival=>rival.done);
}

function finishStoryWave(dt) {
  const { stage } = state;
  if (state.storyClearAt===null) {
    state.storyClearAt = state.clock;
    state.projectiles.length = 0;
    state.sweeps.length = 0;
    state.bombs.length = 0;
    if (state.kitDrops) state.kitDrops.active = null;
    const message = stage.leader ? `${stage.leader.name.toUpperCase()} · FUERA DE COMBATE` : stage.end>860 ? 'CALLE DESPEJADA' : 'SALÓN DESPEJADO';
    announce(message,.65);
    tone('point');
  }
  if (state.clock-state.storyClearAt<.62) {
    updateEffects(dt);
    for (const rival of state.rivals) rival.fade=Math.max(0,.53-(state.clock-state.storyClearAt));
    return;
  }
  if (stage.outro) beginStoryScene(stage.outro,'next');
  else if (stage.ending) beginStoryScene(stage.ending,'finish');
  else startStoryRoom(state.storyIndex+1,state.score,state.player);
}

function finishDuel() {
  state.projectiles.length = 0;
  state.sweeps.length = 0;
  showAdvance('¡DUELO GANADO!',`${state.character.name} vence a ${state.rivals[0].card.name}.`,'REVANCHA');
}

function rect(x,y,w,h,color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
function label(text,x,y,color,size=14,align='center') { ctx.font = `700 ${size}px "Pixel UI", Consolas, monospace`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = '#120d24'; ctx.fillText(text,Math.round(x)+2,Math.round(y)+2); ctx.fillStyle = color; ctx.fillText(text,Math.round(x),Math.round(y)); }
function visible(x,w=0) { return x+w > state.camera-100 && x < state.camera+W+100; }

function stageAmbienceTime() {
  return motionReduced ? 0 : state.ambienceTime;
}

function drawRoomPlane(room,ground,x=0,night=false,animate=true) {
  const { end,pavingLine,preserveSky,station } = state.stage;
  const width = end+100;
  const seam = FLOOR-17;
  const cut = Math.round(room.naturalHeight*pavingLine);
  const time = animate ? stageAmbienceTime() : 0;
  const trip = state.quito?.trip;
  const stop = trip && (state.clock<trip.duration/2 ? trip.from : trip.to);
  const metroView = station ? roomBackdrops.get(quitoRooms.tren) :
    stop ? roomBackdrops.get(quitoRooms[`metro-${stop}`]) : undefined;
  const options = { night,plane:ground?'floor':'back',trip:trip?.duration,metroView,still:motionReduced };
  ctx.save();
  if (station && night) ctx.filter = 'brightness(.81) saturate(.9)';
  if (ground) {
    const depth = Math.min(room.naturalHeight-cut,Math.round((H-seam)*room.naturalWidth/width));
    sceneAmbience.draw(ctx,room,0,cut,room.naturalWidth,depth,x,seam,width,H-seam,time,options);
  } else {
    const top = preserveSky ? 0 : Math.max(0,cut-Math.round(seam*room.naturalWidth/width));
    sceneAmbience.draw(ctx,room,0,top,room.naturalWidth,cut-top,x,0,width,seam,time,options);
  }
  ctx.restore();
}

function drawRoomLayer(base,ground,x=0) {
  const alternate = state.quito ? quitoAlternateBackdrop() : null;
  const room = alternate?.complete && alternate.naturalWidth ? alternate : base;
  if (!room?.complete || !room.naturalWidth) return false;
  const night = state.quito ? quitoNight() : state.storyIndex>=3;
  drawRoomPlane(room,ground,x,night);
  const lighting = state.quito?.lightChange;
  if (lighting && (lighting.from!==room || state.stage.station) && state.clock-lighting.at<roomLightTime) {
    ctx.save();
    ctx.globalAlpha *= 1-(state.clock-lighting.at)/roomLightTime;
    drawRoomPlane(lighting.from,ground,x,!night);
    ctx.restore();
  }
  return true;
}

function drawBackground(worldOffset = 0) {
  const { stage,camera } = state;
  const time = stageAmbienceTime();
  const room = roomBackdrops.get(stage);
  if (stage.pavingLine !== undefined) {
    rect(0,0,W,H,stage.tint);
    drawRoomLayer(room,false,worldOffset);
    return;
  }
  if (room?.complete && room.naturalWidth) {
    const drift = Math.max(0,stage.end-W+100)*.66;
    sceneAmbience.draw(ctx,room,0,0,room.naturalWidth,room.naturalHeight,
      -Math.round(camera*.66),0,W+Math.round(drift),H,time,{night:true});
    return;
  }
  const panorama = panoramas[stageIndex];
  const scene = scenes[stageIndex];
  const sky = ctx.createLinearGradient(0,0,0,FLOOR);
  sky.addColorStop(0,'#111333'); sky.addColorStop(.52,stage.tint); sky.addColorStop(1,'#221c37');
  ctx.fillStyle = sky; ctx.fillRect(0,0,W,H);
  if (panorama.complete && panorama.naturalWidth) {
    const night = ![4,5,6,7,8].includes(stageIndex);
    if (stage.nativePanorama) {
      const aspect = panorama.naturalWidth/panorama.naturalHeight;
      const width = Math.max(W+150,Math.round(FLOOR*aspect));
      const height = Math.round(width/aspect);
      const scroll = clamp(camera/(stage.end-W+100),0,1);
      sceneAmbience.draw(ctx,panorama,0,0,panorama.naturalWidth,panorama.naturalHeight,
        -Math.round((width-W)*scroll),FLOOR-height,width,height,time,{night});
    } else {
      sceneAmbience.draw(ctx,panorama,0,0,panorama.naturalWidth,panorama.naturalHeight,
        Math.round(-100-camera*.78),0,stage.end+640,FLOOR,time,{night});
    }
  } else if (scene.complete && scene.naturalWidth) {
    ctx.drawImage(scene,-48-camera*.067,-36,W+176,492);
  }
  const mist = ctx.createLinearGradient(0,0,0,H);
  mist.addColorStop(0,'#17123125'); mist.addColorStop(.68,'#160f2928'); mist.addColorStop(1,'#1d0d30a0');
  ctx.fillStyle = mist; ctx.fillRect(0,0,W,H);
}

const pavingRows = [[0,5,24],[5,7,29],[12,10,36],[22,13,43],[35,17,54],[52,21,65],[73,13,79]];

function drawFallbackPaving() {
  const { stage,camera } = state;
  const [mortar,...colors] = stage.paving;
  const rim = colors.pop();
  const left = Math.floor(camera)-9;
  const right = Math.ceil(camera+W)+9;
  rect(left,FLOOR,right-left,H-FLOOR,mortar);
  for (const [offset,depth,tileWidth] of pavingRows) {
    const y = FLOOR+offset;
    const stagger = offset%2 ? Math.floor(tileWidth*.58) : 0;
    const start = Math.floor((left-stagger)/tileWidth);
    for (let tile=start;tile*tileWidth+stagger<right;tile++) {
      const x = tile*tileWidth+stagger;
      const shade = ((tile*57+offset*73)>>>0)%colors.length;
      const edge = depth>12 ? 2 : 1;
      rect(x+edge,y+1,tileWidth-edge,depth-1,colors[shade]);
      if (depth>6) {
        const chip = ((tile*67+offset*13)>>>0)%(tileWidth-9);
        rect(x+edge+1,y+1,tileWidth-edge-4,1,`${rim}40`);
        rect(x+chip+3,y+Math.floor(depth*.64),Math.min(9,depth-4),1,`${mortar}55`);
      }
    }
  }
  const shade = ctx.createLinearGradient(0,FLOOR,0,H);
  shade.addColorStop(0,'#21182b14');
  shade.addColorStop(1,'#1d122836');
  ctx.fillStyle = shade;
  ctx.fillRect(left,FLOOR,right-left,H-FLOOR);
}

function drawGround() {
  const base = roomBackdrops.get(state.stage);
  if (base) {
    if (state.stage.pavingLine!==undefined) {
      if (!drawRoomLayer(base,true)) drawFallbackPaving();
    } else if (!base.complete || !base.naturalWidth) drawFallbackPaving();
    return;
  }
  const tile = floors[stageIndex];
  if (!tile.complete || !tile.naturalWidth) { drawFallbackPaving(); return; }
  const { camera,stage } = state;
  const width = tile.naturalWidth;
  const start = Math.floor((camera-12)/width)*width;
  const right = Math.ceil(camera+W)+12;
  for (let x=start;x<right;x+=width) ctx.drawImage(tile,x,FLOOR,width,H-FLOOR);
  const depth = ctx.createLinearGradient(0,FLOOR,0,H);
  depth.addColorStop(0,'#100c2b34');
  depth.addColorStop(.2,'#24193717');
  depth.addColorStop(1,stage.tint+'4a');
  ctx.fillStyle = depth;
  ctx.fillRect(start,FLOOR,right-start,H-FLOOR);
  if (stageIndex===2 && visible(1205,12)) {
    for (let y=0;y<H-FLOOR;y+=4) rect(1205-Math.floor(y/18),FLOOR+y,3+Math.floor(y/10),4,'#eac263');
  }
}

function drawContactShadow(x,y,width,depth,strength,surface=null) {
  if (width<2 || depth<1 || strength<=0) return;
  ctx.save();
  if (surface) {
    ctx.beginPath();
    ctx.rect(surface.x,y-depth,surface.w,depth*2);
    ctx.clip();
  }
  ctx.globalAlpha *= strength;
  rect(x-width*.42,y-depth*.32,width*.84,depth,'#1e142b');
  rect(x-width*.5,y-depth*.1,width,depth*.53,'#1e142b');
  ctx.globalAlpha *= .67;
  rect(x-width*.30,y-depth*.48,width*.6,depth*.89,'#0e0a17');
  ctx.restore();
}

function furnitureBounds(object) {
  const [rim,inset] = state.stage.furnitureCuts[object.art];
  const height = (FLOOR-object.y)/(1-rim);
  const width = object.w/(1-2*inset);
  return { x:object.x-width*inset, y:FLOOR-height, width, height };
}

function drawFurniture(object) {
  const { x,y,width,height } = furnitureBounds(object);
  const propSet = state.stage.propSet ?? stageIndex;
  const sprite = furnitureSheets[propSet];
  drawContactShadow(x+width*.5,FLOOR,width*.91,Math.min(11,height*.14),.38);
  if (sprite.complete && sprite.naturalWidth) {
    const sx = (object.art%3)*256;
    const sy = Math.floor(object.art/3)*224;
    const time = stageAmbienceTime();
    const pixels = [Math.round(x),Math.round(y),Math.round(width),FLOOR-Math.round(y)];
    ctx.drawImage(sprite,sx,sy,256,224,...pixels);
    if (object.art===planter && time) {
      const night = state.quito ? quitoNight() : ![4,5,6,7,8].includes(stageIndex);
      const root = y+height*planterLeafRows[propSet]/224;
      const plants = planterSprigs[propSet];
      for (let i=0;i<5;i++) {
        const at = x+width*(.145+i*.175);
        sceneWind.drawFlora(ctx,plants[i%plants.length],at,root-3-(i%2)*2,Math.max(8,height*(.28+i%2*.05)),
          time,at*.15,night,.93);
      }
    }
    return;
  }
  const wood = state.stage.stone;
  if (object.art===bench || object.art===table) {
    const depth = object.art===bench ? 6 : 11;
    rect(object.x,object.y,object.w,depth,wood);
    rect(object.x+7,object.y+depth,6,FLOOR-object.y-depth,'#342835');
    rect(object.x+object.w-13,object.y+depth,6,FLOOR-object.y-depth,'#342835');
  } else {
    const body = FLOOR-object.y;
    rect(object.x+3,object.y+3,object.w-6,body-3,state.stage.tint);
    rect(object.x,object.y,object.w,5,wood);
    rect(object.x+6,object.y+8,3,body-12,wood);
    rect(object.x+object.w-12,object.y+Math.floor(body*.48),4,5,state.stage.light);
  }
}

function drawArcadePropFrame(sheet,frame,x,ground,width,height) {
  if (!sheet.complete || !sheet.naturalWidth) return false;
  const cell = 128;
  ctx.drawImage(sheet,frame%4*cell,Math.floor(frame/4)*cell,cell,cell,
    Math.round(x-width/2),Math.round(ground-height),Math.round(width),Math.round(height));
  return true;
}

function drawMedkit(kit) {
  if (kit.used || !visible(kit.x)) return;
  const { x } = kit;
  const clock = state.clock;
  const landing = kit.landsAt === undefined ? 0 : clamp((kit.landsAt-clock)/medkitLandingTime,0,1);
  const dropHeight = motionReduced ? 0 : 42*landing*landing;
  const ground = kit.y+22;
  const bottom = ground-Math.round(dropHeight);
  const support = surfaceBelow(x,ground,4);
  drawContactShadow(x,ground,34-dropHeight*.28,4,.33-dropHeight*.003,support);
  if (kit.expiresAt !== undefined) {
    const remaining = clamp((kit.expiresAt-clock)/state.stage.kitDrops.lifetime,0,1);
    const glow = remaining<.25 ? '#f9c176' : '#a4ffe0';
    rect(x-23,ground+3,46,4,'#132638');
    rect(x-22,ground+4,Math.max(1,Math.round(44*remaining)),2,glow);
    label('BOTIQUÍN',x,bottom-43,glow,12);
  }
  const sinceLanding = clock-(kit.landsAt ?? -Infinity);
  const sparkle = (clock+x*.017)%1.9;
  const frame = motionReduced ? 0 : sinceLanding>=0 && sinceLanding<.09 ? 2 :
    sparkle>1.76 ? 3 : sparkle>1.60 ? 1 : 0;
  if (!drawArcadePropFrame(firstAidArt,frame,x,bottom,49,46)) {
    rect(x-19,bottom-28,38,28,'#233743');
    rect(x-16,bottom-25,32,22,'#f1e6cc');
    rect(x-3,bottom-22,6,16,'#178169');
    rect(x-8,bottom-17,16,6,'#178169');
  }
}

function scenery() {
  const { stage,platforms,walls,tokens,clock } = state;
  drawGround();
  for (const object of [...platforms,...walls]) {
    if (visible(object.x,object.w)) drawFurniture(object);
  }
  for (const token of tokens) {
    if (token.used || !visible(token.x)) continue;
    const y = token.y + Math.round(Math.sin(clock*4+token.x*.038)*4);
    const width = 5+Math.round(Math.abs(Math.cos(clock*5+token.x*.04))*8);
    rect(token.x-width/2-2,y-8,width+4,16,'#674153');
    rect(token.x-width/2,y-10,width,20,'#ad6442');
    rect(token.x-width/2,y-7,width-1,13,'#ffcb58');
    rect(token.x-width/2+2,y-5,Math.max(1,width-5),4,'#fff1a4');
  }
  for (const kit of state.medkits) drawMedkit(kit);
  if (state.kitDrops?.active) drawMedkit(state.kitDrops.active);
  for (const bomb of state.bombs) {
    if (bomb.exploded || !visible(bomb.x,bomb.radius)) continue;
    const caution = bomb.age > bomb.lifetime-.34 ? '#ffc482' : '#ff8c85';
    rect(bomb.x-bomb.radius,FLOOR+2,bomb.radius*2,13,'#a127658c');
    for (let x=bomb.x-bomb.radius;x<bomb.x+bomb.radius;x+=16) rect(x,FLOOR+8,10,3,caution);
    rect(bomb.x-bomb.radius,FLOOR-8,3,20,caution);
    rect(bomb.x+bomb.radius-3,FLOOR-8,3,20,caution);
  }
  const end = stage.end;
  if (state.mode==='campaign' && !stage.duel && visible(end-65,130)) {
    const open = state.rivals.every(rival => rival.done);
    const color = open ? '#ffe287' : '#a28a9d';
    for (const x of [end-54,end+39]) { rect(x,FLOOR-100,16,100,'#26182d'); rect(x+4,FLOOR-100,8,99,stage.stone); rect(x+4,FLOOR-96,3,95,color); }
    rect(end-58,FLOOR-116,117,22,'#281a34'); rect(end-57,FLOOR-116,115,3,color);
    rect(end-43,FLOOR-94,90,94,open ? '#ffe18439' : '#16102379');
    label(open ? 'SALIDA' : stage.gang ? 'MUELLE' : 'DEBATE',end,FLOOR-103,color,14);
  }
  if (stage.duel && state.duelStarted && !state.rivals[0].done) {
    for (const x of [stage.duel.left,stage.duel.right]) {
      if (!visible(x)) continue;
      rect(x-5,FLOOR-126,10,126,'#302439');
      rect(x-2,FLOOR-122,4,115,'#a53a5e');
      for (let i=0;i<5;i++) rect(x-3,FLOOR-114+i*23,6,6,'#ffc18a');
    }
  }
}

function paintFrame(context,sheet,pose,x,y,width,height) {
  context.drawImage(sheet,(pose%4)*256,Math.floor(pose/4)*240,256,240,x,y,width,height);
}

function drawPose(sheet, pose, x=0, y=0, sx=1, sy=1, scale=.52) {
  paintFrame(ctx,sheet,pose,Math.round(x-128*scale*sx),Math.round(y-225*scale*sy),Math.round(256*scale*sx),Math.round(240*scale*sy));
}

function locomotionPose(actor,isPlayer) {
  const airborne = !actor.grounded || actor.vy<0;
  if (!isPlayer && (actor.hit>0 || actor.done)) return motion.react;
  if (!isPlayer && actor.pulse>0) {
    if (actor.attack === 'sweep' || actor.attack === 'rush') return actor.pulse>.18 ? motion.brace : motion.gesture;
    return actor.pulse>.08 ? motion.gesture : motion.brace;
  }
  if (!isPlayer && actor.ready) return motion.brace;
  if (airborne) {
    if (isPlayer && actor.wall && actor.vy>0) return motion.react;
    return actor.vy< -30 ? motion.ascent : motion.fall;
  }
  if (actor.landing>.035) return motion.land;
  if (actor.walking) return Math.floor(actor.stride/(isPlayer?19:8))%4;
  if (motionReduced) return motion.idle;
  return (state.clock+(actor.phase ?? 0))%1.7>1.55 ? motion.alert : motion.idle;
}

function supportCostume(actor) {
  if (actor.uniform===null) return null;
  const source = supportSheets[actor.uniform];
  const uniform = supportUniforms[actor.party];
  if (!uniform || !source?.complete || !source.naturalWidth) return null;
  const cache = tintedSupportSheets[actor.uniform];
  if (cache.has(actor.party)) return cache.get(actor.party);
  const sheet = document.createElement('canvas');
  sheet.width = source.naturalWidth;
  sheet.height = source.naturalHeight;
  const art = sheet.getContext('2d');
  if (!art) return null;
  art.drawImage(source,0,0);
  const pixels = art.getImageData(0,0,sheet.width,sheet.height);
  if (!pixels?.data) return null;
  const { data } = pixels;
  const { cloth } = uniform;
  // The magenta pixels in the base sheets mark only team clothing.
  for (let i=0;i<data.length;i+=4) {
    if (!data[i+3]) continue;
    const red = data[i];
    const green = data[i+1];
    const blue = data[i+2];
    if (red-green<15 || blue-green<10 || blue<red*.58 || blue>red*1.23) continue;
    const shade = clamp((Math.max(red,blue)-60)/195,0,1)*(cloth.length-1);
    const from = Math.min(cloth.length-2,Math.floor(shade));
    for (let channel=0;channel<3;channel++) {
      data[i+channel] = cloth[from][channel]+(cloth[from+1][channel]-cloth[from][channel])*(shade-from);
    }
  }
  art.putImageData(pixels,0,0);
  cache.set(actor.party,sheet);
  return sheet;
}

function actorMotionScale(actor,isPlayer) {
  return isPlayer ? .52 : actor.card || actor.assemblyLeader ? .57 : actor.boss ? .67 : .445;
}

function drawLocomotion(actor,isPlayer,sheet) {
  if (sheet.complete===false || !(sheet.naturalWidth ?? sheet.width)) return false;
  const pose = locomotionPose(actor,isPlayer);
  const breathing = !motionReduced && (pose===motion.idle || pose===motion.alert);
  const scale = actorMotionScale(actor,isPlayer);
  let sy = breathing ? 1+Math.sin(state.clock*7+(actor.phase ?? 0))*.028 : 1;
  if (!isPlayer && pose===motion.brace) sy -= Math.min(.12,Math.max(0,.27-actor.windup)*.45);
  if (pose===motion.land) sy = .93+(1-clamp(actor.landing/.16,0,1))*.07;
  const recoil = !isPlayer && pose===motion.react ? -Math.round(Math.max(0,actor.hit)*18) : 0;
  drawPose(sheet,pose,recoil,0,1,sy,scale);
  return true;
}

function drawDefeatPose(actor,img,isPlayer,face,height) {
  const { age,direction,landed } = actor.defeat;
  const progress = Math.min(1,age/knockoutFallTime);
  const art = isPlayer ? state.character.art : actor.sprite;
  const scale = actorMotionScale(actor,isPlayer);
  const knockoutSheet = knockoutSheets[art];
  if (knockoutSheet?.complete && knockoutSheet.naturalWidth) {
    const frame = landed ? 3 : motionReduced ? 0 : progress<.19 ? 0 : progress<.48 ? 1 : 2;
    drawPose(isPlayer ? quitoOutfitSheet(knockoutSheet) : knockoutSheet,frame,0,0,1,1,scale);
    return;
  }

  const fall = clamp((progress-.10)/.90,0,1);
  const tilt = Math.PI*.5*(motionReduced ? Number(landed) : fall**1.45);
  const pivot = 93*scale;
  const source = motionSheets[art];
  const sheet = isPlayer ? quitoOutfitSheet(source) : source;
  const ready = sheet?.complete!==false && (sheet?.naturalWidth ?? sheet?.width);
  const width = height*img.naturalWidth/img.naturalHeight;
  const edge = ready ? (fallbackFallEdges[art] ?? 89)*scale : width/2;
  ctx.translate(0,-Math.ceil(pivot*Math.cos(tilt)+edge*Math.sin(tilt)));
  ctx.rotate(tilt*direction*face);
  if (ready) {
    const pose = progress<.21 || progress>=1 ? motion.react : progress<.48 ? motion.brace : motion.fall;
    drawPose(sheet,pose,0,pivot,1,1,scale);
  } else {
    ctx.drawImage(img,-width/2,pivot-height,width,height);
  }
}

function playerPose(actor) {
  const movementSource = motionSheets[state.character.art];
  const combatSource = combatSheets[characterIndex];
  const movementSheet = quitoOutfitSheet(movementSource);
  const ready = movementSource.complete && movementSource.naturalWidth;
  if (ready && ['clear','alert'].includes(state.status)) {
    const leap = motionReduced ? 0 : 23*Math.sin(Math.min(1,state.resultAge/.59)*Math.PI);
    drawPose(movementSheet,state.resultAge<.76 ? motion.gesture : motion.alert,0,-leap);
    return true;
  }
  if (actor.hurt > .045) {
    if (combatSource.complete && combatSource.naturalWidth) {
      drawPose(quitoOutfitSheet(combatSource),7,-Math.round(actor.hurt*27),0,1,1-actor.hurt*.17);
      return true;
    }
  }
  if (ready && actor.dash>0) {
    ctx.save();
    const opacity = ctx.globalAlpha;
    if (!motionReduced) {
      ctx.globalAlpha = .16; drawPose(movementSheet,motion.brace,-46,0,1.04,.91);
      ctx.globalAlpha = .32; drawPose(movementSheet,motion.brace,-24,0,1.04,.91);
    }
    ctx.globalAlpha = opacity;
    drawPose(movementSheet,motion.brace,4,0,1.08+actor.dash*.46,.95);
    ctx.restore();
    return true;
  }
  const strike = actor.strike;
  if (!strike || !combatSource.complete || !combatSource.naturalWidth) return drawLocomotion(actor,true,movementSheet);
  const sheet = quitoOutfitSheet(combatSource);
  if (strike.signature) return drawDuelSpecialPose(sheet,strike,state.character.color);

  const { time, windup, activeUntil, end, kind, move } = strike;
  if (time < windup) {
    const anticipation = time/windup;
    const heavy = kind === 'finish' || kind === 'special' || kind === 'rise';
    drawPose(sheet,0,-Math.round(anticipation*(heavy?14:6)),0,1+anticipation*.055,1-anticipation*(heavy?.15:.08));
  } else if (time < activeUntil) {
    const phase = (time-windup)/(activeUntil-windup);
    const advance = kind === 'finish' ? 15 : kind === 'special' ? 11 : 7;
    const swell = Math.sin(phase*Math.PI);
    if (!motionReduced && (kind === 'air' || kind === 'special' || kind === 'finish') && phase<.68) {
      const opacity = ctx.globalAlpha;
      ctx.globalAlpha = .22;
      drawPose(sheet,move.pose,-11,kind === 'air' ? -4 : 1,1.05,1);
      ctx.globalAlpha = opacity;
    }
    drawPose(sheet,move.pose,advance+Math.round(swell*5),kind === 'rise' ? -3 : 0,1+swell*.07,1+swell*.027);
  } else {
    const recover = (time-activeUntil)/(end-activeUntil);
    if (recover < .32) drawPose(sheet,move.pose,Math.round(5-14*recover),1,1-recover*.13,1-recover*.11);
    else drawPose(sheet,0,Math.round(-7*(1-recover)),0,1,1-.06*(1-recover));
  }
  return true;
}

function drawDuelSpecialPose(sheet, cast, color, scale=.52) {
  const { signature,time,windup,activeUntil,end } = cast;
  const inWindup = time<windup;
  const released = time>=activeUntil;
  const progress = released ? (time-activeUntil)/(end-activeUntil) : (time-windup)/(activeUntil-windup);
  const frame = inWindup ? Number(time>windup*.58) : released ? 3 : 2;
  const travel = signature.form==='dash' ? 15 : signature.form==='rise' ? 8 : 2;
  if (!inWindup && !released && !motionReduced) {
    const opacity = ctx.globalAlpha;
    ctx.globalAlpha = opacity*.24;
    drawPose(sheet,signature.frames[1],-13-travel,-2,1.08,.97,scale);
    ctx.globalAlpha = opacity*.48;
    rect(12,-47,18+travel,3,color);
    ctx.globalAlpha = opacity;
  }
  const x = inWindup?-5:released?-3:travel*(.55+Math.sin(progress*Math.PI)*.45);
  if (inWindup && cast.technique) {
    rect(-19,-9,38,4,'#42213e');
    rect(-19,-9,38*time/windup,4,color);
  }
  drawPose(sheet,signature.frames[frame],x,0,1,1,scale);
  return true;
}

function duelRivalPose(actor) {
  const combat = combatSheets[actor.opponent];
  if (!combat.complete || !combat.naturalWidth) return false;
  const cast = actor.duelMove;
  if (actor.shifting>0 && !actor.done) {
    drawPose(combat,0,-4,0,1,1,.57);
    return true;
  }
  if (actor.done || (actor.hit>0 && !(actor.duelPhase && cast?.signature))) {
    drawPose(combat,7,-6,0,1,1,.57);
    return true;
  }
  if (!cast) return false;
  if (cast.signature) return drawDuelSpecialPose(combat,cast,actor.color,.57);
  const pose = cast.time<cast.windup ? 0 : cast.time<cast.activeUntil ? combatMoves[cast.kind].pose : 7;
  drawPose(combat,pose,cast.time<cast.windup?-5:5,0,1,1,.57);
  return true;
}

function drawBossAction(boss) {
  if (state.stage.leader) {
    const sheet = motionSheets[boss.sprite];
    if (!sheet.complete || !sheet.naturalWidth) return false;
    let pose;
    if (boss.done || boss.hit>0) pose = motion.react;
    else if (boss.shifting>0) pose = boss.shifting>.42 ? motion.brace : motion.gesture;
    else if (boss.slam) pose = boss.slam.age<0 ? motion.brace : boss.slam.age/boss.slam.span<.47 ? motion.ascent : motion.fall;
    else if (boss.landing>0) pose = motion.land;
    else if (boss.ready) pose = boss.windup>.18 ? motion.alert : motion.brace;
    else if (boss.pulse>0) pose = boss.pulse>.1 ? motion.gesture : motion.brace;
    else return false;
    const lunge = boss.pulse>.12 && ['sweep','rush','crush'].includes(boss.attack) ? (boss.sprite===21 ? 13 : 7) : 0;
    drawPose(sheet,pose,lunge,0,1,1,.67);
    return true;
  }
  if (!bossActionSheet.complete || !bossActionSheet.naturalWidth) return false;
  let pose;
  let x = 0;
  if (boss.done || boss.hit>0) { pose = 11; x = -6; }
  else if (boss.shifting>0) pose = boss.shifting>.59 ? 8 : 10;
  else if (boss.slam) pose = boss.slam.age<0 ? 4 : boss.slam.age/boss.slam.span<.46 ? 5 : 6;
  else if (['slam','double-slam'].includes(boss.attack) && boss.landing>0) pose = 7;
  else if (boss.ready && ['slam','double-slam'].includes(boss.attack)) pose = 4;
  else if (boss.ready) pose = ['sweep','rush','wave','crush'].includes(boss.attack) ? 8 : 0;
  else if (boss.pulse>0 && ['sweep','rush','crush'].includes(boss.attack)) { pose = boss.pulse>.18?8:9; x = boss.pulse>.18?0:12; }
  else if (boss.pulse>0) pose = boss.pulse>.19?1:boss.pulse>.08?2:3;
  else return false;
  drawPose(bossActionSheet,pose,x,0,1,1,.67);
  return true;
}

function drawSprite(actor,img,isPlayer) {
  if (actor.entry && state.clock<actor.entry.startsAt) return;
  if (!visible(actor.x) || !img.complete || !img.naturalWidth) return;
  const height = isPlayer ? 105 : actor.boss ? 134 : actor.assemblyLeader ? 106 : 89;
  const opacity = !isPlayer && actor.done && !actor.defeat ? clamp(actor.fade/.45,0,1) : 1;
  if (opacity <= 0) return;
  const surface = surfaceBelow(actor.x,actor.y,isPlayer?11:8);
  const shadowY = surface?.y ?? FLOOR;
  const proximity = clamp(1-(shadowY-actor.y)/188,.28,1);
  const projectedWidth = (actor.defeat?.landed ? 188 : 78)*actorMotionScale(actor,isPlayer);
  drawContactShadow(actor.x,shadowY,projectedWidth*(.68+.32*proximity),actor.defeat?.landed?8:6,opacity*.50*proximity,surface);
  ctx.globalAlpha = opacity;
  ctx.save();
  ctx.translate(Math.round(actor.x),Math.round(actor.y));
  const face = actor.defeat ? -actor.defeat.direction :
    isPlayer ? actor.strike?.face || (!actor.grounded && actor.vy>0 && actor.wall) || actor.face : actor.duelMove?.face ?? actor.face;
  ctx.scale(face,1);
  const hitFlash = actor.defeat ? !motionReduced && actor.defeat.age<.065 : isPlayer ? actor.hurt>.24 : actor.flash>0;
  if (hitFlash) ctx.filter = motionReduced ? 'brightness(1.25)' : 'brightness(1.85) saturate(.65)';
  if (actor.defeat) {
    drawDefeatPose(actor,img,isPlayer,face,height);
  } else {
    const drawn = isPlayer ? playerPose(actor) : (actor.card && duelRivalPose(actor)) ||
      (actor.boss && drawBossAction(actor)) || drawLocomotion(actor,false,supportCostume(actor) ?? motionSheets[actor.sprite]);
    if (!drawn) {
      const width = height*img.naturalWidth/img.naturalHeight;
      const rise = Math.round(Math.sin(state.clock*(actor.walking?17:6))*2);
      ctx.drawImage(img,-width/2,-height+rise,width,height-rise);
    }
  }
  ctx.restore();
  if (!isPlayer && !actor.done && !actor.boss && !actor.card && !actor.assemblyLeader) {
    const bar = actor.maxHp*10;
    rect(actor.x-bar/2-2,actor.y-height-13,bar+4,7,'#1b122a');
    for (let i=0;i<actor.maxHp;i++) rect(actor.x-bar/2+i*10,actor.y-height-11,8,3,i<actor.hp ? actor.color : '#5c4966');
    if (actor.support && supportUniforms[actor.party]) {
      const { cloth,trim } = supportUniforms[actor.party];
      const width = actor.party.length*9+12;
      const y = actor.y-height-32;
      rect(actor.x-width/2,y,width,17,'#141028');
      rect(actor.x-width/2+2,y+2,width-4,12,`rgb(${cloth[1].join(',')})`);
      const segment = (width-4)/trim.length;
      for (const [index,color] of trim.entries()) rect(actor.x-width/2+2+index*segment,y+14,Math.ceil(segment),2,color);
      label(actor.party,actor.x,y+8,'#fff5e1',11);
      if (actor.ready) label('!',actor.x+width/2+9,y+8,'#ffe587',13);
    } else if (actor.ready || actor.party) {
      label(actor.ready ? '!' : actor.party,actor.x,actor.y-height-23,actor.ready ? '#ffe587' : actor.color,13);
    }
  }
  ctx.globalAlpha = 1;
}

function drawEffects() {
  if (state.stage.gang) {
    for (const rival of state.rivals) {
      if (rival.slam && visible(rival.slam.target,110)) {
        const { target:cx,landingY:y } = rival.slam;
        const lit = rival.slam.age>rival.slam.span*.56;
        rect(cx-102,y+2,204,14,'#aa376781');
        for (let x=cx-98;x<cx+100;x+=17) rect(x,y+8,9,3,lit?'#ffdd9d':'#ff9bad');
        const marker = rival.attack==='triple-slam' ? String(rival.slam.rebounds+1) : '!';
        label(marker,cx,y-22,'#ffdb9d',17);
      }
      if (rival.boss && rival.ready && visible(rival.x)) label('!',rival.x,rival.y-145,bossPhase(rival).color,17);
    }
  }
  for (const sweep of state.sweeps) {
    if (visible(sweep.x,sweep.radius)) drawSweep(sweep);
  }
  for (const pulse of state.projectiles) {
    if (pulse.delay>0 || !visible(pulse.x)) continue;
    drawRivalPulse(pulse);
  }
  for (const bomb of state.bombs) {
    if (visible(bomb.x,bomb.radius) || visible(bomb.fromX)) drawArcadeBomb(bomb);
  }
  for (const particle of state.particles) if (visible(particle.x)) {
    ctx.globalAlpha = clamp(particle.life*5,0,1);
    rect(particle.x,particle.y,particle.size,particle.size,particle.color);
  }
  for (const item of state.effects) {
    if (!visible(item.x)) continue;
    const elapsed = 1-item.life/item.total;
    ctx.globalAlpha = 1-elapsed;
    if (item.kind === 'text') label(item.text,item.x,item.y-elapsed*36,item.color,16);
    else if (item.kind === 'impact') {
      const heavy = item.text === 'heavy';
      const radius = (heavy?36:21) + elapsed*(heavy?45:27);
      const size = (heavy?10:7)*(1-elapsed*.79);
      for (let i=0;i<8;i++) {
        const angle = i*Math.PI/4;
        const dx = Math.cos(angle), dy = Math.sin(angle);
        for (let j=1;j<=4;j++) {
          rect(item.x+dx*radius*j*.24-size*.5,item.y+dy*radius*j*.24-size*.5,size*(1.2-j*.13),size*(1.2-j*.13),j<3?'#fff7d1':item.color);
        }
      }
    } else if (item.kind === 'dust') {
      for (let i=-2;i<=2;i++) rect(item.x+i*(12+elapsed*17),item.y-Math.abs(i)*2-elapsed*9,9-elapsed*6,5-elapsed*3,i%2===0?'#f3dac4':item.color);
    } else drawTrail(item,elapsed);
  }
  ctx.globalAlpha = 1;
}

function drawSweep({x,y,age,warning,radius,face,impact}) {
  if (age<warning) {
    rect(x-radius,y-2,radius*2,9,'#a85c528c');
    for (let offset=-radius;offset<radius;offset+=13) rect(x+offset,y+3,Math.min(7,radius-offset),4,'#ffc294');
    return;
  }
  const progress = (age-warning)/.32;
  ctx.globalAlpha = 1-progress;
  for (let i=-7;i<=7;i++) {
    const sx = x+i*radius/7;
    if (impact) {
      const spread = sx+(sx-x)*progress*.24;
      const sy = y-(1-progress)*((Math.abs(i)*7)%23+5);
      rect(spread-3,sy,9,5,'#c87972');
      rect(spread,sy-2,7,4,'#ffdaa3');
      continue;
    }
    const sy = y-26-Math.round((1-(i/7)**2)*(34+8*progress))-i*face;
    rect(sx-6,sy-3,17,12,'#c14d80');
    rect(sx-4,sy-2,13,6,'#ffd5a0');
  }
  ctx.globalAlpha = 1;
}

function drawArcadeBomb(bomb) {
  if (bomb.exploded) {
    const age = bomb.age-bomb.lifetime;
    const frame = motionReduced ? 5 : age<.045 ? 4 : age<.14 ? 5 : age<.23 ? 6 : 7;
    ctx.save();
    ctx.globalAlpha = 1-clamp((age-.12)/.18,0,1)*.75;
    if (!drawArcadePropFrame(bombArt,frame,bomb.x,FLOOR+1,bomb.radius*2.07,bomb.radius*1.53)) {
      rect(bomb.x-bomb.radius,FLOOR-9,bomb.radius*2,12,'#ffc18c');
      rect(bomb.x-bomb.radius*.55,FLOOR-22,bomb.radius*1.1,22,'#ff8e69');
    }
    ctx.restore();
    return;
  }
  const t = clamp(bomb.age/bomb.flight,0,1);
  const x = bomb.fromX+(bomb.x-bomb.fromX)*t;
  const y = bomb.fromY+(FLOOR-16-bomb.fromY)*t-130*t*(1-t)*4;
  const hot = t===1 && bomb.age>bomb.lifetime-.36;
  const blink = !motionReduced && Math.floor(bomb.age*11)%2===0;
  const frame = t<1 ? Number(blink) : hot && (blink || motionReduced) ? 3 : 2;
  if (hot) {
    const color = blink ? '#fff0a9' : '#f6ad88';
    rect(x-bomb.radius,FLOOR+2,bomb.radius*2,3,'#e69b696a');
    rect(x-bomb.radius,FLOOR-1,3,7,color);
    rect(x+bomb.radius-3,FLOOR-1,3,7,color);
  }
  const proximity = clamp(1-(FLOOR-16-y)/155,.17,1);
  drawContactShadow(x,FLOOR,26*proximity,4,.34*proximity);
  if (!drawArcadePropFrame(bombArt,frame,x,y+16,46,46)) {
    rect(x-11,y-10,22,21,'#402643');
    rect(x-3,y-20,6,11,hot ? '#ffa761' : '#ffdb97');
  }
  if (hot) label('!',x,y-37,'#ffe590',18);
}

function drawRivalPulse({x,y,vx,color,trail,signature}) {
  const direction = Math.sign(vx);
  if (trail==='paper') {
    const roll = Math.round(Math.sin(x*.071)*4);
    rect(x-10,y-7,20,14,'#2d223d');
    rect(x-9,y-6+roll,18,11,'#fff0bf');
    rect(x-5,y-3+roll,11,2,'#966e79');
    rect(x-6,y+1+roll,8,2,'#966e79');
    rect(x-17*direction,y-3,5,2,color);
  } else if (trail==='shock') {
    for (let i=0;i<4;i++) {
      const height=28-i*5;
      rect(x-i*7*direction-6,y-height+9,15,height,color);
      rect(x-i*7*direction-3,y-height+12,8,Math.max(3,height-8),'#fff3a7');
    }
  } else if (signature) {
    const span = trail==='ribbon' ? 10 : 8;
    const n = Math.round(Math.sin(x*.10)*4);
    rect(x-span,y-5,span*2,10,'#251c39');
    rect(x-5,y-span,10,span*2,'#251c39');
    rect(x-span+2,y-3,span*2-4,6,color);
    rect(x-3,y-span+2,6,span*2-4,color);
    rect(x-3,y-3,6,6,'#fff4d4');
    rect(x-direction*16-2,y+n,4,4,color);
  } else if (trail==='spark') {
    rect(x-9,y-3,18,7,'#28213d');
    rect(x-7,y-2,14,5,color);
    rect(x-2,y-8,5,17,color);
    rect(x-2,y-2,5,5,'#fff6ce');
    rect(x-14*direction,y+4,4,3,color);
  } else if (trail==='ribbon' || trail==='wave') {
    const span = trail==='ribbon' ? 5 : 8;
    for (let step=-2;step<=2;step++) {
      const base = x+step*span*direction;
      const curve = Math.round(Math.sin(step)*5);
      rect(base-3,y+curve-3,span+1,7,'#2b243a');
      rect(base-2,y+curve-2,span,4,color);
      rect(base,y+curve-1,3,2,'#fff4d4');
    }
  } else if (trail==='dash') {
    rect(x-16,y-3,30,7,'#251c33');
    rect(x-13,y-2,25,5,color);
    rect(x-3,y-1,12,2,'#fff2cc');
    rect(x-19*direction,y-6,10,2,color);
  } else {
    rect(x-13,y-7,25,13,'#261939'); rect(x-11,y-8,21,12,color);
    rect(x+direction*5,y+3,6,4,color);
    for (let j=-1;j<2;j++) rect(x+j*5-1,y-3,3,3,'#3a274b');
  }
}

function drawTrail(effect,elapsed) {
  const {x,y,face,text:arc,color,kind} = effect;
  const special = kind === 'special';
  const scale = special ? 1.7 : 1;
  const advance = (13+elapsed*35)*face;
  if (arc === 'streak' || arc === 'zigzag') {
    for (let i=-2;i<=2;i++) {
      const start = x+advance+(16-Math.abs(i)*8)*face;
      const py = y+i*9*scale+(arc==='zigzag' ? i%2*4 : 0);
      for (let j=0;j<7;j++) {
        const px = start+j*10*scale*face;
        const tilt = arc==='zigzag' ? (j%4<2 ? j%2*7 : -j%2*7) : -j*.7;
        rect(px,py+tilt,10*scale,(i===0 ? 7:4)*(1-elapsed*.55),i===0 ? '#fff6d8' : color);
      }
    }
    return;
  }
  if (arc === 'weave') {
    for (let i=0;i<3;i++) {
      const radius = (14+i*13+elapsed*31)*scale;
      for (let j=0;j<12;j++) {
        const quadrant = Math.floor(j/3);
        const part = j%3/3;
        const dx = [1-part,-part,part-1,part][quadrant];
        const dy = [part,1-part,-part,part-1][quadrant];
        rect(x+advance+dx*radius,y+dy*radius*.68,8,5,['#ffe99c',color,'#8ec9ff'][i]);
      }
    }
    return;
  }
  const centerY = y+(arc==='up' ? 18 : arc==='down' ? -10 : 0);
  const start = arc==='up' ? -1.9 : arc==='down' ? -.64 : -1.08;
  for (let i=0;i<16;i++) {
    const angle = start+i*.115;
    const radius = (39+elapsed*25)*scale;
    const px = x+advance+Math.cos(angle)*radius*face;
    const py = centerY+Math.sin(angle)*radius*.87;
    const width = (3+Math.sin(i*Math.PI/16)*8)*scale;
    rect(px-width/2,py,width,6,color);
    rect(px-width/3,py-2,width*.70,3,'#fff6d8');
  }
}

function drawQuitoSignArt(art,x,y,width,height) {
  if (!art.complete || !art.naturalWidth) return;
  ctx.drawImage(art,Math.round(x-width/2),Math.round(y-height/2),width,height);
}

function drawQuitoSignLabel(lines,x,y,color,maxSize,maxWidth) {
  ctx.font = `700 ${maxSize}px "Pixel UI", Consolas, monospace`;
  const longest = Math.max(...lines.map(line=>ctx.measureText(line).width));
  const size = Math.min(maxSize,Math.floor(maxSize*maxWidth/longest));
  lines.forEach((line,index)=>label(line,x,y+(index-(lines.length-1)/2)*(size+2),color,size));
}

function drawQuitoSignShadow(x,width) {
  drawContactShadow(x,FLOOR,width*.91,7,.36);
}

function drawQuitoBoard(x,{lines,style='madera',ink},active) {
  const art = quitoSignArt[style];
  const { height,textX,textY,textWidth } = quitoBoardLayouts[style];
  const width = art.naturalWidth ? Math.round(height*art.naturalWidth/art.naturalHeight) : height;
  drawQuitoSignShadow(x,width);
  drawQuitoSignArt(art,x,FLOOR-height/2,width,height);
  drawQuitoSignLabel(lines,x+width*textX,FLOOR-height*(1-textY),active?'#fff3ad':ink,12,width*textWidth);
}

function drawQuitoArrow(x,y,direction,color) {
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  if (direction===0) ctx.rotate(-Math.PI/2);
  else ctx.scale(direction,1);
  rect(-10,-2,14,4,color);
  for (let row=0;row<7;row++) rect(0,row*2-7,11-Math.abs(row-3)*3,2,color);
  ctx.restore();
}

function drawQuitoExitArrow(x,direction,highlighted,caption) {
  const y = FLOOR+26;
  const wide = caption && caption!=='E';
  const width = wide ? 132 : 67;
  const color = highlighted ? '#fff4be' : '#ffdc94';
  const signSide = direction===1 ? 1 : -1;
  drawQuitoSignArt(quitoSignArt.piso,x,y,width,wide?31:24);
  if (direction!==null) drawQuitoArrow(x+(caption ? signSide*(wide?44:13) : 0),y,direction,color);
  if (caption) {
    const textX = direction===null ? x : x-signSide*(wide?12:10);
    drawQuitoSignLabel([caption],textX,y,color,12,wide?81:22);
  }
}

function drawQuitoCampusDetails() {
  const x = 233;
  const base = FLOOR-19;
  if (campusStatueArt.complete && campusStatueArt.naturalWidth) {
    const height = 117;
    const width = Math.round(height*campusStatueArt.naturalWidth/campusStatueArt.naturalHeight);
    drawContactShadow(x,base,width*.92,8,.46);
    ctx.drawImage(campusStatueArt,x-Math.round(width/2),base-height,width,height);
  }
  for (const at of [188,279,725]) {
    drawContactShadow(at,base,30,5,.41);
    rect(at-11,base-8,22,11,'#8d4c46');
    rect(at-10,base-8,4,9,'#d2815f');
    rect(at-13,base-11,26,4,'#bb6851');
    rect(at-12,base-17,24,6,'#3f633d');
    const time = stageAmbienceTime();
    const night = quitoNight();
    sceneWind.drawFlora(ctx,4,at-6,base-12,15,time,at*.20,night);
    sceneWind.drawFlora(ctx,9,at+3,base-13,18,time,at*.19,night);
    sceneWind.drawFlora(ctx,4,at+9,base-12,13,time,at*.23,night);
  }
}

function drawMetroEntrance(x,heritage,active) {
  const art = heritage ? quitoMetroArt.centro : quitoMetroArt.moderna;
  const height = heritage ? 104 : 88;
  const width = art.naturalWidth ? Math.round(height*art.naturalWidth/art.naturalHeight) : height;
  drawQuitoSignShadow(x,width);
  drawQuitoSignArt(art,x,FLOOR-height/2,width,height);
  label('METRO',x,FLOOR-height*(heritage?.76:.89),active?'#fff3ad':'#e4efff',13);
}

function drawQuitoMetro() {
  const { quito,stage,clock } = state;
  if (stage.station) {
    const stop = metroStops[stage.station];
    const name = stop.fictional ? `${stop.name.toUpperCase()} · RUTA FICTICIA` : stop.name.toUpperCase();
    const width = stop.fictional ? 264 : 178;
    drawQuitoSignArt(quitoSignArt.estacion,W/2,117,width,40);
    drawQuitoSignLabel([name],W/2,117,stop.color,16,width-30);
  }
  if (!quito.trip) return;
  const stop = metroStops[quito.trip.to];
  const progress = clamp(clock/quito.trip.duration,0,1);
  drawQuitoSignArt(quitoSignArt.estacion,W/2,76,356,44);
  drawQuitoSignLabel([`DESTINO · ${stop.name.toUpperCase()}`,quito.trip.direction],W/2,72,'#ecf6ff',12,284);
  rect(326,88,308,3,'#35465d');
  rect(326,88,Math.round(308*progress),3,stop.color);
}

function drawQuitoGuitar(x,y) {
  for (let fret=0;fret<7;fret++) {
    const neckX = x+6+3*fret;
    const neckY = y-4-2*fret;
    rect(neckX,neckY,5,6,'#39212b');
    rect(neckX,neckY+1,4,2,'#cf925a');
  }
  rect(x+24,y-19,7,6,'#5d3541');
  rect(x+24,y-19,2,2,'#f4dcad');
  rect(x+28,y-14,3,6,'#c74660');
  rect(x-8,y-5,14,19,'#382233');
  rect(x-12,y-1,23,11,'#382233');
  rect(x-6,y-3,10,15,'#cf7b48');
  rect(x-10,y+1,19,7,'#eda961');
  rect(x-4,y-1,8,7,'#f0ba6b');
  rect(x+1,y+1,4,4,'#583441');
  rect(x-7,y+4,4,2,'#6d3941');
  rect(x-5,y+3,14,1,'#f7d3a0');
}

function drawGuitarMarker(x,y) {
  rect(x-9,y-5,18,14,'#312039');
  rect(x-6,y-8,12,20,'#312039');
  rect(x-6,y-4,12,12,'#f8c672');
  rect(x-4,y-6,8,16,'#f8c672');
  rect(x-1,y-3,2,6,'#54303b');
  rect(x-1,y+5,2,2,'#54303b');
}

function drawSerenadeNotes(x,y,age) {
  for (let note=0;note<3;note++) {
    const rise = motionReduced ? note*11 : (Math.floor(age*26)+note*15)%45;
    const at = x+note*24-25;
    const height = y-rise;
    const ink = ['#ffdb83','#efa6c4','#fef0b6'][note];
    rect(at-4,height+3,8,5,ink);
    rect(at+2,height-6,2,10,ink);
    rect(at+4,height-6,4,3,ink);
  }
}

function drawQuito() {
  const { quito,stage,clock,player } = state;
  if (!quito || quito.challenge) return;
  if (quito.agility) {
    drawQuitoAgility();
    return;
  }
  drawQuitoMetro();
  if (quito.room==='office') drawQuitoOfficeSouvenirs();
  if (quito.room==='observatorio') drawQuitoFurnitureAsset('telescope',809,FLOOR-9);
  for (const direction of [-1,1]) {
    const side = direction<0 ? 'left' : 'right';
    const exit = stage.exits?.[side];
    if (!exit) continue;
    const caption = stage.exitSigns?.[side];
    const x = direction<0 ? (caption ? 78 : 54) : stage.end-(caption ? 12 : 0);
    if (!visible(x)) continue;
    drawQuitoExitArrow(x,direction,Math.abs(player.x-x)<145,caption);
  }
  for (const point of quito.points) {
    if (!visible(point.x) || !quitoPointAvailable(point)) continue;
    const active = quito.target===point;
    if (point.corner || point.office || point.activity || point.nightRival) drawQuitoExtraPoint(point,active);
    const at = point.y ?? FLOOR;
    if (point.y !== undefined) {
      drawContactShadow(point.x,at,34,5,.46,surfaceBelow(point.x,at,2));
      rect(point.x-16,at-25,32,25,'#251b32');
      rect(point.x-13,at-22,26,20,'#b36e48');
      rect(point.x-11,at-19,22,4,'#e8ae70');
      rect(point.x-5,at-15,10,8,'#f8deb1');
    }
    if (point.guitar) {
      const x = point.x+30;
      drawContactShadow(x,FLOOR,32,5,.40);
      rect(x-5,FLOOR-14,3,14,'#473449');
      rect(x+7,FLOOR-14,3,14,'#473449');
      drawQuitoGuitar(x-4,FLOOR-20);
      drawGuitarMarker(x,FLOOR-54);
    }
    if (point.metro) drawMetroEntrance(point.x,['sanfrancisco','bulevar'].includes(quito.room),active);
    if (point.streetSign==='cuenca') drawQuitoExitArrow(point.x,0,active,'CALLE CUENCA');
    if (point.board) {
      const x = Math.min(point.x+(point.boardOffset ?? 66),stage.end+21);
      drawQuitoBoard(x,point.board,active);
    }
    if (point.streetSign==='espejo') drawQuitoExitArrow(point.x,0,active,'E');
    else if (point.door && !point.metro && !point.streetSign && !point.board)
      drawQuitoExitArrow(point.x,null,active,'E');
  }
  if (!stage.local) return;
  const [id,x] = stage.local;
  const person = quitoCast[id];
  const sheet = motionSheets[person.art];
  if (!sheet.complete || !sheet.naturalWidth) return;
  const greeting = quito.talk?.id===id;
  const age = greeting ? quito.talk.age : clock;
  const tick = Math.floor(age*5);
  const idle = Math.sin(age*5)*.024;
  const serenade = id==='sol' && quitoSerenade();
  const pace = (clock+x*.012)%10-5;
  const walking = !motionReduced && !serenade && !quito.talk && Math.abs(player.x-x)>110 && Math.abs(pace)<1.3;
  const stepX = walking ? Math.round(Math.sin(pace*Math.PI/1.3)*16) : 0;
  const pose = motionReduced ? motion.idle :
    serenade ? (tick%4<2 ? motion.alert : motion.brace) :
      greeting ? (tick%5===2 ? motion.gesture : motion.alert) :
      walking ? Math.floor(clock*9)%4 :
      (tick%27===16 ? motion.gesture : tick%27===17 ? motion.alert : motion.idle);
  drawContactShadow(x+stepX,FLOOR,38,6,.48);
  ctx.save();
  ctx.translate(x+stepX,FLOOR);
  ctx.scale(walking ? Math.sign(Math.cos(pace*Math.PI/1.3)) : Math.sign(player.x-x)||-1,1);
  drawPose(sheet,pose,0,0,1,motionReduced?1:1+idle,.50);
  if (serenade) drawQuitoGuitar(4,-38+(motionReduced?0:tick%2));
  ctx.restore();
  if (serenade) drawSerenadeNotes(x,FLOOR-113,age);
  else if (!quito.talk && guitarQuest[quitoProgress.guitar].contact===id) drawGuitarMarker(x+stepX,FLOOR-124);
}

function drawAuthorCredit() {
  const text = 'Por Sebas B.';
  const size = 16;
  const padding = 7;
  ctx.font = `700 ${size}px "Pixel UI", Consolas, monospace`;
  const width = Math.ceil(ctx.measureText(text).width)+padding*2;
  const right = W-10;
  rect(right-width,H-27,width,22,'#1e1635e6');
  label(text,right-padding,H-16,'#f9e4c8',size,'right');
}

function nearestVisibleRival() {
  let nearest = null;
  let distance = Infinity;
  for (const rival of state.rivals) {
    if (rival.done || (rival.entry && state.clock<rival.entry.startsAt) ||
      rival.x<state.camera || rival.x>state.camera+W) continue;
    const separation = (state.player.x-rival.x)**2+(state.player.y-rival.y)**2;
    if (separation>=distance) continue;
    nearest = rival;
    distance = separation;
  }
  return nearest;
}

function rivalVision(rival) {
  if (rival.card) return { range:duelMeleeRange(rival),height:duelMeleeHeight,action:'Golpe básico' };
  const { stage,quito } = state;
  if (stage.story && !stage.gang) return { range:assemblySweepRange,height:rivalAttackHeight(),action:'Barrido normal' };
  if (stage.gang || quito) return { range:rivalAttackRange(rival),height:rivalAttackHeight(),action:'Zona de ataque' };
  return { range:rivalDetectionRange(rival),height:rivalDetectionHeight(rival),action:'Detección inicial' };
}

function showRivalReason(rival, vision) {
  if ($('rival-hud').hidden || state.status!=='playing') return;
  const bossWaiting = rival?.boss && !state.duelStarted;
  const reason = !rival ? 'Acércate a un rival para ver su decisión.' :
    bossWaiting ? 'Espera a que entres en la arena para iniciar el combate.' :
    state.clock<rival.explainUntil ? rival.lastMove :
    rival.intent ?? 'Observa tu posición antes de elegir una jugada.';
  const decision = $('rival-decision');
  if (decision.textContent!==reason) decision.textContent = reason;
  const sight = $('rival-sight');
  sight.hidden = !vision;
  if (vision) {
    const range = Number(vision.range.toFixed(1)).toString().replace('.',',');
    const description = `${vision.action} · ${range} unidades · ${vision.aligned ? 'A su altura' : 'Fuera de su altura'}`;
    if (sight.textContent!==description) sight.textContent = description;
  }
}

function drawRivalVision(rival,vision) {
  const y = FLOOR+15;
  const left = Math.max(0,rival.x-vision.range);
  const right = Math.min(state.stage.end+60,rival.x+vision.range);
  const color = vision.aligned ? '#a6f7e3' : '#ffc781';
  rect(left,y-2,right-left,7,'#151525cc');
  for (let x=left;x<right;x+=12) rect(x,y,Math.min(7,right-x),3,color);
  rect(left,y-4,2,11,color);
  rect(right,y-4,2,11,color);
  rect(rival.x-3,y-6,6,14,color);
  label(vision.aligned ? 'A SU ALTURA' : 'OTRA ALTURA',rival.x,y+17,color,13);
}

function draw() {
  if (!state) return;
  if (state.storyScene) {
    drawStoryScene();
    drawAuthorCredit();
    return;
  }
  ctx.imageSmoothingEnabled = false;
  const rival = $('rival-hud').hidden || state.status!=='playing' || state.duelEscape ? null : nearestVisibleRival();
  const vision = rivalVisionEnabled && rival ? rivalVision(rival) : null;
  if (vision) vision.aligned = Math.abs(state.player.y-rival.y)<vision.height;
  showRivalReason(rival,vision);
  const shake = !motionReduced && state.shake>0 ? Math.round(Math.sin(state.clock*134)*Math.min(7,state.shake*24)) : 0;
  const worldOffset = -Math.round(state.camera)+shake;
  drawBackground(worldOffset);
  ctx.save();
  ctx.translate(worldOffset,0);
  scenery();
  if (vision) drawRivalVision(rival,vision);
  if (state.quito?.room==='campus') drawQuitoCampusDetails();
  drawQuito();
  for (const rival of state.rivals) drawSprite(rival,sprites[rival.sprite],false);
  drawSprite(state.player,sprites[state.character.art],true);
  drawEffects();
  ctx.restore();
  if (state.revealRoom && state.clock<roomRevealTime) {
    ctx.save();
    ctx.globalAlpha = .90*(1-state.clock/roomRevealTime)**2;
    rect(0,0,W,H,'#191129');
    ctx.restore();
  }
  const {player,stage,clock,noticeTime,notice} = state;
  rect(15,16,113,5,'#342445');
  rect(15,16,113*player.focus/100,5,state.character.color);
  label('ESPECIAL',16,30,player.focus >= 100 ? '#ffdc80' : '#e2c9eb',11,'left');
  rect(W-163,16,143,5,'#342445');
  rect(W-163,16,143*clamp(player.x/stage.end,0,1),5,'#ffd77a');
  if (state.comboLeft>0 && state.combo>=2) {
    rect(W-165,34,147,47,'#20132bea');
    rect(W-165,34,147,2,state.character.color);
    label(`COMBO ×${state.combo}`,W-91,56,'#ffe599',21);
    rect(W-153,71,122*clamp(state.comboLeft/1.45,0,1),3,state.character.color);
  }
  if (stage.duel && state.duelStarted) {
    const boss = state.rivals[0];
    const phase = bossPhase(boss);
    rect(W/2-178,10,356,39,'#281932e8');
    label(stage.leader?.name.toUpperCase() ?? 'EL VIGÍA',W/2-166,22,'#ffe0a1',15,'left');
    label(phase.name,W/2+166,22,phase.color,15,'right');
    rect(W/2-165,33,330,7,'#512c50');
    rect(W/2-165,33,330*boss.hp/boss.maxHp,7,phase.color);
    for (const x of [W/2-55,W/2+55]) rect(x-1,33,3,7,'#291b35');
  }
  if (state.mode==='duel') {
    const rival = state.rivals[0];
    rect(W/2-171,10,342,38,'#281932e8');
    label(rival.card.name,W/2-157,22,rival.color,15,'left');
    label(`FASE ${duelNumerals[rival.duelPhase]} · ESPECIAL ${Math.floor(rival.focus)}%`,W/2+157,22,'#ffe3a7',12,'right');
    rect(W/2-157,33,314,7,'#512c50');
    rect(W/2-157,33,314*rival.hp/rival.maxHp,7,rival.color);
    for (const cut of [1,2]) rect(W/2-157+314*cut/duelArenas.length-1,33,3,7,'#291b35');
  }
  const orator = stage.story && state.rivals.find(rival=>rival.assemblyLeader);
  if (orator) {
    rect(W/2-170,10,340,38,'#281932e8');
    label('PORTAVOZ VEGA',W/2-157,22,orator.color,15,'left');
    label('ÚLTIMA MOCIÓN',W/2+157,22,'#ffe3a7',12,'right');
    rect(W/2-157,33,314,7,'#512c50');
    rect(W/2-157,33,314*orator.hp/orator.maxHp,7,orator.color);
  }
  const showGuide = !state.quito || (state.quito.room==='office' && quitoProgress.visited.length===1);
  if (showGuide && clock < 3.7 && noticeTime <= 0) {
    rect(W/2-225,53,450,28,'#221833de');
    label(stage.guide ?? 'Encadena golpes y llega al arco.',W/2,67,'#fae4bb',14);
  }
  if (noticeTime > 0 && !state.quito?.agility) {
    if (state.noticeSeal) {
      rect(W/2-186,47,372,63,'#9b7159');
      rect(W/2-184,49,368,59,'#241834f6');
      drawQuitoSeal(state.noticeSeal,W/2-148,78,53);
      label('SELLO OBTENIDO',W/2-112,68,'#f3b975',13,'left');
      label(notice,W/2-112,88,'#ffe9b5',17,'left');
    } else {
      rect(W/2-252,53,504,28,'#221833ee');
      label(notice,W/2,67,'#ffdd86',14);
    }
  }
  if (state.quito?.agility) {
    const { index,time } = state.quito.agility;
    rect(W/2-195,51,390,32,'#221833ee');
    label(`BANDERINES ${index}/5 · ${Math.ceil(time)} s`,W/2,67,'#ffdf89',17);
  }
  if (state.duelEscape || state.duelArrivalUntil>clock) drawDuelWipe();
  if (state.storyRevealUntil>clock) drawSceneWipe((state.storyRevealUntil-clock)/.32);
  if (state.storyClearAt!==null) drawSceneWipe((clock-state.storyClearAt-.33)/.29);
  drawAuthorCredit();
}

function drawDuelWipe() {
  const { duelEscape:escape,duelArrivalUntil,clock } = state;
  drawSceneWipe(escape ? (escape.age-duelRetreatBeat-escape.travel)/duelWipeTime : (duelArrivalUntil-clock)/duelRevealTime);
}

function drawSceneWipe(amount) {
  const cover = clamp(amount,0,1);
  if (cover<=0) return;
  if (motionReduced) {
    ctx.globalAlpha = cover;
    rect(0,0,W,H,'#180f27');
    ctx.globalAlpha = 1;
    return;
  }
  for (let y=0;y<H;y+=24) {
    const edge = Math.min(W,Math.ceil(cover*(W+28)/12)*12+(y/24%4)*9);
    rect(W-edge,y,edge,24,'#180f27');
    if (edge<W) rect(W-edge,y,5,24,'#704b65');
  }
}

function cinematicActor(art,x,y,face,pose,scale) {
  const sheet = motionSheets[art];
  if (!sheet.complete || !sheet.naturalWidth) return;
  drawContactShadow(x,y,74*scale,6,.45);
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.scale(face,1);
  drawPose(sheet,pose,0,0,1,1,scale);
  ctx.restore();
}

function drawStoryScene() {
  const { storyScene:scene,character,stage,storyIndex } = state;
  const [role,,mood] = scene.lines[scene.index];
  const background = roomBackdrops.get(stage);
  const speech = storyIndex===0 && mood!=='advance' && background.complete && background.naturalWidth;
  const moving = !motionReduced && mood==='advance';
  const advance = moving ? Math.min(114,scene.shotAge*104) : 0;
  const march = Math.floor(advance/9)%4;
  const speak = art => !motionReduced && Math.floor(scene.shotAge*5)%3===1 ? art : motion.alert;
  ctx.imageSmoothingEnabled = false;
  drawBackground();
  drawGround();
  rect(0,30,W,H-58,'#1e12311c');
  const street = stage.end>860;
  const group = scene.outcome==='fight' && (storyIndex<2 || street);
  if (group) {
    const cast = street ? [16,17,16] : [12,19,13,19];
    for (const [index,art] of cast.entries()) {
      const x=492+index*107-advance*(1+index*.11);
      const pose=moving ? (march+index)%4 : mood==='protest' ? speak(index%2?motion.brace:motion.gesture) : motion.idle;
      cinematicActor(art,x,378-index%2*8,-1,pose,.45+index%2*.025);
    }
  }
  const featured = role==='hero' ?
    scene.outcome==='finish' ? 'dissent' : stage.sceneCast ?? (storyIndex===1 ? 'dissent' : 'speaker') : role;
  const featuredPose = moving ? march : role==='hero' || mood==='settle' ? motion.idle : speak(motion.gesture);
  cinematicActor(storyCast[featured].art,(group?449:622)-advance,394,-1,featuredPose,.62);
  cinematicActor(character.art,(speech?276:260)+(moving ? advance*.24 : 0),speech?333:394,1,
    moving ? march : role==='hero' ? speak(motion.gesture) : motion.alert,.64);
  if (speech) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(238,250,77,11);
    ctx.rect(248,259,59,66);
    ctx.rect(238,324,77,10);
    ctx.clip();
    drawRoomPlane(background,false,0,false,false);
    ctx.restore();
  }
  rect(0,0,W,42,'#160f25');
  rect(0,H-24,W,24,'#160f25');
  rect(0,41,W,2,'#a87e63');
  const title = scene.outcome==='finish' ? 'CARONDELET RECUPERADO' :
    scene.outcome==='next' && storyIndex===2 ? 'LA CONFESIÓN DE VEGA' : stage.sceneTitle;
  label(title,W/2,22,'#ffdc96',19);
  label('FICCIÓN ARCADE',16,22,'#ab96be',11,'left');
  label(`${scene.index+1}/${scene.lines.length}`,W-16,22,'#ffdea3',13,'right');
  if (scene.age<.24) drawSceneWipe(1-scene.age/.24);
}

let lastHeroTick = -1;
function drawHero(now) {
  const sheet = motionSheets[characters[characterIndex].art];
  const tick = Math.floor(now/90);
  if (!sheet.complete || !sheet.naturalWidth || tick===lastHeroTick) return;
  lastHeroTick = tick;
  const cycle = tick%42;
  const pose = motionReduced ? motion.idle : cycle>=34 && cycle<39 ? motion.gesture : cycle%21===9 ? motion.alert : motion.idle;
  const stretch = motionReduced || pose===motion.gesture ? 1 : 1+Math.sin(tick*.55)*.023;
  heroCtx.imageSmoothingEnabled = false;
  heroCtx.clearRect(0,0,256,240);
  paintFrame(heroCtx,sheet,pose,0,Math.round(225*(1-stretch)),256,Math.round(240*stretch));
  $('hero-figure').classList.add('is-animated');
}

let titleAmbienceTick = -1;
function drawTitleAmbience(now) {
  const art = titleAmbienceArt;
  const tick = Math.floor(now*.060);
  if (!art?.complete || !art.naturalWidth || tick===titleAmbienceTick) return;
  const canvas = $('title-ambience');
  if (titleAmbienceTick<0) {
    canvas.width = art.naturalWidth;
    canvas.height = art.naturalHeight;
    canvas.hidden = false;
  }
  titleAmbienceTick = tick;
  const context = canvas.getContext('2d');
  context.imageSmoothingEnabled = false;
  sceneAmbience.draw(context,art,0,0,art.naturalWidth,art.naturalHeight,0,0,canvas.width,canvas.height,now/1000);
}

function setModePreviewPaused(paused) {
  modePreviewPaused = paused;
  $('mode-preview-toggle').textContent = paused ? 'REANUDAR ESCENA' : 'PAUSAR ESCENA';
}

function drawModeFighter(index,x,floor,face,pose,attack,lift,scale) {
  const sheet = attack ? combatSheets[index] : motionSheets[characters[index].art];
  modeCtx.fillStyle = '#1b112887';
  modeCtx.fillRect(Math.round(x-23),floor-2,46,5);
  modeCtx.fillRect(Math.round(x-15),floor+3,30,2);
  modeCtx.save();
  modeCtx.translate(Math.round(x),floor-Math.round(lift));
  modeCtx.scale(face,1);
  paintFrame(modeCtx,sheet,pose,-Math.round(128*scale),-Math.round(225*scale),
    Math.round(256*scale),Math.round(240*scale));
  modeCtx.restore();
}

function drawModePair(pair,clock,compact) {
  const center = compact ? 159+(pair%2)*320 : 129+pair*234;
  const floor = compact ? (pair<2?333:485) : 369+pair%2*16;
  const scale = compact && pair>=2 ? .60 : .53;
  const tempo = clock/(.85+pair*.045)+pair*.37;
  const turn = Math.floor(tempo);
  const phase = tempo%1;
  const attacker = turn%2;
  const move = ['jab','cross','air','finish','rise','air'][(turn+pair)%6];
  const contact = phase>=.49 && phase<.72;
  const approach = Math.sin(phase*Math.PI)*24;
  for (const side of [0,1]) {
    const face = side ? -1 : 1;
    const acts = side===attacker;
    const hit = contact && phase>=.56 && !acts;
    const air = clamp((phase-.22)/.56,0,1);
    const airborne = acts && move==='air' ? Math.sin(air*Math.PI)*64 : 0;
    const lift = hit ? Math.sin((phase-.56)*17)*10 : airborne;
    const gap = 70-approach-(acts && contact?16:0)+(hit?12:0);
    const stride = Math.floor(phase*17)%4;
    const pose = acts && contact ? combatMoves[move].pose : hit ? motion.react :
      airborne>9 ? (air<.5?motion.ascent:motion.fall) :
      phase<.30 || phase>=.78 ? stride : motion.brace;
    drawModeFighter(pair*2+side,center-face*gap,floor,face,pose,acts&&contact,lift,scale);
  }
  if (phase>=.56 && phase<.72) {
    const radius = (phase-.56)*120+5;
    const y = floor-(move==='air'?71:51);
    const fighter = characters[pair*2+attacker];
    for (let spark=0;spark<7;spark++) {
      const angle = spark*Math.PI*2/7;
      modeCtx.fillStyle = spark%2 ? fighter.color : '#fff0b2';
      modeCtx.fillRect(Math.round(center+Math.cos(angle)*radius),Math.round(y+Math.sin(angle)*radius),spark%2?6:4,3);
    }
    if (phase<.61) {
      modeCtx.fillStyle = '#fff4d3';
      modeCtx.fillRect(center-9,y-2,18,4);
      modeCtx.fillRect(center-2,y-8,4,16);
    }
  }
}

function drawModePreview(dt) {
  const compact = modePreviewPortrait.matches;
  const width = compact ? 640 : W;
  if (modePreview.width!==width) {
    modePreview.width = width;
    modePreviewTick = -1;
  }
  const plaza = roomBackdrops.get(quitoRooms.plaza);
  if (modePreviewTick<0 && ![plaza,...combatSheets,...characters.map(character=>motionSheets[character.art])]
    .every(image=>image.complete && image.naturalWidth)) return;
  if (!modePreviewPaused) modePreviewTime += dt;
  const tick = Math.floor(modePreviewTime*60);
  if (tick===modePreviewTick) return;
  modePreviewTick = tick;
  modeCtx.imageSmoothingEnabled = false;
  const cut = Math.round(plaza.naturalHeight*.795);
  const seam = compact ? 275 : 351;
  const time = motionReduced ? 0 : modePreviewTime;
  sceneAmbience.draw(modeCtx,plaza,0,0,plaza.naturalWidth,cut,0,0,width,seam,time,{plane:'back'});
  sceneAmbience.draw(modeCtx,plaza,0,cut,plaza.naturalWidth,plaza.naturalHeight-cut,
    0,seam,width,modePreview.height-seam,time,{plane:'floor'});
  for (let pair=0;pair<characters.length/2;pair++) drawModePair(pair,modePreviewTime,compact);
}

let last = 0;
function frame(now) {
  const dt = Math.min(.033,(now-last)/1000 || 0);
  last = now;
  updateMusicMix(dt);
  if (currentScreen==='finale') updateQuitoFinale(dt);
  else if (currentScreen==='bakery') updateQuitoBakery(dt);
  else if (!state) {
    if (currentScreen==='title' && !document.hidden) drawTitleAmbience(now);
    if (currentScreen==='characters') drawHero(now);
    if (currentScreen==='modes' && !document.hidden) drawModePreview(dt);
  } else if (state.status==='playing' || (state.status==='knockout' && !document.hidden)) {
    if (!document.hidden && !shownDialog()) state.ambienceTime += dt;
    if (state.status==='playing') updateQuitoRhythm(dt);
    update(dt);
    draw();
  }
  else if (state.status==='story-scene' && !document.hidden) {
    state.ambienceTime += dt;
    state.storyScene.age += dt;
    state.storyScene.shotAge += dt;
    draw();
  }
  else if (state.status==='quito-talk' && !document.hidden) {
    state.ambienceTime += dt;
    state.quito.talk.age += dt;
    draw();
  }
  else if (['clear','loss','duel-loss','alert'].includes(state.status) && !document.hidden) {
    state.resultAge += dt;
    if (state.resultAge<1.15) draw();
  }
  tapped.clear();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function moveMenuFocus(event,buttonIds,horizontal=false) {
  const direction = event.code==='ArrowDown' || (horizontal && event.code==='ArrowRight') ? 1 :
    event.code==='ArrowUp' || (horizontal && event.code==='ArrowLeft') ? -1 : 0;
  if (!direction) return;
  const buttons = buttonIds.map($).filter(button => !button.hidden);
  const active = buttons.indexOf(document.activeElement);
  const index = active<0 ? 0 : (active+direction+buttons.length)%buttons.length;
  event.preventDefault();
  buttons[index].focus({ preventScroll:true });
  if (!event.repeat) tone('pick');
}

function menuKey(event) {
  if (currentScreen==='title') {
    moveMenuFocus(event,['title-play','title-duel','help','sound','title-fullscreen','credits']);
    return;
  }
  if (currentScreen==='modes') {
    if (event.code==='Escape' && !event.repeat) { event.preventDefault(); menu(); return; }
    moveMenuFocus(event,['mode-free','mode-story','mode-quito','mode-back','mode-preview-toggle'],true);
    return;
  }
  if (event.code==='Escape' && !event.repeat) { event.preventDefault(); backFromRoster(); return; }
  const keys = { ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4 };
  const movement = keys[event.code];
  if (movement) {
    event.preventDefault();
    do { characterIndex = (characterIndex+movement+characters.length)%characters.length; }
    while (selectionMode === 'duel-rival' && characterIndex===duelPlayer);
    showSelection();
    $('roster').children[characterIndex].focus({ preventScroll:true });
    tone('pick');
  } else if (event.code==='Enter' && !event.repeat && document.activeElement===$('roster').children[characterIndex]) {
    event.preventDefault();
    confirmRoster();
  }
}

function backFromRoster() {
  if (selectionMode==='quito') { openModes('mode-quito'); return; }
  if (selectionMode==='campaign' || selectionMode==='story') { openModes(selectionMode==='story'?'mode-story':'mode-free'); return; }
  if (selectionMode !== 'duel-rival') { menu(); return; }
  characterIndex = duelPlayer;
  openRoster('duel-player');
}

document.addEventListener('click', unlockSound, true);
window.addEventListener('keydown', (event) => {
  if (event.code !== 'Escape' && !event.ctrlKey && !event.metaKey && !event.altKey) unlockSound(event);
  const displayKey = event.code==='KeyF' && !event.ctrlKey && !event.metaKey && !event.altKey;
  if (displayKey) {
    event.preventDefault();
    if (!event.repeat) toggleGameFullscreen();
    return;
  }
  if (shownDialog()) return;
  if (currentScreen==='finale') { handleFinaleKey(event); return; }
  if (currentScreen==='bakery') { handleBakeryKey(event); return; }
  if (!state) { menuKey(event); return; }
  if (state.status==='knockout') return;
  if (state.status==='quito-talk') {
    if (event.code==='Escape' || (['Enter','NumpadEnter','Space'].includes(event.code) &&
        event.target!==$('story-skip') && event.target!==$('story-quest'))) {
      event.preventDefault();
      if (!event.repeat) closeQuitoTalk(event.code!=='Escape');
    } else moveMenuFocus(event,['story-next','story-quest','story-skip']);
    return;
  }
  if (state.status==='story-scene' && ['Enter','NumpadEnter','Space'].includes(event.code) && event.target!==$('story-skip')) {
    event.preventDefault();
    if (!event.repeat) advanceStoryScene();
    return;
  }
  if (['clear','duel-loss','alert'].includes(state.status)) {
    if (['Enter','NumpadEnter'].includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) advanceCampaign();
    } else if (event.code==='Escape' && !event.repeat) {
      if (state.mode === 'campaign' && stageIndex<stages.length-1) {
        state.exitArmed = false;
        resume();
      } else if (state.quito) advanceCampaign();
      else menu();
    }
    return;
  }
  if (['Escape','KeyP'].includes(event.code) && ['playing','paused','story-scene'].includes(state.status) && !event.repeat) { event.preventDefault(); pause(); return; }
  if (state.status!=='playing') { moveMenuFocus(event,['end-primary','pause-controls','pause-sound','pause-fullscreen','end-menu']); return; }
  if (state.quito && event.code==='KeyM' && !event.repeat) { event.preventDefault(); openQuitoMap(); return; }
  if (state.quito && event.code==='KeyT' && !event.repeat) { event.preventDefault(); waitInQuito(); return; }
  if (state.quito?.agility && event.code==='KeyQ' && !event.repeat) { event.preventDefault(); endQuitoAgility(false); return; }
  const key = keys[event.code];
  if (!key || event.target.closest('button')) return;
  event.preventDefault();
  if (event.code === 'ArrowUp') pressed.add('up');
  pressed.add(key);
  if (!event.repeat) tapped.add(key);
});
window.addEventListener('keyup', event => {
  if (event.code === 'ArrowUp') pressed.delete('up');
  pressed.delete(keys[event.code]);
});
window.addEventListener('blur', clearInput);
document.addEventListener('visibilitychange', () => {
  if (currentScreen==='finale') {
    if (document.hidden && quitoFinale?.mode==='play') playOrPauseFinale();
    else syncMusic();
  } else if (currentScreen==='bakery') {
    if (document.hidden && bakeryGame?.mode==='play') toggleBakeryPause();
    syncMusic();
  } else if (document.hidden && !shownDialog() && ['playing','story-scene'].includes(state?.status)) overlay('paused');
  else syncMusic();
});

for (const button of $('touch').querySelectorAll('button')) {
  const action = button.dataset.action;
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    if (state?.status !== 'playing') return;
    button.setPointerCapture(event.pointerId);
    pressed.add(action);
    tapped.add(action);
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(event,() => pressed.delete(action));
}

$('home').addEventListener('click',backFromRoster);
$('title-play').addEventListener('click',()=>openModes());
$('mode-free').addEventListener('click',()=>openRoster('campaign'));
$('mode-story').addEventListener('click',()=>openRoster('story'));
$('mode-quito').addEventListener('click',()=>openRoster('quito'));
$('mode-back').addEventListener('click',menu);
$('mode-preview-toggle').addEventListener('click',()=>setModePreviewPaused(!modePreviewPaused));
setModePreviewPaused(modePreviewPaused);
$('story-next').addEventListener('click',()=>state?.status==='quito-talk'?closeQuitoTalk(true):advanceStoryScene());
$('story-skip').addEventListener('click',()=>state?.status==='quito-talk'?closeQuitoTalk(false):advanceStoryScene(true));
$('story-quest').addEventListener('click',()=>{
  if (state?.status==='quito-talk' && state.quito.talk.id==='elisa') {
    closeQuitoTalk(false);
    openQuitoBakery();
  } else beginGuitarTalk();
});
$('quito-map').addEventListener('click',openQuitoMap);
bindQuitoExpansion();
bindQuitoAtlas();
bindQuitoBakery();
bindQuitoFinale();
for (const id of Object.keys(metroStops)) $(`metro-to-${id}`).addEventListener('click',()=>boardQuitoMetro(id));
$('quito-metro-dialog').addEventListener('keydown',event => moveMenuFocus(event,Object.keys(metroStops).map(id=>`metro-to-${id}`)));
for (const dialogId of ['quito-map-dialog','quito-metro-dialog']) {
  $(dialogId).addEventListener('close',() => {
    if (state?.quito && state.status==='playing') canvas.focus({preventScroll:true});
  });
}
$('quito-interact').addEventListener('click',() => {
  if (state?.status==='playing') state.quito?.target?.use();
});
$('title-duel').addEventListener('click',()=>openRoster('duel-player'));
$('play').addEventListener('click',confirmRoster);
$('advance-level').addEventListener('click',advanceCampaign);
$('pause').addEventListener('click',pause);
$('title-fullscreen').addEventListener('click',toggleGameFullscreen);
$('pause-fullscreen').addEventListener('click',toggleGameFullscreen);
document.addEventListener('fullscreenchange',refreshFullscreenControls);
document.addEventListener('webkitfullscreenchange',refreshFullscreenControls);
$('rival-view').addEventListener('click',event => {
  if (state?.status!=='playing') return;
  rivalVisionEnabled = !rivalVisionEnabled;
  event.currentTarget.setAttribute('aria-pressed',String(rivalVisionEnabled));
  draw();
  canvas.focus({preventScroll:true});
});
$('end-menu').addEventListener('click',menu);
$('end-primary').addEventListener('click',() => {
  if (state.status === 'paused') { resume(); return; }
  if (state.status === 'loss') {
    if (state.quito) visitQuito(state.quito.room,state.quito.returnX,state.startScore);
    else if (state.mode==='story') startStoryRoom(state.storyIndex,state.startScore);
    else startMatch(state.startScore);
    return;
  }
  if (state.status === 'alert') advanceCampaign();
});
$('music-toggle').addEventListener('click', () => {
  musicEnabled = !musicEnabled;
  try { localStorage.setItem('plaza-music', musicEnabled ? 'on' : 'off'); } catch {}
  updateSoundSettings();
  syncMusic();
  tone('pick');
});
$('effects-toggle').addEventListener('click', () => {
  effectsEnabled = !effectsEnabled;
  try { localStorage.setItem('plaza-effects', effectsEnabled ? 'on' : 'off'); } catch {}
  updateSoundSettings();
  tone('pick');
});
for (const [trigger,dialogId] of [['help','controls-dialog'],['pause-controls','controls-dialog'],
  ['sound','sound-dialog'],['pause-sound','sound-dialog'],['credits','credits-dialog']]) {
  $(trigger).addEventListener('click',() => $(dialogId).showModal());
}
const adminForm = $('admin-form');
const adminPin = $('admin-pin');
const adminFeedback = $('admin-feedback');
$('credits-admin').addEventListener('click', () => {
  adminForm.reset();
  adminPin.removeAttribute('aria-invalid');
  adminFeedback.textContent = '';
  $('admin-dialog').showModal();
});
adminForm.addEventListener('submit', event => {
  event.preventDefault();
  if (adminPin.value !== '2026') {
    adminFeedback.textContent = 'PIN incorrecto.';
    adminPin.setAttribute('aria-invalid','true');
    adminPin.focus();
    adminPin.select();
    return;
  }
  collection.coins = new Set(coinIds);
  collection.boss = true;
  saveCollection();
  adminForm.reset();
  $('admin-dialog').close();
  $('credits-dialog').close();
  menu();
  $('title-duel').focus({preventScroll:true});
  tone('win');
});
for (const dialog of [$('controls-dialog'),$('sound-dialog'),$('credits-dialog'),$('quito-map-dialog'),$('quito-metro-dialog'),
  $('quito-office-dialog'),$('quito-activity-dialog'),$('duel-lock-dialog'),$('admin-dialog')]) {
  dialog.querySelector('[data-close]').addEventListener('click',() => dialog.close());
  dialog.addEventListener('click',event => { if (event.target === dialog) dialog.close(); });
}
$('title-art').style.backgroundImage = `url(${asset('title-plaza.webp')})`;
$('title-left-actor').src = sprites[0].src;
$('title-right-actor').src = sprites[1].src;
menu();
updateSoundSettings();
