const quitoAtlasZones = {
  'Centro Histórico':['plaza','garcia','sanfrancisco','cuenca','alabado','mercado','santa-clara','bulevar',
    'santo','taller','ronda','pasaje','cafe','espejo','artesania','teatro','sanblas','panaderia','basilica'],
  Carondelet:['patio','office','gabinete','salon'],
  'La Alameda':['alameda','observatorio'],
  Asamblea:['ejido','artistas','arbolito','asamblea-plaza','asamblea-vestibulo','asamblea-transito','asamblea-mejia','asamblea-pleno','asamblea-archivo'],
  'La Magdalena':['magdalena','magdalena-plaza'],
  'La Carolina':['carolina','jardin'],
  USFQ:['usfq','acceso-usfq','campus'],
};

const quitoAtlasNotes = {
  plaza:'El palacio queda frente a la plaza. Busca el letrero azul a la izquierda para entrar a Calle Espejo.',
  garcia:'Esta calle une la Plaza Grande con San Francisco. Cerca del final hay un balcón por descubrir.',
  sanfrancisco:'Desde la plaza puedes tomar el Metro o entrar a Calle Cuenca de camino al mercado.',
  cuenca:'Por esta calle puedes visitar el Alabado y el Mercado de San Francisco, o seguir hacia Santa Clara.',
  alabado:'Un patio colonial con cerámica precolombina. Amalia te cuenta sobre la bóveda del zaguán.',
  mercado:'Mateo está entre los puestos. Habla con él para empezar el encargo del cajón.',
  'santa-clara':'Rosa conoce el camino entre Calle Cuenca y el Bulevar 24 de Mayo.',
  bulevar:'Por la galería subterránea puedes llegar al andén de San Francisco. En superficie, el bulevar conecta con La Ronda.',
  santo:'En la plaza encuentras la entrada al taller de boxeo de Darío.',
  taller:'Darío te propone un asalto de práctica. Aquí puedes entrenar cómo esquivar una embestida.',
  ronda:'Cuando anochece, busca a los músicos para jugar al ritmo. El pasaje lleva al café.',
  pasaje:'El café queda en el centro del pasaje. Por el borde derecho llegas al Bulevar 24 de Mayo.',
  cafe:'Sol atiende el café y necesita encontrar su guitarra antes de la serenata.',
  espejo:'Las placas marcan el camino entre Plaza Grande y el Teatro. Puedes entrar a la tienda de artesanías.',
  artesania:'Tomás trabaja aquí y conoce una pista sobre la guitarra de Sol.',
  teatro:'Nora te orienta hacia San Blas. De noche puedes retar a Maribel.',
  sanblas:'Desde la plaza puedes ir a la panadería o subir hacia la Basílica.',
  panaderia:'Elisa te invita a probar tus reflejos mientras se enfría el pan.',
  basilica:'Bruno fotografía las torres. Con la iluminación nocturna se distingue una gárgola que da un sello.',
  patio:'Desde el patio se entra al despacho, al Gabinete Manuela Sáenz y al Salón Amarillo.',
  office:'Consulta el tablero, lee tus cartas o revisa los discos y trajes que has desbloqueado.',
  gabinete:'Clara te orienta por los salones de Carondelet.',
  salon:'Acércate a la galería para leer sobre los retratos presidenciales.',
  alameda:'El parque conecta el Metro, el Observatorio y el camino a la Basílica.',
  observatorio:'Habla con Maite. Cuando anochece aparecen las cartas del cielo.',
  ejido:'Sigue hacia El Arbolito para visitar la Asamblea o entra al Paseo de los Artistas.',
  artistas:'Julián pinta en el paseo y te propone una ronda de práctica.',
  arbolito:'La senda une El Ejido con la Plaza Juan Montalvo, frente a la Asamblea.',
  'asamblea-plaza':'Aquí se ve el relieve de la fachada. Acércate al Palacio Legislativo para entrar.',
  'asamblea-vestibulo':'Valentina te explica cómo llegar al Archivo-Biblioteca y a los salones.',
  'asamblea-transito':'Lee la placa sobre Tránsito Amaguaña antes de continuar al siguiente salón.',
  'asamblea-mejia':'Examina la ficha del mural de cobre o continúa hacia el Pleno.',
  'asamblea-pleno':'Observa Imagen de la Patria, el mural que se ve detrás del Pleno.',
  'asamblea-archivo':'Aurelio custodia las actas y publicaciones del Palacio Legislativo.',
  magdalena:'Saliendo del Metro, toma el camino a la derecha para ir al parque.',
  'magdalena-plaza':'Visita a Martín frente a la iglesia y busca un sello al otro lado del parque.',
  carolina:'Desde el parque puedes tomar el Metro o seguir hacia el Jardín Botánico.',
  jardin:'Habla con Lucía o busca el rincón de las orquídeas al fondo.',
  usfq:'El acceso por Diego de Robles lleva al campus. La conexión en Metro es ficticia.',
  'acceso-usfq':'El sendero peatonal conecta la entrada de Diego de Robles con el Cuadrángulo.',
  campus:'Además del reto de Camila, durante el día puedes correr la prueba de banderines.',
  'pasaje-24':'Esta galería conecta el andén de San Francisco con el Bulevar 24 de Mayo.',
};

const quitoActivityTypes = {encargos:'Encargos', minijuegos:'Minijuegos', rincones:'Rincones', retos:'Retos'};
let quitoAtlasPlace;
let quitoAtlasZone;
let quitoAtlasActivity = 'encargos';

function quitoAtlasRegions() {
  return {...quitoAtlasZones, Metro:[...Object.keys(metroStationRooms),'pasaje-24']};
}

function quitoAtlasZoneFor(id) {
  return Object.entries(quitoAtlasRegions()).find(([,rooms])=>rooms.includes(id))?.[0];
}

function quitoAtlasPhoto(id) {
  const room = quitoRooms[id];
  const phase = quitoNight() ? 'night' : 'day';
  return asset(quitoLightFiles[room.station?'metro':id]?.[phase] ?? room.backdrop);
}

function quitoAtlasImage(id, eager=false) {
  const image = new Image();
  image.alt = '';
  image.decoding = 'async';
  image.loading = eager ? 'eager' : 'lazy';
  image.src = quitoAtlasPhoto(id);
  return image;
}

function quitoAtlasButton(text, className) {
  const button = quitoRow('button',text,className);
  button.type = 'button';
  return button;
}

function quitoAtlasFilters(container, options, active, select) {
  container.replaceChildren(...options.map(([id,name])=>{
    const button = quitoAtlasButton(name);
    button.setAttribute('aria-pressed',String(id===active));
    button.addEventListener('click',()=>{
      for (const filter of container.children) filter.setAttribute('aria-pressed',String(filter===button));
      select(id);
    });
    return button;
  }));
}

function quitoAtlasTab(id) {
  for (const button of $('quito-map-dialog').querySelectorAll('[data-atlas-tab]')) {
    const selected = button.dataset.atlasTab===id;
    button.setAttribute('aria-pressed',String(selected));
    $(button.getAttribute('aria-controls')).hidden = !selected;
  }
}

function quitoAtlasConnections(from) {
  const room = quitoRooms[from];
  const exits = Object.entries(room.exits ?? {}).map(([direction,[to]])=>({to,direction}));
  const doors = room.doors.map(([x,to,,width])=>({to,direction:'door',x,width}));
  const trains = room.boarding ? Object.keys(metroStationRooms)
    .filter(to=>to!==from).map(to=>({to,direction:'metro',x:room.boarding,width:174})) : [];
  return [...exits,...doors,...trains];
}

function quitoAtlasRoute(start, goal) {
  const next = [start];
  const previous = new Map([[start,null]]);
  for (let i=0;i<next.length && !previous.has(goal);i++) {
    for (const step of quitoAtlasConnections(next[i])) {
      if (previous.has(step.to)) continue;
      previous.set(step.to,{...step,from:next[i]});
      next.push(step.to);
    }
  }
  const route = [];
  for (let step=previous.get(goal);step;step=previous.get(step.from)) route.push(step);
  return route.reverse();
}

function quitoAtlasDirection(step, first=false) {
  const side = {left:'Izquierda',right:'Derecha'}[step.direction];
  if (side) return `Cruza por el borde ${side.toLowerCase()}`;
  const command = step.direction==='metro' ? 'Pulsa E junto al tren y elige la parada' :
    step.from==='metro-sanfrancisco' && step.to==='pasaje-24' ? 'Pulsa E en la salida 24 de Mayo' :
    step.to==='pasaje-24' || quitoRooms[step.to].station ? 'Entra al Metro con E' : 'Pulsa E en el acceso';
  if (!first || Math.abs(step.x-state.player.x)<=step.width/2) return command;
  return `Ve a la ${step.x<state.player.x?'izquierda':'derecha'} · ${command}`;
}

function quitoAtlasRouteStep(step, first) {
  const listItem = document.createElement('li');
  listItem.append(quitoRow('strong',quitoRooms[step.to].name),quitoRow('span',quitoAtlasDirection(step,first)));
  return listItem;
}

function quitoAtlasDetail() {
  const id = quitoAtlasPlace;
  const room = quitoRooms[id];
  const current = state.quito.room;
  const panel = $('quito-atlas-detail');
  const back = quitoAtlasButton('‹ LUGARES','quito-atlas-detail-back');
  back.addEventListener('click',()=>{
    $('atlas-lugares').dataset.detail = 'false';
    $('quito-atlas-places').querySelector('[aria-pressed=true]')?.focus();
  });
  const visual = quitoRow('div','', 'quito-atlas-hero');
  const story = quitoRow('div','','quito-atlas-story');
  const caption = quitoRow('div','','quito-atlas-caption');
  const heading = quitoRow('h3',room.name);
  heading.id = 'quito-atlas-place-name';
  const status = id===current ? 'ESTÁS AQUÍ' : quitoProgress.visited.includes(id) ? 'VISITADO' : 'POR VISITAR';
  caption.append(quitoRow('span',status,'quito-atlas-status'),heading);
  visual.append(quitoAtlasImage(id,true),caption);
  const note = room.station ? (metroStops[room.station].fictional ? 'Ruta ficticia al campus de la USFQ.' :
    'Acércate al tren para elegir destino o busca el letrero de salida para volver a la calle.') : quitoAtlasNotes[id];
  story.append(quitoRow('p',note));
  if (quitoFinaleReady && id===quitoFinaleRoom) {
    story.append(quitoRow('h4',quitoFinaleName),quitoRow('p',quitoFinaleObjective()));
  }

  const route = quitoAtlasRoute(current,id);
  if (route.length) {
    const steps = quitoRow('ol','','quito-atlas-steps');
    steps.append(...route.slice(0,2).map((step,index)=>quitoAtlasRouteStep(step,index===0)));
    story.append(quitoRow('h4','CÓMO LLEGAR'),steps);
    if (route.length>2) {
      const extra = document.createElement('details');
      const remainder = quitoRow('ol','','quito-atlas-steps');
      remainder.start = 3;
      remainder.append(...route.slice(2).map(step=>quitoAtlasRouteStep(step,false)));
      extra.append(quitoRow('summary',`Ver los ${route.length} pasos`),remainder);
      story.append(extra);
    }
  }
  const collection = quitoSeals();
  const count = collection.filter(seal=>seal.earned).length;
  const localSeals = collection.filter(seal=>(seal.room===id || seal.id===room.local?.[0]) &&
    (seal.earned || !(seal.requires>count)));
  if (localSeals.length) {
    const seals = quitoRow('ul','','quito-atlas-place-seals');
    for (const seal of localSeals) {
      const entry = document.createElement('li');
      const copy = document.createElement('div');
      copy.append(quitoRow('strong',seal.title),quitoRow('small',seal.earned?'Obtenido':'Pendiente'));
      entry.append(quitoSealArt(seal.id,seal.earned),copy);
      seals.append(entry);
    }
    story.append(quitoRow('h4','SELLOS DEL LUGAR'),seals);
  }
  const walk = quitoAtlasConnections(id).filter(step=>step.direction!=='metro');
  if (walk.length) {
    const links = quitoRow('div','','quito-atlas-filters');
    for (const {to} of walk) {
      const button = quitoAtlasButton(quitoRooms[to].name);
      button.addEventListener('click',()=>selectQuitoAtlasPlace(to,true));
      links.append(button);
    }
    story.append(quitoRow('h4','CONEXIONES'),links);
  }
  panel.replaceChildren(back,visual,story);
  panel.scrollTop = 0;
}

function quitoAtlasPlaces() {
  const rooms = quitoAtlasRegions()[quitoAtlasZone];
  const current = state.quito.room;
  const ordered = rooms.includes(current) ? [current,...rooms.filter(id=>id!==current)] : rooms;
  const grid = $('quito-atlas-places');
  grid.replaceChildren(...ordered.map((id,index)=>{
    const button = quitoAtlasButton('','quito-atlas-card');
    button.dataset.room = id;
    button.setAttribute('aria-pressed',String(id===quitoAtlasPlace));
    const title = quitoRow('strong',quitoRooms[id].name);
    const status = id===current ? 'ESTÁS AQUÍ' : quitoProgress.visited.includes(id) ? 'VISITADO' : '';
    button.append(quitoAtlasImage(id,index<8),title);
    if (status) button.append(quitoRow('small',status,'quito-atlas-card-status'));
    button.addEventListener('click',()=>selectQuitoAtlasPlace(id));
    return button;
  }));
}

function selectQuitoAtlasPlace(id, fromLink=false) {
  quitoAtlasPlace = id;
  const zone = quitoAtlasZoneFor(id);
  if (zone!==quitoAtlasZone) {
    quitoAtlasZone = zone;
    quitoAtlasZonesView();
  } else {
    for (const card of $('quito-atlas-places').children) {
      card.setAttribute('aria-pressed',String(card.dataset.room===id));
    }
  }
  quitoAtlasTab('lugares');
  quitoAtlasDetail();
  $('atlas-lugares').dataset.detail = 'true';
  const compact = window.matchMedia('(max-width: 700px)').matches;
  if (fromLink || compact) {
    const detail = $('quito-atlas-detail');
    detail.focus({preventScroll:true});
  }
}

function quitoAtlasZonesView() {
  quitoAtlasFilters($('quito-atlas-zones'),Object.keys(quitoAtlasRegions()).map(name=>[name,name]),quitoAtlasZone,zone=>{
    quitoAtlasZone = zone;
    quitoAtlasPlace = quitoAtlasRegions()[zone][0];
    quitoAtlasPlaces();
    quitoAtlasDetail();
  });
  quitoAtlasPlaces();
}

function quitoAtlasMissions(type) {
  const hour = phase=>({day:'De día',night:'De noche'}[phase] ?? 'En cualquier horario');
  const group = {
    encargos:()=>{
      const guitar = quitoProgress.guitar;
      const pickup = quitoProgress.errand;
      return [
        {id:'guitar',title:'La guitarra de La Ronda',room:{new:'cafe',market:'mercado',craft:'artesania',pickup:'pasaje',return:'cafe',complete:'cafe'}[guitar],
          note:guitarQuest[guitar].objective,status:guitar==='complete'?'Completado':'Encargo'},
        {id:'errand',title:'El cajón de San Francisco',room:pickup==='asked'?'sanfrancisco':'mercado',
          note:{new:'Habla con Mateo en el mercado.',asked:'Busca el cajón encima de las cajas en la Plaza de San Francisco.',
            found:'Devuelve el cajón a Mateo en el mercado.',delivered:'El cajón volvió a manos de Mateo.'}[pickup],
          status:pickup==='delivered'?'Completado':'Encargo'},
        ...(quitoFinaleReady ? [{id:'passport',title:quitoFinaleName,room:quitoFinaleRoom,note:quitoFinaleObjective(),
          status:quitoProgress.finaleSeen?'Completado':'Misión final'}] : []),
      ];
    },
    minijuegos:()=>Object.entries(quitoGames).map(([id,item])=>({id,title:item.title,room:item.room,note:item.instruction,
      status:quitoProgress.games.includes(id)?'Completado':hour(item.phase)})),
    rincones:()=>Object.entries(quitoCorners).map(([id,item])=>({id,title:item.title,room:item.room,note:item.clue,
      status:quitoProgress.corners.includes(id)?'Sello obtenido':hour(item.phase)})),
    retos:()=>{
      const count = quitoSealCount();
      return Object.entries(quitoCast).filter(([,person])=>person.hp).map(([id,person])=>{
        if (person.seal>count && !quitoProgress.wins.includes(id)) return {id:'locked',title:'Duelo secreto',status:`Se desbloquea con ${person.seal} sellos`};
        const room = person.room ?? Object.keys(quitoRooms).find(key=>quitoRooms[key].local?.[0]===id);
        const status = quitoProgress.wins.includes(id) ? 'Superado' : person.room ? 'De noche' :
          id==='mateo' && quitoProgress.errand!=='delivered' ? 'Completa el encargo del cajón' : 'Disponible';
        return {id,title:`${person.name} · ${person.title}`,room,status};
      });
    },
  };
  const earned = new Set(quitoSeals().filter(seal=>seal.earned).map(seal=>seal.id));
  $('quito-atlas-missions').replaceChildren(...group[type]().map(({id,title,room,status,note})=>{
    const card = room ? quitoAtlasButton('','quito-atlas-card') : quitoRow('article','','quito-atlas-card');
    const copy = quitoRow('div','','quito-atlas-mission-copy');
    copy.append(quitoRow('small',status),quitoRow('strong',title));
    if (note) copy.append(quitoRow('p',note));
    const picture = quitoRow('div','','quito-atlas-mission-art');
    if (room) {
      picture.append(quitoAtlasImage(room));
      copy.append(quitoRow('span',quitoRooms[room].name,'quito-atlas-mission-location'));
      card.addEventListener('click',()=>selectQuitoAtlasPlace(room,true));
    }
    picture.append(quitoSealArt(id,earned.has(id) || (id==='passport' && quitoFinaleReady)));
    card.append(picture,copy);
    return card;
  }));
}

function openQuitoMap() {
  if (!state?.quito || state.quito.challenge || state.quito.trip || state.quito.agility || state.status!=='playing') return;
  clearInput();
  quitoAtlasPlace = state.quito.room;
  quitoAtlasZone = quitoAtlasZoneFor(quitoAtlasPlace);
  $('quito-map-location').textContent = `${state.stage.name} · ${quitoProgress.visited.length}/${quitoRoomTotal} visitados`;
  const clock = $('quito-clock-copy');
  clock.textContent = quitoNight()?'NOCHE':'DÍA';
  clock.dataset.night = String(quitoNight());
  clock.title = quitoNight()?'En el juego, T para esperar al amanecer':'En el juego, T para esperar al anochecer';
  quitoAtlasTab('lugares');
  $('atlas-lugares').dataset.detail = 'false';
  quitoAtlasZonesView();
  quitoAtlasDetail();
  quitoAtlasFilters($('quito-atlas-activities'),Object.entries(quitoActivityTypes),quitoAtlasActivity,type=>{
    quitoAtlasActivity = type;
    quitoAtlasMissions(type);
  });
  quitoAtlasMissions(quitoAtlasActivity);
  showQuitoSeals();
  const dialog = $('quito-map-dialog');
  dialog.showModal();
  dialog.scrollTop = 0;
}

function bindQuitoAtlas() {
  for (const button of $('quito-map-dialog').querySelectorAll('[data-atlas-tab]')) {
    button.addEventListener('click',()=>quitoAtlasTab(button.dataset.atlasTab));
  }
}
