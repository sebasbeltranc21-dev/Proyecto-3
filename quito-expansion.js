const quitoShiftSeconds = 105;
// Each room with an exterior view has artwork for the other hour.
const quitoLightFiles = {
  office:{night:'quito-luz-office-noche.webp'},
  patio:{day:'quito-luz-patio-dia.webp'},
  gabinete:{night:'quito-luz-gabinete-noche.webp'},
  salon:{night:'quito-luz-salon-noche.webp'},
  plaza:{day:'quito-luz-plaza-dia.webp'},
  garcia:{day:'quito-luz-garcia-dia.webp'},
  sanfrancisco:{day:'quito-san-francisco-dia.webp'},
  cuenca:{day:'quito-luz-cuenca-dia.webp',night:'quito-luz-cuenca-noche.webp'},
  alabado:{night:'quito-alabado-noche.webp'},
  'santa-clara':{night:'quito-santa-clara-noche.webp'},
  bulevar:{night:'quito-bulevar-noche.webp'},
  santo:{day:'quito-luz-santo-dia.webp'},
  ronda:{day:'quito-ronda-dia.webp'},
  pasaje:{day:'quito-luz-pasaje-dia.webp'},
  cafe:{day:'quito-luz-cafe-dia.webp',night:'quito-luz-cafe-noche.webp'},
  mercado:{night:'quito-luz-mercado-noche.webp'},
  taller:{night:'quito-luz-taller-noche.webp'},
  espejo:{day:'quito-luz-espejo-dia.webp',night:'quito-luz-espejo-noche.webp'},
  teatro:{day:'quito-luz-teatro-dia.webp',night:'quito-luz-teatro-noche.webp'},
  sanblas:{day:'quito-luz-sanblas-dia.webp',night:'quito-luz-sanblas-noche.webp'},
  basilica:{night:'quito-basilica-noche.webp'},
  panaderia:{night:'quito-luz-panaderia-noche.webp'},
  artesania:{night:'quito-luz-artesania-noche.webp'},
  alameda:{day:'quito-luz-alameda-dia.webp',night:'quito-luz-alameda-noche.webp'},
  magdalena:{night:'quito-magdalena-noche.webp'},
  'magdalena-plaza':{night:'quito-magdalena-plaza-noche.webp'},
  observatorio:{day:'quito-luz-observatorio-dia.webp'},
  ejido:{night:'quito-luz-ejido-noche.webp'},
  artistas:{night:'quito-luz-artistas-noche.webp'},
  arbolito:{night:'quito-asamblea-arbolito-noche.webp'},
  'asamblea-plaza':{night:'quito-asamblea-plaza-noche.webp'},
  'asamblea-transito':{day:'quito-asamblea-transito-dia.webp'},
  'asamblea-mejia':{day:'quito-asamblea-mejia-dia.webp',night:'quito-asamblea-mejia-noche.webp'},
  carolina:{night:'quito-luz-carolina-noche.webp'},
  jardin:{night:'quito-luz-jardin-noche.webp'},
  usfq:{night:'quito-luz-usfq-noche.webp'},
  'acceso-usfq':{night:'quito-luz-acceso-usfq-noche.webp'},
  campus:{night:'quito-cuadrangulo-noche.webp'},
};

const quitoNightRivals = {
  maribel:{ name:'Maribel', art:38, styleArt:27, color:'#de90cd', hp:24, title:'Asalto entre faroles', room:'teatro', x:780, seal:0,
    moves:[{reach:65,warning:.21,damage:12},{reach:126,warning:.35,damage:18,lunge:294}] },
  simon:{ name:'Simón', art:39, styleArt:33, color:'#83dcd2', hp:26, title:'Guardia de medianoche', room:'ronda', x:1120, seal:0,
    moves:[{reach:77,warning:.27,damage:12},{reach:139,warning:.42,damage:19,lunge:330}] },
  farolera:{ name:'La Farolera', art:40, styleArt:34, color:'#ffc680', hp:33, title:'Duelo de los balcones', room:'pasaje', x:307, seal:5,
    moves:[{reach:77,warning:.22,damage:15},{reach:141,warning:.35,damage:21,lunge:354},{reach:121,warning:.44,damage:24,impact:true}] },
  relojero:{ name:'El Relojero', art:41, styleArt:28, color:'#b9a5ff', hp:40, title:'El último toque', room:'gabinete', x:365, seal:8,
    moves:[{reach:86,warning:.21,damage:16},{reach:148,warning:.30,damage:23,lunge:395},{reach:132,warning:.41,damage:25,impact:true}] },
};

const quitoCorners = {
  balcony:{room:'garcia',x:936,title:'Balcón de las Siete Cruces', clue:'Un balcón discreto al final de García Moreno.'},
  mural:{room:'espejo',x:684,title:'Mural de Calle Espejo', clue:'Una firma escondida cerca de la Plaza del Teatro.'},
  garden:{room:'jardin',x:798,title:'Rincón de las orquídeas', clue:'Más allá de Lucía, al fondo del Jardín Botánico.'},
  'mural-pleno':{room:'asamblea-pleno',x:730,title:'Imagen de la Patria', clue:'Busca el mural en el Plenario Nela Martínez, en la Asamblea.'},
  zaguan:{room:'alabado',x:195,title:'Zaguán del Alabado', clue:'Examina el arco del patio de la Casa del Alabado.'},
  gargola:{room:'basilica',x:715,phase:'night',title:'Gárgola iluminada', clue:'De noche, sigue más allá del fotógrafo en la Basílica.'},
  'parque-magdalena':{room:'magdalena-plaza',x:740,title:'Parque de La Magdalena', clue:'Camina hasta el otro lado del parque, pasando al librero.'},
};
const quitoGames = {
  rhythm:{title:'Compás de La Ronda', room:'ronda', x:368, art:24, phase:'night', instruction:'Pulsa la flecha cuando su nota llegue a la línea dorada. Acierta 8 de 12.'},
  sky:{title:'Cartas del cielo', room:'observatorio', phase:'night', instruction:'Sigue la pista y marca las estrellas en orden. Visita los tres puntos del recorrido.'},
  agility:{title:'Vuelta al Cuadrángulo', room:'campus', x:368, phase:'day', instruction:'Recoge los cinco banderines en orden. Salta para alcanzar los que están arriba. Tienes 22 segundos.'},
  bakery:{title:'Hornada dorada', room:'panaderia', contact:'elisa', instruction:'Habla con Elisa y entra al obrador. Retira las bandejas cuando estén doradas.'},
};
const quitoSealArtIds = [
  'guitar','errand','balcony','mural','garden','mural-pleno','zaguan','gargola','parque-magdalena',
  'rhythm','sky','agility','sol','mateo','dario','elisa','tomas','maite',
  'julian','lucia','camila','maribel','simon','farolera','relojero','locked','passport',
];
const quitoSealArtColumns = 9;
const quitoSealArtRows = 3;
const quitoSealTile = 80;
const quitoSealArtIndex = new Map(quitoSealArtIds.map((id,index)=>[id,index]));
const quitoOutfits = {
  normal:{title:'Traje habitual', count:0},
  ronda:{title:'Traje de La Ronda', count:2, cloth:[[32,16,28],[121,44,65],[225,133,135]]},
  condor:{title:'Chaqueta del Cóndor', count:6, cloth:[[15,31,49],[27,102,133],[126,204,219]]},
};
const quitoClothingProfiles = {
  0:{range:[26,165], material:(r,g,b)=>b-r>=6 && r-g>=5 && b-g>=16},
  1:{range:[26,123], material:(r,g,b)=>r-g>=2 && r-g<=23 && b-g>=1 && b-g<=19 && r-b<=19 && b-r<=6},
  2:{range:[51,177], material:(r,g,b)=>g-r>=22 && b-r>=15 && g>=b-10},
  3:{range:[31,114], material:(r,g,b)=>r>=78 && r-g>=36 && r-b>=23 && g<=r*.54 && b>=g*.56},
  8:{range:[27,146], material:(r,g,b)=>b-r>=9 && b-g>=15},
  9:{range:[102,251], followJaw:true, material:(r,g,b)=>r>=108 && g>=101 && Math.max(r,g,b)-Math.min(r,g,b)<=36 && b>=g-4},
  10:{range:[31,157], material:(r,g,b)=>b-r>=-10 && r-g>=13 && b-g>=16},
  11:{range:[24,137], material:(r,g,b)=>r-g>=1 && r-g<=23 && g-b>=9 && g-b<=47 && g<=150},
};
const quitoOutfitCache = new WeakMap();
const quitoOfficeFiles = {
  board:{ file:'quito-oficina-tablero.webp', height:103 },
  music:{ file:'quito-oficina-tocadiscos.webp', height:110 },
  outfits:{ file:'quito-oficina-armario.webp', height:140 },
  shelf:{ file:'quito-oficina-vitrina.webp', height:63 },
  telescope:{ file:'quito-observatorio-telescopio.webp', height:80 },
};
const quitoRecords = [
  {key:'barranco',count:1}, {key:'rosalina',count:4}, {key:'casinoDelfino',count:7}, {key:'biancoHills',count:9},
];
const quitoLetters = [
  {from:'Sol',condition:()=>quitoProgress.guitar==='complete',text:'La guitarra volvió a sonar. Te dejo una púa para que recuerdes la serenata.'},
  {from:'Mateo',condition:()=>quitoProgress.errand==='delivered',text:'Gracias por recuperar el cajón. Cuando pases por el mercado, el primer café va por mi cuenta.'},
  {from:'Maite',condition:()=>quitoProgress.games.includes('sky'),text:'Guardé una copia de tu carta celeste. Mira qué lejos llegaste siguiendo unas pocas estrellas.'},
  {from:'Camila',condition:()=>quitoProgress.games.includes('agility'),text:'El cronómetro del Cuadrángulo te espera si quieres otra vuelta. Ahí va un banderín para el despacho.'},
  {from:'Los músicos de La Ronda',condition:()=>quitoProgress.games.includes('rhythm'),text:'Ya aprendiste nuestra entrada. La próxima vez arrancamos cuando tú marques el compás.'},
  {from:'Elisa',condition:()=>quitoProgress.games.includes('bakery'),text:'Los panes llegaron dorados a la vitrina. Te mando el sello de la hornada y un pan para el despacho.'},
  {from:'Inés',condition:()=>quitoProgress.wins.length>=3,text:'Llegaron saludos de varios barrios. Puse una copa en el despacho por tus primeros tres retos.'},
];

function readQuitoExtras(saved={}) {
  const validList = (list,table) => Array.isArray(list) ? [...new Set(list.filter(key=>Object.hasOwn(table,key)))] : [];
  const time = Number.isFinite(saved.time) ? Math.max(0,saved.time)%(quitoShiftSeconds*2) : 0;
  const skyStop = [0,1,2].includes(saved.skyStop) ? saved.skyStop : 0;
  const bakeryBest = Number.isInteger(saved.bakeryBest) && saved.bakeryBest>=0 && saved.bakeryBest<=bakeryTotal ? saved.bakeryBest : 0;
  return {time,skyStop,bakeryBest,corners:validList(saved.corners,quitoCorners),games:validList(saved.games,quitoGames),
    finaleInvited:saved.finaleInvited===true,finaleSeen:saved.finaleSeen===true,
    outfit:Object.hasOwn(quitoOutfits,saved.outfit) ? saved.outfit : 'normal'};
}

function quitoNight() {
  return quitoProgress.time>=quitoShiftSeconds;
}

function quitoSeals() {
  return [
    {id:'guitar', title:'Serenata de La Ronda', kind:'Encargo', room:'cafe', earned:quitoProgress.guitar==='complete'},
    {id:'errand', title:'Cajón de San Francisco', kind:'Encargo', room:'mercado', earned:quitoProgress.errand==='delivered'},
    ...Object.entries(quitoCorners).map(([id,item])=>({id,title:item.title,kind:'Rincón',room:item.room,earned:quitoProgress.corners.includes(id)})),
    ...Object.entries(quitoGames).map(([id,item])=>({id,title:item.title,kind:'Actividad',room:item.room,earned:quitoProgress.games.includes(id)})),
    ...Object.entries(quitoCast).filter(([,person])=>person.hp).map(([id,person])=>({
      id,title:person.title,kind:'Reto',room:person.room,requires:person.seal,earned:quitoProgress.wins.includes(id)})),
  ];
}

function quitoSealCount() {
  return quitoSeals().filter(seal=>seal.earned).length;
}

function canWaitInQuito() {
  return state?.status==='playing' && state.quito && !state.quito.challenge && !state.quito.trip &&
    !state.quito.agility && !shownDialog();
}

function updateQuitoHour() {
  const show = state?.quito && !state.quito.challenge && !state.quito.trip;
  const button = $('quito-hour');
  button.hidden = !show;
  if (!show) return;
  const night = quitoNight();
  const caption = `${night?'NOCHE':'DÍA'} · T`;
  if (button.textContent!==caption) {
    button.textContent = caption;
    button.dataset.night = String(night);
    button.setAttribute('aria-label',night?'Esperar al amanecer (T)':'Esperar al anochecer (T)');
  }
  button.title = night?'Esperar al amanecer':'Esperar al anochecer';
  button.disabled = Boolean(state.quito.agility);
}

function changeQuitoHour(time) {
  const priorHour = quitoNight();
  const priorArt = quitoAlternateBackdrop() ?? roomBackdrops.get(state.stage);
  quitoProgress.time = time;
  if (priorHour!==quitoNight() && priorArt?.complete && priorArt.naturalWidth) {
    state.quito.lightChange = {from:priorArt,at:state.clock};
  }
  quitoProgress.x = state.player.x;
  rememberQuito();
  updateQuitoTarget();
  updateQuitoHour();
  announce(quitoNight()?'ANOCHECE EN QUITO':'AMANECE EN QUITO',2.7);
  tone('phase');
}

function waitInQuito() {
  if (canWaitInQuito()) changeQuitoHour(quitoNight()?0:quitoShiftSeconds);
}

function advanceQuitoHour(dt) {
  if (!canWaitInQuito() || state.quito.encoreUntil) return;
  const before = quitoProgress.time;
  const next = (before+dt)%(quitoShiftSeconds*2);
  if ((next>=quitoShiftSeconds)!==(before>=quitoShiftSeconds)) {
    changeQuitoHour(next);
    return;
  }
  quitoProgress.time = next;
  if (Math.floor(before/10)!==Math.floor(next/10)) {
    quitoProgress.x = state.player.x;
    rememberQuito();
  }
}

function quitoPointAvailable(point) {
  return (!point.finale || quitoFinaleReady) && (!point.phase || (point.phase==='night')===quitoNight()) &&
    (point.skyStop===undefined || point.skyStop===quitoProgress.skyStop) &&
    (!point.seal || quitoSealCount()>=point.seal);
}

function addQuitoExpansionPoints(room,points) {
  if (room===quitoFinaleRoom) {
    points.push({x:825,reach:40,door:true,finale:true,label:'Entrar · '+quitoFinaleVenue,
      board:{lines:['CANDELA','DE LA RONDA'],style:'esmalte',ink:'#ffdfa7'},boardOffset:51,use:openQuitoFinale});
  }
  for (const [id,corner] of Object.entries(quitoCorners)) {
    if (corner.room===room && !quitoProgress.corners.includes(id)) {
      points.push({x:corner.x, corner:id, phase:corner.phase, reach:42, label:'Mirar el detalle',use:()=>findQuitoCorner(id)});
    }
  }
  for (const [id,game] of Object.entries(quitoGames)) {
    if (game.room!==room || game.contact) continue;
    if (id==='sky') {
      quitoCharts.forEach((chart,index)=>points.push({ x:chart.x,art:32,phase:game.phase,activity:id,skyStop:index,
        reach:46,label:`Carta ${index+1} · ${chart.stop}`,use:()=>openQuitoActivity(id) }));
    } else points.push({x:game.x,art:game.art,phase:game.phase,activity:id,reach:46,label:game.title,use:()=>openQuitoActivity(id)});
  }
  for (const [id,person] of Object.entries(quitoNightRivals)) {
    if (person.room===room) points.push({x:person.x,art:person.art,phase:'night',seal:person.seal,nightRival:id,
      reach:47,label:`Hablar con ${person.name}`,use:()=>talkQuito(id)});
  }
  if (room==='office') {
    for (const [section,x,label] of [['board',305,'Tablero y correspondencia'],['music',559,'Tocadiscos'],['outfits',812,'Armario']]) {
      points.push({x,office:section,reach:44,label,use:()=>openQuitoOffice(section)});
    }
  }
}

function findQuitoCorner(id) {
  if (quitoProgress.corners.includes(id)) return;
  quitoProgress.corners.push(id);
  quitoProgress.x = state.player.x;
  rememberQuito();
  state.quito.points = state.quito.points.filter(point=>point.corner!==id);
  updateQuitoTarget();
  announce(quitoCorners[id].title,3,id);
  tone('point');
}

function getQuitoObjective() {
  if (quitoFinaleReady) return quitoFinaleObjective();
  if (quitoProgress.guitar!=='complete') return guitarQuest[quitoProgress.guitar].objective;
  if (quitoProgress.errand!=='delivered') return 'Mateo busca ayuda con un cajón en el Mercado de San Francisco.';
  const next = Object.entries(quitoGames).find(([id])=>!quitoProgress.games.includes(id));
  if (next) {
    const [,game] = next;
    const hour = game.phase ? ` (${game.phase==='night'?'noche':'día'})` : '';
    return `${game.title} · ${quitoRooms[game.room].name}${hour}.`;
  }
  return 'Revisa el pasaporte para ver los rincones pendientes y los duelos nocturnos.';
}

function quitoRow(tag,text,className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function quitoSealArt(id, earned=true) {
  const mark = quitoRow('span','','quito-seal-art');
  const index = quitoSealArtIndex.get(id);
  mark.setAttribute('aria-hidden','true');
  mark.dataset.seal = id;
  mark.dataset.earned = String(earned);
  if (index!==undefined) {
    mark.style.backgroundPosition = `${(index%quitoSealArtColumns)*100/(quitoSealArtColumns-1)}% ${Math.floor(index/quitoSealArtColumns)*100/(quitoSealArtRows-1)}%`;
  }
  return mark;
}

function showQuitoSealResult(container,id) {
  const seal = id && quitoSeals().find(item=>item.id===id);
  container.hidden = !seal;
  container.replaceChildren();
  if (!seal) return;
  const copy = document.createElement('div');
  copy.append(quitoRow('small','SELLO OBTENIDO'),quitoRow('strong',seal.title));
  container.append(quitoSealArt(id),copy);
}

function drawQuitoSeal(id,x,y,size) {
  if (id==='bakery') {
    if (quitoBakerySeal.complete && quitoBakerySeal.naturalWidth) {
      ctx.drawImage(quitoBakerySeal,Math.round(x-size/2),Math.round(y-size/2),size,size);
    }
    return;
  }
  if (!quitoSealAtlas.complete || !quitoSealAtlas.naturalWidth) return;
  const index = quitoSealArtIndex.get(id);
  const col = index%quitoSealArtColumns;
  const row = Math.floor(index/quitoSealArtColumns);
  ctx.drawImage(quitoSealAtlas,col*quitoSealTile,row*quitoSealTile,quitoSealTile,quitoSealTile,
    Math.round(x-size/2),Math.round(y-size/2),size,size);
}

function showQuitoSeals() {
  const seals = quitoSeals();
  const count = seals.filter(seal=>seal.earned).length;
  $('quito-seal-count').textContent = `${count} / ${seals.length} sellos`;
  $('quito-pass-cover').replaceChildren(quitoSealArt('passport'));
  const progress = $('quito-seal-progress');
  progress.max = seals.length;
  progress.value = count;
  const list = $('quito-seals');
  list.replaceChildren(...seals.map(seal=>{
    const locked = !seal.earned && seal.requires>count;
    const row = quitoRow('li','',seal.earned?'earned':'');
    row.dataset.kind = seal.kind;
    const mark = quitoSealArt(locked?'locked':seal.id,seal.earned);
    const copy = document.createElement('div');
    const status = seal.earned ? 'Obtenido' : locked ? `Requiere ${seal.requires} sellos` : 'Pendiente';
    copy.append(quitoRow('strong',locked?'Duelo secreto':seal.title),quitoRow('small',`${seal.kind} · ${status}`));
    row.append(mark,copy);
    return row;
  }));
  $('quito-unlock-copy').textContent = 'Trajes con 2 y 6 sellos. Discos con 1, 4, 7 y 9. Duelos secretos con 5 y 8.';
  const mission = $('quito-finale-mission');
  mission.hidden = !quitoFinaleReady;
  mission.textContent = quitoProgress.finaleSeen
    ? 'VOLVER A CANDELA DE LA RONDA'
    : 'MISIÓN FINAL · '+quitoFinaleName.toUpperCase();
}

function openQuitoOffice(section) {
  if (!canWaitInQuito() || state.quito.room!=='office') return;
  clearInput();
  showQuitoOfficeSection(section);
  $('quito-office-dialog').showModal();
  $(`office-tab-${section}`).focus();
}

function showQuitoOfficeSection(section) {
  const content = $('quito-office-content');
  const count = quitoSealCount();
  content.textContent = '';
  for (const tab of ['board','music','outfits']) {
    $(`office-tab-${tab}`).setAttribute('aria-pressed',String(tab===section));
  }
  if (section==='board') {
    content.append(quitoRow('h3','Quién necesita ayuda'),quitoRow('p',getQuitoObjective()));
    if (!quitoProgress.games.includes('rhythm')) content.append(quitoRow('p','De noche, los músicos de La Ronda buscan a quien pueda marcarles el compás.'));
    if (!quitoProgress.games.includes('sky')) content.append(quitoRow('p','En el Observatorio guardan tres cartas para el recorrido nocturno.'));
    if (!quitoProgress.games.includes('agility')) content.append(quitoRow('p','De día puedes correr por banderines en el Cuadrángulo de la USFQ.'));
    if (!quitoProgress.games.includes('bakery')) content.append(quitoRow('p','Elisa necesita ayuda con los hornos de la panadería de San Blas.'));
    content.append(quitoRow('h3','Correspondencia'));
    const letters = quitoLetters.filter(letter=>letter.condition());
    if (!letters.length) content.append(quitoRow('p','El buzón está vacío.'));
    for (const letter of letters) {
      const card = quitoRow('article','','office-letter');
      card.append(quitoRow('strong',letter.from),quitoRow('p',letter.text));
      content.append(card);
    }
    const collection = quitoSeals().filter(seal=>seal.earned);
    if (collection.length) {
      const gallery = quitoRow('div','','office-seals');
      for (const seal of collection) {
        const entry = quitoRow('span','','office-seal');
        entry.title = seal.title;
        entry.setAttribute('role','img');
        entry.setAttribute('aria-label',seal.title);
        entry.append(quitoSealArt(seal.id));
        gallery.append(entry);
      }
      content.append(quitoRow('h3','Sellos del pasaporte'),gallery);
    }
    return;
  }
  function option(label,detail,isDisabled,isSelected,use) {
    const button = quitoRow('button',label,'menu-button office-option');
    button.type = 'button';
    button.disabled = isDisabled;
    button.setAttribute('aria-pressed',String(isSelected));
    button.append(quitoRow('small',detail));
    button.addEventListener('click',use);
    content.append(button);
  }
  if (section==='music') {
    const play = key => { state.quito.record = key; syncMusic(); showQuitoOfficeSection('music'); };
    content.append(quitoRow('h3','Discos del despacho'));
    option('Ambiente de la oficina','Pista habitual',false,!state.quito.record,()=>play(null));
    for (const {key,count:required} of quitoRecords) {
      option(soundtrack[key][1],count>=required?'Disponible':`${required} sellos`,count<required,state.quito.record===key,()=>play(key));
    }
  } else {
    content.append(quitoRow('h3','Trajes'));
    for (const [id,outfit] of Object.entries(quitoOutfits)) {
      option(outfit.title,count>=outfit.count?'Disponible':`${outfit.count} sellos`,count<outfit.count,quitoProgress.outfit===id,()=>{
        quitoProgress.outfit = id;
        rememberQuito();
        draw();
        showQuitoOfficeSection('outfits');
      });
    }
  }
}

const quitoRhythmPattern = [0,1,2,3,2,0,1,3,0,2,1,3];
const quitoRhythmStep = .54;
const quitoRhythmLead = 2.15;
const quitoStars = [[18,26],[48,17],[81,27],[29,58],[58,50],[78,66],[18,83],[62,87]];
const quitoCharts = [
  {name:'El Cóndor', stop:'Mirador', x:250, path:[0,1,2], hint:'Traza las alas de izquierda a derecha con las tres estrellas de arriba.'},
  {name:'La Cometa', stop:'Patio', x:430, path:[1,4,5,7], hint:'Parte de arriba al centro. Baja al centro, sigue a la estrella derecha y termina abajo a la derecha.'},
  {name:'El Caracol', stop:'Telescopio', x:762, path:[6,3,4,7], hint:'Parte de abajo a la izquierda, sube a la estrella izquierda del medio, cruza al centro y baja a la derecha.'},
];
const quitoPennants = [[248,0],[369,98],[523,67],[671,105],[798,0]];

function getQuitoActivityMessage(text) {
  $('quito-activity-message').textContent = text;
}

function openQuitoActivity(id) {
  if (!canWaitInQuito() || !Object.hasOwn(quitoGames,id) || quitoGames[id].contact) return;
  const game = quitoGames[id];
  if (state.quito.room!==game.room || !quitoPointAvailable(game)) return;
  clearInput();
  prepareQuitoActivity(id,game.instruction,'EMPEZAR');
  $('quito-activity-dialog').showModal();
  $('quito-activity-start').focus();
}

function prepareQuitoActivity(id,message,action) {
  state.quito.activity = { id,mode:'intro' };
  $('quito-activity-title').textContent = quitoGames[id].title;
  $('quito-activity-start').textContent = action;
  $('quito-activity-start').hidden = false;
  $('quito-rhythm').hidden = true;
  $('quito-sky').hidden = true;
  $('quito-activity-score').textContent = '';
  showQuitoSealResult($('quito-activity-seal'),null);
  getQuitoActivityMessage(message);
}

function startQuitoActivity() {
  const quito = state?.quito;
  const game = quito?.activity;
  if (!game || game.mode==='play') return;
  if (game.mode==='stop') {
    $('quito-activity-dialog').close();
    return;
  }
  if (game.id==='agility') {
    $('quito-activity-dialog').close();
    delete quito.activity;
    quito.agility = { time:22,index:0,returnX:state.player.x };
    Object.assign(state.player,{x:145,y:FLOOR,vx:0,vy:0,grounded:true,face:1});
    quito.target = null;
    clearInput();
    $('quito-interact').hidden = true;
    $('quito-agility-stop').hidden = false;
    $('quito-agility-stop').textContent = 'ABANDONAR · Q';
    $('quito-map').hidden = true;
    canvas.focus();
    updateQuitoHour();
    return;
  }
  game.mode = 'play';
  $('quito-activity-start').hidden = true;
  if (game.id==='rhythm') {
    Object.assign(game,{age:0,index:0,hits:0,beat:-1,notes:[]});
    for (let lane=0;lane<4;lane++) {
      const track = $(`quito-rhythm-track-${lane}`);
      track.textContent = '';
      quitoRhythmPattern.forEach((key,index)=>{
        if (key!==lane) return;
        const note = quitoRow('i','','rhythm-note');
        note.setAttribute('aria-hidden','true');
        track.append(note);
        game.notes[index] = note;
      });
    }
    $('quito-rhythm').hidden = false;
    $('quito-rhythm-key-0').focus();
    $('quito-activity-score').textContent = '0 / 12 · Aciertos';
    getQuitoActivityMessage('Prepárate. Escucha la entrada.');
    syncMusic();
    updateQuitoRhythm(0);
  } else {
    game.chart = quitoProgress.skyStop;
    game.trail = [];
    $('quito-sky').hidden = false;
    const field = $('quito-star-field');
    field.textContent = '';
    game.skyLinks = quitoRow('div','','sky-links');
    game.skyLinks.setAttribute('aria-hidden','true');
    field.append(game.skyLinks);
    game.stars = quitoStars.map(([x,y],index)=>{
      const button = quitoRow('button',String(index+1),'sky-star');
      button.type = 'button';
      button.setAttribute('aria-label',`Estrella ${index+1}`);
      button.style.setProperty('--star-x',`${x}%`);
      button.style.setProperty('--star-y',`${y}%`);
      button.addEventListener('click',()=>chooseQuitoStar(index));
      field.append(button);
      return button;
    });
    showQuitoChart();
    game.stars[0].focus();
  }
}

function quitoBeat(beat) {
  if (!musicEnabled || !soundUnlocked) return;
  try {
    audio ??= new AudioContext();
    const when = audio.currentTime;
    const melody = [392,440,523.25,440,329.63,392,493.88,392];
    const voices = [[melody[beat%melody.length],0,.035],[beat%4===0?130.81:196,.018,.024]];
    for (const [frequency,delay,volume] of voices) {
      const note = audio.createOscillator();
      const gain = audio.createGain();
      const start = when+delay;
      note.type = 'triangle';
      note.frequency.value = frequency;
      gain.gain.setValueAtTime(volume,start);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.29);
      note.connect(gain).connect(audio.destination);
      note.start(start);
      note.stop(start+.30);
    }
  } catch {}
}

function updateQuitoRhythm(dt) {
  const game = state?.quito?.activity;
  if (game?.id!=='rhythm' || game.mode!=='play' || document.hidden) return;
  game.age += dt;
  const beat = Math.floor((game.age+.01)/quitoRhythmStep);
  if (beat!==game.beat) {
    game.beat = beat;
    quitoBeat(beat);
  }
  if (game.age>quitoRhythmLead+game.index*quitoRhythmStep+.26) finishQuitoBeat(game,false,'SE PASÓ');
  if (game.mode!=='play') return;
  game.notes.forEach((note,index)=>{
    const distance = quitoRhythmLead+index*quitoRhythmStep-game.age;
    note.hidden = index<game.index || distance>1.28;
    if (!note.hidden) note.style.setProperty('top',`${Math.round(82-distance*58)}%`);
  });
}

function finishQuitoBeat(game,hit,message) {
  game.index++;
  if (hit) game.hits++;
  $('quito-activity-score').textContent = `${game.hits} / 12 · Aciertos`;
  getQuitoActivityMessage(message);
  if (hit) tone('point');
  if (game.index===quitoRhythmPattern.length) {
    finishQuitoActivity('rhythm',game.hits>=8,`${game.hits} de 12 notas acertadas.`);
  }
}

function pressQuitoRhythm(lane) {
  const game = state?.quito?.activity;
  if (game?.id!=='rhythm' || game.mode!=='play') return;
  const difference = game.age-(quitoRhythmLead+game.index*quitoRhythmStep);
  if (Math.abs(difference)>.26) return;
  const hit = quitoRhythmPattern[game.index]===lane;
  finishQuitoBeat(game,hit,hit?'¡A TIEMPO!':'OTRA FLECHA');
}

function showQuitoChart() {
  const game = state.quito.activity;
  const chart = quitoCharts[game.chart];
  $('quito-activity-score').textContent = `Figura ${game.chart+1} / ${quitoCharts.length} · ${chart.name}`;
  getQuitoActivityMessage(chart.hint);
  game.stars.forEach((star,index)=>star.setAttribute('aria-pressed',String(game.trail.includes(index))));
  game.skyLinks.textContent = '';
  for (let i=1;i<game.trail.length;i++) {
    const [a,b] = quitoStars[game.trail[i-1]];
    const [c,d] = quitoStars[game.trail[i]];
    const line = quitoRow('i','','sky-link');
    line.style.setProperty('left',`${a}%`);
    line.style.setProperty('top',`${b}%`);
    line.style.setProperty('width',`${Math.hypot(c-a,(d-b)/2)}%`);
    line.style.setProperty('transform',`rotate(${Math.atan2((d-b)/2,c-a)}rad)`);
    game.skyLinks.append(line);
  }
}

function chooseQuitoStar(index) {
  const game = state?.quito?.activity;
  if (game?.id!=='sky' || game.mode!=='play' || game.trail.includes(index)) return;
  const chart = quitoCharts[game.chart];
  if (index!==chart.path[game.trail.length]) {
    game.trail = [];
    showQuitoChart();
    getQuitoActivityMessage(`Prueba otra vez. ${chart.hint}`);
    return;
  }
  game.trail.push(index);
  tone('point');
  if (game.trail.length===chart.path.length) {
    const next = game.chart+1;
    quitoProgress.skyStop = next%quitoCharts.length;
    quitoProgress.x = state.player.x;
    rememberQuito();
    if (next===quitoCharts.length) {
      finishQuitoActivity('sky',true,'Cartas del cielo completadas. Maite deja una copia en tu oficina.');
      return;
    }
    game.mode = 'stop';
    getQuitoActivityMessage(`Figura completa. Camina hacia la derecha hasta el siguiente punto: ${quitoCharts[next].stop}.`);
    $('quito-activity-start').textContent = 'SEGUIR RECORRIDO';
    $('quito-activity-start').hidden = false;
    $('quito-activity-start').focus();
    return;
  }
  showQuitoChart();
}

function updateQuitoAgility(dt) {
  const { quito,player } = state;
  const game = quito.agility;
  game.time-=dt;
  const [x,rise] = quitoPennants[game.index];
  if (game.time<=0) {
    endQuitoAgility(false,'Se acabó el tiempo. Puedes volver a intentarlo.');
  } else if (Math.abs(player.x-x)<27 && Math.abs(player.y-(FLOOR-rise))<35) {
    game.index++;
    tone('point');
    if (game.index===quitoPennants.length) endQuitoAgility(true,`Cinco banderines en ${(22-game.time).toFixed(1)} segundos.`);
  }
}

function endQuitoAgility(success,message) {
  const game = state?.quito?.agility;
  if (!game) return;
  delete state.quito.agility;
  Object.assign(state.player,{x:game.returnX,y:FLOOR,vx:0,vy:0,grounded:true});
  clearInput();
  $('quito-agility-stop').hidden = true;
  $('quito-map').hidden = false;
  updateQuitoHour();
  updateQuitoTarget();
  if (message) finishQuitoActivity('agility',success,message);
}

function finishQuitoActivity(id,success,message) {
  const first = success && !quitoProgress.games.includes(id);
  if (first) {
    quitoProgress.games.push(id);
    quitoProgress.x = state.player.x;
    rememberQuito();
    tone('win');
  }
  prepareQuitoActivity(id,message,id==='sky'?'TERMINAR':success?'REPETIR':'REINTENTAR');
  if (first) showQuitoSealResult($('quito-activity-seal'),id);
  if (id==='sky') state.quito.activity.mode = 'stop';
  if (shownDialog()!==$('quito-activity-dialog')) $('quito-activity-dialog').showModal();
  $('quito-activity-start').focus();
  syncMusic();
}

function bindQuitoExpansion() {
  document.documentElement.style.setProperty('--quito-seal-sheet',`url("${asset('quito-sellos.webp')}")`);
  $('quito-hour').addEventListener('click',()=>{
    waitInQuito();
    if (state?.status==='playing') canvas.focus();
  });
  $('quito-agility-stop').addEventListener('click',()=>{endQuitoAgility(false); canvas.focus();});
  for (const section of ['board','music','outfits']) {
    $(`office-tab-${section}`).addEventListener('click',()=>showQuitoOfficeSection(section));
  }
  $('quito-activity-start').addEventListener('click',startQuitoActivity);
  const codes = ['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'];
  codes.forEach((_,i)=>$(`quito-rhythm-key-${i}`).addEventListener('click',()=>pressQuitoRhythm(i)));
  $('quito-activity-dialog').addEventListener('keydown',event=>{
    const lane = codes.indexOf(event.code);
    if (lane<0 || state?.quito?.activity?.id!=='rhythm' || state.quito.activity.mode!=='play') return;
    event.preventDefault();
    if (!event.repeat) pressQuitoRhythm(lane);
  });
  $('quito-activity-dialog').addEventListener('close',()=>{
    if (!state?.quito?.activity) return;
    delete state.quito.activity;
    if (!state.quito.agility) updateQuitoTarget();
    canvas.focus();
    syncMusic();
  });
  $('quito-office-dialog').addEventListener('close',()=>{if (state?.quito) canvas.focus();});
}

function quitoAlternateBackdrop() {
  return quitoLighting[state.quito.room]?.[quitoNight()?'night':'day'] ?? null;
}

function drawQuitoExtraPerson(art,x,{filter='none',guitar=false,gesture=true}={}) {
  const sheet = motionSheets[art];
  if (!sheet?.complete || !sheet.naturalWidth) return;
  const age = state.quito.talk?.age ?? state.clock;
  const tick = Math.floor(age*5+x*.02);
  const beat = tick%7;
  const pose = motionReduced ? motion.idle : gesture && beat<2 ? motion.gesture : beat<4 ? motion.alert : motion.idle;
  drawContactShadow(x,FLOOR,36,6,.46);
  ctx.save();
  ctx.translate(x,FLOOR);
  ctx.scale(Math.sign(state.player.x-x)||-1,1);
  ctx.filter = filter;
  drawPose(sheet,pose,0,0,1,motionReduced?1:1+Math.sin(age*5)*.021,.48);
  ctx.filter = 'none';
  if (guitar) drawQuitoGuitar(3,-38+tick%2);
  ctx.restore();
}

function drawQuitoExtraPoint(point,active) {
  const { x } = point;
  if (point.corner) {
    const y = FLOOR-39-(motionReduced?0:Math.floor(state.clock*4)%3);
    ctx.save();
    ctx.globalAlpha = active ? 1 : .76;
    drawQuitoSeal(point.corner,x,y,active?26:19);
    ctx.restore();
    return;
  }
  if (point.office) {
    drawQuitoOfficeProp(x,point.office,active);
    return;
  }
  if (point.art) drawQuitoExtraPerson(point.art,x,{guitar:point.activity==='rhythm',gesture:!point.nightRival});
  if (point.activity==='rhythm') {
    drawQuitoExtraPerson(33,x+61,{filter:'hue-rotate(16deg)'});
    drawSerenadeNotes(x+26,FLOOR-118,state.clock);
  }
  if (point.activity==='sky') {
    drawQuitoFurnitureAsset('telescope',x+47,FLOOR-9);
  }
  if (point.nightRival || point.activity) {
    const caption = point.nightRival ? (point.seal?'DUELO SECRETO':'RETO NOCTURNO') :
      {rhythm:'RITMO',sky:'CARTAS DEL CIELO',agility:'AGILIDAD'}[point.activity];
    const half = caption.length*3+16;
    const y = FLOOR-(point.art?143:28);
    rect(x-half,y-9,half*2,19,'#20182de5');
    rect(x-half,y+9,half*2,2,active?'#ffd886':'#987273');
    drawQuitoSeal(point.nightRival ?? point.activity,x-half+11,y,17);
    label(caption,x+9,y,active?'#ffe8a3':'#e2c9e7',11);
  }
}

function drawQuitoOfficeProp(x,section,active) {
  const ground = FLOOR-11;
  const y = ground-quitoOfficeFiles[section].height;
  drawQuitoFurnitureAsset(section,x,ground);
  if (active) {
    rect(x-2,y-11,4,8,'#fddb91');
    rect(x-4,y-9,8,4,'#fddb91');
  }
  if (section==='music' && state.quito.record) drawSerenadeNotes(x,y-14,state.clock);
}

function drawQuitoFurnitureAsset(id,x,ground) {
  const art = quitoOfficeArt[id];
  if (!art?.complete || !art.naturalWidth) return;
  const {height} = quitoOfficeFiles[id];
  const width = Math.round(height*art.naturalWidth/art.naturalHeight);
  drawContactShadow(x,ground,width*.91,Math.max(5,Math.round(width*.12)),.43);
  ctx.drawImage(art,Math.round(x-width/2),ground-height,width,height);
}

function drawQuitoOfficeSouvenirs() {
  const items = [
    [quitoProgress.guitar==='complete','guitar'],
    [quitoProgress.errand==='delivered','errand'],
    [quitoProgress.games.includes('sky'),'sky'],
    [quitoProgress.games.includes('agility'),'agility'],
    [quitoProgress.games.includes('bakery'),'bakery'],
    [quitoProgress.wins.length>=3,'passport'],
  ];
  const ground = FLOOR-11;
  drawQuitoFurnitureAsset('shelf',420,ground);
  const y = ground-quitoOfficeFiles.shelf.height-7;
  items.forEach(([earned,id],i)=>{
    if (earned) drawQuitoSeal(id,380+i*17,y,18);
  });
}

function drawQuitoAgility() {
  const game = state.quito.agility;
  quitoPennants.forEach(([x,rise],index)=>{
    if (index<game.index) return;
    const y = FLOOR-rise-25;
    const ink = index===game.index?'#ffd588':'#9a83ad';
    rect(x-6,y-14,4,26,'#382743');
    rect(x-4,y-14,20,4,ink);
    rect(x-4,y-10,16,4,ink);
    rect(x-4,y-6,10,4,ink);
    if (index===game.index) drawGuitarMarker(x+3,y-31);
  });
}

function quitoSkinColor(r,g,b) {
  return r>136 && g>70 && r-g>23 && r-g<110 && g-b>12 && g-b<84;
}

function findQuitoFace(data,width,frameX,frameY) {
  const regionWidth = 256;
  const regionHeight = 154;
  const visited = new Uint8Array(regionWidth*regionHeight);
  const queue = new Uint16Array(visited.length);
  let write = 0;
  let best = null;
  function enqueue(index) {
    if (visited[index]) return;
    visited[index] = 1;
    const pixel = ((frameY+Math.floor(index/regionWidth))*width+frameX+index%regionWidth)*4;
    const r = data[pixel], g = data[pixel+1], b = data[pixel+2];
    if (data[pixel+3]>230 && quitoSkinColor(r,g,b)) queue[write++] = index;
  }
  for (let start=0;start<visited.length;start++) {
    if (visited[start]) continue;
    let read = 0;
    write = 0;
    enqueue(start);
    if (!write) continue;
    let left = regionWidth, right = 0, top = regionHeight, bottom = 0;
    while (read<write) {
      const index = queue[read++];
      const x = index%regionWidth, y = Math.floor(index/regionWidth);
      left = Math.min(left,x); right = Math.max(right,x);
      top = Math.min(top,y); bottom = Math.max(bottom,y);
      if (x>0) enqueue(index-1);
      if (x+1<regionWidth) enqueue(index+1);
      if (y>0) enqueue(index-regionWidth);
      if (y+1<regionHeight) enqueue(index+regionWidth);
    }
    if (right-left>19 && top<115 && (!best || write>best.size)) {
      const jaw = new Uint8Array(regionWidth);
      for (let i=0;i<write;i++) {
        const x = queue[i]%regionWidth, y = Math.floor(queue[i]/regionWidth);
        for (let column=Math.max(0,x-3);column<=Math.min(regionWidth-1,x+3);column++) jaw[column] = Math.max(jaw[column],y);
      }
      best = {left,right,top,bottom,size:write,jaw};
    }
  }
  return best;
}

function quitoHeadPixel(face,profile,x,y) {
  if (!face || y>face.bottom+1) return false;
  // The linen shirt reaches the shoulders next to the chin and needs its own boundary.
  if (profile.followJaw) return y<=face.jaw[x]+1;
  return x>=face.left-24 && x<=face.right+20;
}

function recolorQuitoFabric(data,width,height,profile,cloth) {
  const [lo,hi] = profile.range;
  for (let frameY=0;frameY<height;frameY+=240) {
    for (let frameX=0;frameX<width;frameX+=256) {
      // The largest connected skin region locates the face even when an attack changes the pose.
      const face = findQuitoFace(data,width,frameX,frameY);
      for (let y=0;y<240;y++) {
        if (y<(face ? face.top-1 : 118)) continue;
        let pixel = ((frameY+y)*width+frameX)*4;
        for (let x=0;x<256;x++,pixel+=4) {
          if (data[pixel+3]<231 || quitoHeadPixel(face,profile,x,y)) continue;
          const r = data[pixel], g = data[pixel+1], b = data[pixel+2];
          if (quitoSkinColor(r,g,b)) continue;
          const value = r*.26+g*.57+b*.17;
          if (value<lo || !profile.material(r,g,b)) continue;
          const shade = Math.min(1,(value-lo)/(hi-lo))*2;
          const from = Math.min(1,Math.floor(shade));
          const fraction = shade-from;
          for (let channel=0;channel<3;channel++) {
            data[pixel+channel] = cloth[from][channel]+(cloth[from+1][channel]-cloth[from][channel])*fraction;
          }
        }
      }
    }
  }
}

function quitoOutfitSheet(source) {
  if (!state.quito || quitoProgress.outfit==='normal' || !source.complete ||
      source.naturalWidth!==1024 || source.naturalHeight%240) return source;
  const profile = quitoClothingProfiles[state.character.art];
  if (!profile) return source;
  let variants = quitoOutfitCache.get(source);
  if (!variants) {
    variants = new Map();
    quitoOutfitCache.set(source,variants);
  }
  const outfit = quitoProgress.outfit;
  if (variants.has(outfit)) return variants.get(outfit);
  const sheet = document.createElement('canvas');
  sheet.width = source.naturalWidth;
  sheet.height = source.naturalHeight;
  const art = sheet.getContext('2d');
  if (!art) return source;
  art.drawImage(source,0,0);
  const pixels = art.getImageData(0,0,sheet.width,sheet.height);
  if (!pixels?.data) return source;
  recolorQuitoFabric(pixels.data,sheet.width,sheet.height,profile,quitoOutfits[outfit].cloth);
  art.putImageData(pixels,0,0);
  variants.set(outfit,sheet);
  return sheet;
}
